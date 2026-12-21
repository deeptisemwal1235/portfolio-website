import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  // Safety net for password-reset links: if the callback URL isn't in
  // Supabase's redirect allow-list, Supabase sends the user to the Site URL
  // (the home page) with ?code=…. Forward that to the admin callback.
  if (request.nextUrl.pathname === "/" && request.nextUrl.searchParams.has("code")) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/auth/callback";
    url.searchParams.set("next", "/admin/reset-password");
    return NextResponse.redirect(url);
  }
  if (!request.nextUrl.pathname.startsWith("/admin")) return NextResponse.next();
  return await updateSession(request);
}

export const config = {
  // "/" is matched only for the reset-link safety net above; it returns early
  // for normal visits without touching Supabase.
  matcher: ["/", "/admin/:path*"],
};
