import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Landing point for Supabase email links (password recovery). Handles both
 * link styles Supabase can send:
 *  - ?code=…              PKCE flow (default email template)
 *  - ?token_hash=…&type=… if the email template is switched to token hashes
 * On success the session cookie is set and we forward to `next` (admin paths
 * only, so the link can't be turned into an open redirect).
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const nextParam = url.searchParams.get("next") ?? "/admin/reset-password";
  const next = nextParam.startsWith("/admin") && !nextParam.startsWith("//") ? nextParam : "/admin/reset-password";

  const supabase = createSupabaseServerClient();
  let ok = false;
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    ok = !error;
  }

  const dest = url.clone();
  dest.search = "";
  if (ok) {
    dest.pathname = next;
  } else {
    dest.pathname = "/admin/forgot";
    dest.searchParams.set("error", "link");
  }
  return NextResponse.redirect(dest);
}
