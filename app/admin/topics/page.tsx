import Link from "next/link";
import AdminNav from "@/components/admin/AdminNav";
import DeleteRowButton from "@/components/admin/DeleteRowButton";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { listAllTopicsForAdmin } from "@/lib/db";
import { topicHref } from "@/lib/learning";

export const dynamic = "force-dynamic";

export default async function TopicsAdminPage() {
  const sb = createSupabaseServerClient();
  const [topics, { data: links, error }] = await Promise.all([
    listAllTopicsForAdmin(),
    sb.from("post_topics").select("topic_id"),
  ]);
  const counts: Record<string, number> = {};
  (links ?? []).forEach((l) => { counts[l.topic_id as string] = (counts[l.topic_id as string] ?? 0) + 1; });
  const byId = new Map(topics.map((t) => [t.id, t]));

  return (
    <>
      <AdminNav />
      <main className="admin-main">
        <h1>Topics</h1>
        <div className="subtitle">Concepts and key terms — each has its own page and learning path</div>
        {error && (
          <p className="admin-warning">
            Topics aren&apos;t set up in the database yet. Run
            <code> supabase/migrations/0010_topics_learning_hub.sql </code>
            in the Supabase SQL editor.
          </p>
        )}
        {(["concept", "skill"] as const).map((k) => {
          const rows = topics.filter((t) => t.kind === k);
          return (
            <section className="admin-card" key={k}>
              <div className="admin-card-head">
                <h2>{k === "concept" ? "Concepts" : "Key terms"}</h2>
                <Link className="btn-primary-cta" href={`/admin/topics/new?kind=${k}`}>
                  + New {k}
                </Link>
              </div>
              {rows.length === 0 ? (
                <p>None yet.</p>
              ) : (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      {k === "skill" && <th>Concept</th>}
                      <th>Articles</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((t) => (
                      <tr key={t.id}>
                        <td className="title">{t.short_name && k === "skill" ? `${t.short_name} · ${t.name}` : t.name}</td>
                        {k === "skill" && <td>{t.parent_id ? byId.get(t.parent_id)?.name ?? "—" : "—"}</td>}
                        <td>{counts[t.id] ?? 0}</td>
                        <td>
                          <span className={`status-pill ${t.published ? "published" : "draft"}`}>
                            {t.published ? "Shown" : "Hidden"}
                          </span>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <a className="btn-link" href={topicHref(t)} target="_blank" rel="noreferrer">View ↗</a>
                          <Link className="btn-link" href={`/admin/topics/${t.id}/order`}>Learning path</Link>
                          <Link className="btn-link" href={`/admin/topics/${t.id}`}>Edit</Link>
                          <DeleteRowButton table="topics" id={t.id} label={t.name} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          );
        })}
      </main>
    </>
  );
}
