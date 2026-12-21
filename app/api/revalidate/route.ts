import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Called by the admin after a save, publish, reorder or delete. Public pages
 * are pre-built and only refresh once a day on their own, so this is what
 * makes CMS edits show up straight away. Only a signed-in admin can call it.
 *
 * It marks stale only the pages the change can appear on, and returns the
 * most-visited of them so the admin's browser can request them right away
 * (which rebuilds them before a visitor arrives).
 */
type Scope = { type?: "post" | "project" | "topic"; slugs?: unknown };

const SLUG = /^[a-z0-9-]{1,200}$/;

export async function POST(req: NextRequest) {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as Scope;
  const slugs = Array.isArray(body.slugs)
    ? body.slugs.filter((s): s is string => typeof s === "string" && SLUG.test(s)).slice(0, 10)
    : [];

  const paths = new Set<string>();
  const patterns = new Set<string>();
  const warm = new Set<string>(["/"]);

  switch (body.type) {
    case "post": {
      // Articles appear on home, the list, topic pages (paths and counts) and
      // in other articles' related reading and step navigation.
      ["/", "/analysis", "/concepts", "/skills"].forEach((p) => { paths.add(p); warm.add(p); });
      ["/analysis/[slug]", "/concepts/[slug]", "/skills/[slug]"].forEach((p) => patterns.add(p));
      ["/sitemap.xml", "/feed.xml", "/llms.txt"].forEach((p) => paths.add(p));
      for (const s of slugs) warm.add(`/analysis/${s}`);
      if (slugs.length) {
        const { data } = await supabase
          .from("posts").select("post_topics(topics(slug, kind))").in("slug", slugs);
        type Row = { post_topics: { topics: { slug: string; kind: string } | null }[] | null };
        for (const r of (data ?? []) as unknown as Row[]) {
          for (const pt of r.post_topics ?? []) {
            const t = pt.topics;
            if (t) warm.add(`/${t.kind === "skill" ? "skills" : "concepts"}/${t.slug}`);
          }
        }
      }
      break;
    }
    case "project": {
      ["/", "/projects", "/about"].forEach((p) => { paths.add(p); warm.add(p); });
      patterns.add("/projects/[slug]");
      ["/sitemap.xml", "/llms.txt"].forEach((p) => paths.add(p));
      for (const s of slugs) warm.add(`/projects/${s}`);
      break;
    }
    case "topic": {
      ["/", "/concepts", "/skills"].forEach((p) => { paths.add(p); warm.add(p); });
      ["/concepts/[slug]", "/skills/[slug]", "/analysis/[slug]"].forEach((p) => patterns.add(p));
      ["/sitemap.xml", "/llms.txt"].forEach((p) => paths.add(p));
      if (slugs.length) {
        const { data } = await supabase.from("topics").select("slug, kind").in("slug", slugs);
        for (const t of data ?? []) warm.add(`/${t.kind === "skill" ? "skills" : "concepts"}/${t.slug}`);
      }
      break;
    }
    default:
      // Unknown scope: fall back to everything.
      revalidatePath("/", "layout");
      return NextResponse.json({ ok: true, warm: Array.from(warm) });
  }

  for (const p of paths) revalidatePath(p);
  for (const p of patterns) revalidatePath(p, "page");
  return NextResponse.json({ ok: true, warm: Array.from(warm) });
}
