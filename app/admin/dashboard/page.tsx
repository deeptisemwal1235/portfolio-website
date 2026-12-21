import Link from "next/link";
import AdminNav from "@/components/admin/AdminNav";
import ContentTable, { type ContentRow } from "@/components/admin/ContentTable";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function monthYear(iso: string | null) {
  return iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : null;
}

export default async function DashboardPage() {
  const sb = createSupabaseServerClient();

  const [{ data: projects }, { data: posts }, { count: unread }] = await Promise.all([
    sb.from("projects").select("id, title, slug, year, category, published, updated_at")
      .order("year", { ascending: false }).order("updated_at", { ascending: false }),
    sb.from("posts").select("id, title, slug, category, format, level, published_at, published, updated_at, post_topics(topics(name, short_name, kind))")
      .order("published_at", { ascending: false, nullsFirst: false }).order("updated_at", { ascending: false }),
    sb.from("contacts").select("id", { count: "exact", head: true }).eq("read", false),
  ]);

  type TopicJoin = { topics: { name: string; short_name: string | null; kind: string } | null };
  const postRows: ContentRow[] = (posts ?? []).map((p) => ({
    id: p.id, title: p.title, slug: p.slug, published: p.published,
    category: p.category, date: monthYear(p.published_at),
    format: p.format, level: p.level,
    topics: ((p.post_topics ?? []) as unknown as TopicJoin[])
      .map((pt) => pt.topics)
      .filter((t): t is NonNullable<TopicJoin["topics"]> => !!t)
      .map((t) => (t.kind === "skill" && t.short_name ? t.short_name : t.name)),
  }));
  const projectRows: ContentRow[] = (projects ?? []).map((p) => ({
    id: p.id, title: p.title, slug: p.slug, published: p.published,
    category: p.category, date: p.year ? String(p.year) : null,
  }));

  const livePosts = postRows.filter((r) => r.published).length;
  const draftPosts = postRows.length - livePosts;
  const liveProjects = projectRows.filter((r) => r.published).length;

  return (
    <>
      <AdminNav />
      <main className="admin-main">
        <div className="dash-head">
          <div>
            <h1>Dashboard</h1>
            <div className="subtitle">Articles, research and messages</div>
          </div>
          <div className="dash-actions">
            <Link className="btn-primary-cta" href="/admin/analysis/new">+ New article</Link>
            <Link className="btn-ghost-cta" href="/admin/projects/new">+ New research</Link>
          </div>
        </div>

        <div className="stat-tiles">
          <Link className="stat-tile" href="#articles"><span className="n">{livePosts}</span><span className="l">Articles live</span></Link>
          <Link className="stat-tile" href="#articles"><span className="n">{draftPosts}</span><span className="l">Article drafts</span></Link>
          <Link className="stat-tile" href="#research"><span className="n">{liveProjects}</span><span className="l">Research live</span></Link>
          <Link className={`stat-tile${unread ? " attention" : ""}`} href="/admin/messages">
            <span className="n">{unread ?? 0}</span><span className="l">Unread messages</span>
          </Link>
        </div>

        <section className="admin-card" id="articles">
          <div className="admin-card-head">
            <h2>Articles</h2>
            <Link className="btn-link" href="/admin/analysis/order">Reorder</Link>
          </div>
          <ContentTable kind="posts" rows={postRows} />
        </section>

        <section className="admin-card" id="research">
          <div className="admin-card-head">
            <h2>Research</h2>
            <Link className="btn-link" href="/admin/projects/order">Reorder</Link>
          </div>
          <ContentTable kind="projects" rows={projectRows} />
        </section>
      </main>
    </>
  );
}
