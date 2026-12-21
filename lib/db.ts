import { createClient } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ProjectRow, PostRow, TopicRow, TopicKind, PathPost } from "@/lib/types";

/**
 * Anonymous client safe to call at build time (generateStaticParams) —
 * does not touch cookies. Only reads published data through RLS.
 */
function anonClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  );
}

export async function listPublishedProjectSlugs(): Promise<string[]> {
  const { data, error } = await anonClient().from("projects").select("slug").eq("published", true);
  if (error) { console.error("[db] listPublishedProjectSlugs:", error.message); return []; }
  return (data ?? []).map((r) => r.slug);
}

export async function listPublishedPostSlugs(): Promise<string[]> {
  const { data, error } = await anonClient().from("posts").select("slug").eq("published", true);
  if (error) { console.error("[db] listPublishedPostSlugs:", error.message); return []; }
  return (data ?? []).map((r) => r.slug);
}

/** For sitemap. Anon client + RLS so it works at build time without cookies. */
export async function listPublishedProjectsForSitemap(): Promise<{ slug: string; updated_at: string | null }[]> {
  const { data, error } = await anonClient()
    .from("projects")
    .select("slug, updated_at")
    .eq("published", true);
  if (error) { console.error("[db] listPublishedProjectsForSitemap:", error.message); return []; }
  return data ?? [];
}

export async function listPublishedPostsForSitemap(): Promise<{ slug: string; updated_at: string | null }[]> {
  const { data, error } = await anonClient()
    .from("posts")
    .select("slug, updated_at")
    .eq("published", true);
  if (error) { console.error("[db] listPublishedPostsForSitemap:", error.message); return []; }
  return data ?? [];
}

export async function getPublishedProjects(): Promise<ProjectRow[]> {
  const sb = anonClient();
  // display_order first (nullsFirst:false so unranked rows fall to the bottom),
  // then year desc, then created_at desc as final tiebreakers.
  const { data, error } = await sb
    .from("projects")
    .select("*")
    .eq("published", true)
    .order("display_order", { ascending: true, nullsFirst: false })
    .order("year", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) {
    console.error("[db] getPublishedProjects:", error.message);
    return [];
  }
  return data ?? [];
}

export async function getProjectBySlug(slug: string): Promise<ProjectRow | null> {
  const sb = anonClient();
  const { data, error } = await sb
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) {
    console.error("[db] getProjectBySlug:", error.message);
    return null;
  }
  return data;
}

export async function getPublishedPosts(): Promise<PostRow[]> {
  const sb = anonClient();
  const { data, error } = await sb
    .from("posts")
    .select("*")
    .eq("published", true)
    .order("display_order", { ascending: true, nullsFirst: false })
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });
  if (error) {
    console.error("[db] getPublishedPosts:", error.message);
    return [];
  }
  return data ?? [];
}

export async function getPostBySlug(slug: string): Promise<PostRow | null> {
  const sb = anonClient();
  const { data, error } = await sb
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) {
    console.error("[db] getPostBySlug:", error.message);
    return null;
  }
  return data;
}

/** Admin-only: fetch a project by slug regardless of published status. */
export async function getProjectBySlugForAdmin(slug: string): Promise<ProjectRow | null> {
  const sb = createSupabaseServerClient();
  const { data, error } = await sb.from("projects").select("*").eq("slug", slug).maybeSingle();
  if (error) { console.error("[db] getProjectBySlugForAdmin:", error.message); return null; }
  return data;
}

/** Admin-only: fetch a post by slug regardless of published status. */
export async function getPostBySlugForAdmin(slug: string): Promise<PostRow | null> {
  const sb = createSupabaseServerClient();
  const { data, error } = await sb.from("posts").select("*").eq("slug", slug).maybeSingle();
  if (error) { console.error("[db] getPostBySlugForAdmin:", error.message); return null; }
  return data;
}

/** Distinct tags used across every row of a table. For editor autocomplete. */
export async function listAllTags(table: "projects" | "posts"): Promise<string[]> {
  const sb = createSupabaseServerClient();
  const { data, error } = await sb.from(table).select("tags");
  if (error) {
    console.error("[db] listAllTags:", error.message);
    return [];
  }
  const set = new Set<string>();
  (data ?? []).forEach((r) => {
    const tags = (r as { tags: string[] | null }).tags;
    if (Array.isArray(tags)) tags.forEach((t) => t && set.add(t));
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

/**
 * Top N other posts ranked by shared tags then same category. Excludes the
 * current slug. Used for "related reading" widget on article pages.
 */
export async function getRelatedPosts(
  current: { slug: string; category: string | null; tags: string[] | null },
  limit = 3
): Promise<PostRow[]> {
  const all = await getPublishedPosts();
  const others = all.filter((p) => p.slug !== current.slug);
  const tags = new Set((current.tags ?? []).map((t) => t.toLowerCase()));
  const scored = others.map((p) => {
    const ptags = (p.tags ?? []).map((t) => t.toLowerCase());
    const tagOverlap = ptags.filter((t) => tags.has(t)).length;
    const catMatch = current.category && p.category === current.category ? 1 : 0;
    return { p, score: tagOverlap * 2 + catMatch };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.p);
}

export function formatPostDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
}

// ---------------------------------------------------------------------------
// Learning hub: topics (concepts + skills) and their learning paths.
// All reads go through the anon client + public RLS, so they work at build
// time and degrade to empty results if migration 0010 hasn't been applied.
// ---------------------------------------------------------------------------

export async function listTopics(kind?: TopicKind): Promise<TopicRow[]> {
  let q = anonClient().from("topics").select("*").eq("published", true);
  if (kind) q = q.eq("kind", kind);
  const { data, error } = await q
    .order("display_order", { ascending: true, nullsFirst: false })
    .order("name", { ascending: true });
  if (error) { console.error("[db] listTopics:", error.message); return []; }
  return (data ?? []) as TopicRow[];
}

export async function getTopicBySlug(kind: TopicKind, slug: string): Promise<TopicRow | null> {
  const { data, error } = await anonClient()
    .from("topics")
    .select("*")
    .eq("kind", kind)
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) { console.error("[db] getTopicBySlug:", error.message); return null; }
  return (data as TopicRow) ?? null;
}

/** Published articles in a topic, ordered as its learning path. */
export async function getTopicPath(topicId: string): Promise<PathPost[]> {
  const { data, error } = await anonClient()
    .from("post_topics")
    .select("position, posts!inner(*)")
    .eq("topic_id", topicId)
    .eq("posts.published", true);
  if (error) { console.error("[db] getTopicPath:", error.message); return []; }
  const rows = (data ?? []) as unknown as { position: number | null; posts: PostRow }[];
  return rows
    .map((r) => ({ ...r.posts, position: r.position }))
    .sort((a, b) => {
      const pa = a.position ?? Number.MAX_SAFE_INTEGER;
      const pb = b.position ?? Number.MAX_SAFE_INTEGER;
      if (pa !== pb) return pa - pb;
      return (a.published_at ?? a.created_at).localeCompare(b.published_at ?? b.created_at);
    });
}

/** topic_id → number of published articles. */
export async function getTopicArticleCounts(): Promise<Record<string, number>> {
  const { data, error } = await anonClient()
    .from("post_topics")
    .select("topic_id, posts!inner(id)")
    .eq("posts.published", true);
  if (error) { console.error("[db] getTopicArticleCounts:", error.message); return {}; }
  const out: Record<string, number> = {};
  (data ?? []).forEach((r) => {
    const id = (r as { topic_id: string }).topic_id;
    out[id] = (out[id] ?? 0) + 1;
  });
  return out;
}

/** Topics an article belongs to (concepts first), with its position in each. */
export async function getPostTopics(postId: string): Promise<(TopicRow & { position: number | null })[]> {
  const { data, error } = await anonClient()
    .from("post_topics")
    .select("position, topics!inner(*)")
    .eq("post_id", postId)
    .eq("topics.published", true);
  if (error) { console.error("[db] getPostTopics:", error.message); return []; }
  const rows = (data ?? []) as unknown as { position: number | null; topics: TopicRow }[];
  return rows
    .map((r) => ({ ...r.topics, position: r.position }))
    .sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === "concept" ? -1 : 1;
      return (a.display_order ?? 9999) - (b.display_order ?? 9999);
    });
}

export async function listPublishedTopicSlugs(kind: TopicKind): Promise<string[]> {
  const { data, error } = await anonClient()
    .from("topics")
    .select("slug")
    .eq("kind", kind)
    .eq("published", true);
  if (error) { console.error("[db] listPublishedTopicSlugs:", error.message); return []; }
  return (data ?? []).map((r) => r.slug);
}

/** Admin: every topic, published or not. Needs an authenticated session. */
export async function listAllTopicsForAdmin(): Promise<TopicRow[]> {
  const sb = createSupabaseServerClient();
  const { data, error } = await sb
    .from("topics")
    .select("*")
    .order("kind", { ascending: true })
    .order("display_order", { ascending: true, nullsFirst: false })
    .order("name", { ascending: true });
  if (error) { console.error("[db] listAllTopicsForAdmin:", error.message); return []; }
  return (data ?? []) as TopicRow[];
}

// ---------------------------------------------------------------------------
// One-round-trip loaders. The content set is small, so pages fetch everything
// they need in parallel and work out paths and related reading in memory,
// instead of a chain of dependent queries.
// ---------------------------------------------------------------------------

type Link = { post_id: string; topic_id: string; position: number | null };

async function listPostTopicLinks(): Promise<Link[]> {
  const { data, error } = await anonClient().from("post_topics").select("post_id, topic_id, position");
  if (error) { console.error("[db] listPostTopicLinks:", error.message); return []; }
  return (data ?? []) as Link[];
}

function pathFor(topicId: string, posts: PostRow[], links: Link[]): PathPost[] {
  const byId = new Map(posts.map((p) => [p.id, p]));
  return links
    .filter((l) => l.topic_id === topicId && byId.has(l.post_id))
    .map((l) => ({ ...byId.get(l.post_id)!, position: l.position }))
    .sort((a, b) => {
      const pa = a.position ?? Number.MAX_SAFE_INTEGER;
      const pb = b.position ?? Number.MAX_SAFE_INTEGER;
      if (pa !== pb) return pa - pb;
      return (a.published_at ?? a.created_at).localeCompare(b.published_at ?? b.created_at);
    });
}

/** Everything an article page needs, in one parallel round trip. */
export async function getArticlePageData(slug: string) {
  const [posts, topics, links] = await Promise.all([getPublishedPosts(), listTopics(), listPostTopicLinks()]);
  const post = posts.find((p) => p.slug === slug) ?? null;
  if (!post) return null;
  const topicById = new Map(topics.map((t) => [t.id, t]));
  const postTopics = links
    .filter((l) => l.post_id === post.id && topicById.has(l.topic_id))
    .map((l) => ({ ...topicById.get(l.topic_id)!, position: l.position }))
    .sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === "concept" ? -1 : 1;
      return (a.display_order ?? 9999) - (b.display_order ?? 9999);
    });
  const primary = postTopics[0] ?? null;
  const path = primary ? pathFor(primary.id, posts, links) : [];
  const tags = new Set((post.tags ?? []).map((t) => t.toLowerCase()));
  const related = posts
    .filter((p) => p.slug !== slug)
    .map((p) => ({
      p,
      score: (p.tags ?? []).filter((t) => tags.has(t.toLowerCase())).length * 2 + (post.category && p.category === post.category ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((s) => s.p);
  return { post, topics: postTopics, primary, path, related };
}

/** Everything a concept or key-term page needs, in one parallel round trip. */
export async function getTopicPageData(kind: TopicKind, slug: string) {
  const [all, posts, links] = await Promise.all([listTopics(), getPublishedPosts(), listPostTopicLinks()]);
  const topic = all.find((t) => t.kind === kind && t.slug === slug) ?? null;
  if (!topic) return null;
  return { topic, all, path: pathFor(topic.id, posts, links) };
}
