"use client";

import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

/**
 * Sends a Supabase password-recovery email. The link lands on
 * /admin/auth/callback, which signs the user in for this one purpose and
 * forwards to /admin/reset-password. The success message is the same whether
 * or not the address has an account, so the form can't be used to probe emails.
 */
export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const sb = createSupabaseBrowserClient();
    const redirectTo = `${window.location.origin}/admin/auth/callback?next=/admin/reset-password`;
    const { error } = await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo });
    setLoading(false);
    if (error) {
      setError(
        /rate|security purposes|too many/i.test(error.message)
          ? "Too many requests. Wait a few minutes, then try again."
          : error.message,
      );
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="auth-note">
        <p>
          If <strong>{email.trim()}</strong> has an admin account, a reset link is on its way.
          Check the inbox (and spam) and open the link <strong>in this same browser</strong>.
        </p>
        <p>The link works once and expires after an hour.</p>
        <button type="button" className="auth-link-btn" onClick={() => setSent(false)}>
          Use a different email
        </button>
      </div>
    );
  }

  return (
    <form className="admin-form" onSubmit={onSubmit}>
      <p className="auth-help">Enter the admin email and we&apos;ll send a link to set a new password.</p>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" autoFocus />
      </div>
      <button className="btn-primary-cta" type="submit" disabled={loading}>
        {loading ? "Sending…" : "Send reset link →"}
      </button>
      {error && <div className="error">✕ {error}</div>}
    </form>
  );
}
