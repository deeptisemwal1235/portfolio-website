import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import ResetPasswordForm from "@/components/admin/ResetPasswordForm";

export const dynamic = "force-dynamic";

/** Reached from the recovery email (via /admin/auth/callback) or from the admin nav. */
export default async function ResetPasswordPage() {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/forgot?error=link");

  return (
    <div className="login-shell">
      <div className="login-card">
        <h1>New password</h1>
        <div className="subtitle">{user.email}</div>
        <ResetPasswordForm />
        <p className="auth-back">
          <Link href="/admin/dashboard">Skip to dashboard →</Link>
        </p>
      </div>
    </div>
  );
}
