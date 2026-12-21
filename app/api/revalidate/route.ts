import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Called by the admin after a save, publish, reorder or delete. Public pages
 * are pre-built and only refresh once a day on their own, so this is what
 * makes CMS edits show up straight away. Only a signed-in admin can call it.
 *
 * It marks every page stale (articles show up on home, indexes, topic pages,
 * related reading, sitemap and feeds), and each page rebuilds on its next visit.
 */
export async function POST() {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  revalidatePath("/", "layout");
  for (const p of ["/sitemap.xml", "/feed.xml", "/llms.txt"]) revalidatePath(p);
  return NextResponse.json({ ok: true });
}
