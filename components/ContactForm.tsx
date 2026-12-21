"use client";

import { useState } from "react";
import { notify } from "@/lib/toast";

export default function ContactForm() {
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ text: string; ok: boolean } | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    if (!data.name || !data.email || !data.message) {
      setStatus({ text: "✕ Please fill in all required fields", ok: false });
      notify("error", "Please fill in all required fields");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const payload = await res.json().catch(() => null);
        const msg = payload?.error || (res.status === 429
          ? "Too many requests — please wait a minute and try again."
          : "Could not send — please try again");
        throw new Error(msg);
      }
      setStatus(null);
      setSentTo(String(data.name).trim().split(/\s+/)[0] || "there");
      form.reset();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Could not send — please try again";
      setStatus({ text: `✕ ${msg}`, ok: false });
      notify("error", msg);
    } finally {
      setSubmitting(false);
    }
  }

  if (sentTo) {
    return (
      <div className="contact-sent" role="status" aria-live="polite">
        <span className="contact-sent-mark" aria-hidden="true">✓</span>
        <h3>Thanks, {sentTo}. Your message is on its way.</h3>
        <p>Deepti reads every message and usually replies within 48 hours, by email. If you don’t see a reply, check your spam folder.</p>
        <button type="button" className="btn-link-light" onClick={() => setSentTo(null)}>Send another message</button>
      </div>
    );
  }

  return (
    <form className="contact-form" id="contact-form" noValidate onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor="f-name">Name</label>
        <input id="f-name" name="name" type="text" placeholder="Your full name" required />
      </div>
      <div className="field">
        <label htmlFor="f-email">Email</label>
        <input id="f-email" name="email" type="email" placeholder="you@company.com" required />
      </div>
      <div className="field full">
        <label htmlFor="f-subject">Subject</label>
        <input id="f-subject" name="subject" type="text" placeholder="What is this about?" />
      </div>
      <div className="field full">
        <label htmlFor="f-message">Message</label>
        <textarea
          id="f-message"
          name="message"
          rows={5}
          placeholder="Tell me a little about your project, timeline, and what you'd like to discuss…"
          required
        />
      </div>

      {/* Honeypot — invisible to humans, irresistible to spam bots.
          Real visitors leave this blank; the server rejects any submit
          where `website` is set. */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor="f-website">Website (leave blank)</label>
        <input id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="form-actions">
        <span className={`form-status${status?.ok ? " ok" : ""}`} role="status" aria-live="polite">
          {status?.text ?? ""}
        </span>
        <button className="btn-submit" type="submit" disabled={submitting}>
          {submitting ? "Sending…" : "Send message"} <span className="arr">↗</span>
        </button>
      </div>
    </form>
  );
}
