import Link from "next/link";
import ForgotPasswordForm from "@/components/admin/ForgotPasswordForm";

export default function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  return (
    <div className="login-shell">
      <div className="login-card">
        <h1>Reset password</h1>
        <div className="subtitle">Deepti Semwal · Portfolio CMS</div>
        {searchParams.error === "link" && (
          <p className="auth-note auth-note-error">
            That reset link is invalid or has expired. Request a new one below, and open it in
            this same browser.
          </p>
        )}
        <ForgotPasswordForm />
        <p className="auth-back">
          <Link href="/admin">← Back to sign in</Link>
        </p>
      </div>
    </div>
  );
}
