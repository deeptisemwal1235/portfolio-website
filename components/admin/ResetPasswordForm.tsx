"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const MIN_LENGTH = 10;

export default function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < MIN_LENGTH) {
      setError(`Use at least ${MIN_LENGTH} characters.`);
      return;
    }
    if (password !== confirm) {
      setError("The two passwords don't match.");
      return;
    }
    setLoading(true);
    const sb = createSupabaseBrowserClient();
    const { error } = await sb.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      setError(
        /different from the old/i.test(error.message)
          ? "Choose a password different from the old one."
          : error.message,
      );
      return;
    }
    toast.success("Password updated");
    router.push("/admin/dashboard");
    router.refresh();
  }

  return (
    <form className="admin-form" onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor="new-password">New password</label>
        <input id="new-password" type={show ? "text" : "password"} required minLength={MIN_LENGTH} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" autoFocus />
      </div>
      <div className="field">
        <label htmlFor="confirm-password">Confirm new password</label>
        <input id="confirm-password" type={show ? "text" : "password"} required value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
      </div>
      <label className="checkbox-row auth-show">
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show passwords
      </label>
      <p className="auth-help">At least {MIN_LENGTH} characters. A password manager can generate and save one.</p>
      <button className="btn-primary-cta" type="submit" disabled={loading}>
        {loading ? "Saving…" : "Save new password →"}
      </button>
      {error && <div className="error">✕ {error}</div>}
    </form>
  );
}
