import { notFound } from "next/navigation";
import AdminNav from "@/components/admin/AdminNav";
import OrderEditor from "@/components/admin/OrderEditor";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatLabel } from "@/lib/learning";

export const dynamic = "force-dynamic";

type Link = {
  position: number | null;
  posts: { id: string; title: string; format: string | null; published: boolean; created_at: string };
};

export default async function TopicPathOrderPage({ params }: { params: { id: string } }) {
  const sb = createSupabaseServerClient();
  const [{ data: topic }, { data }] = await Promise.all([
    sb.from("topics").select("id, name").eq("id", params.id).maybeSingle(),
    sb.from("post_topics").select("position, posts!inner(id, title, format, published, created_at)").eq("topic_id", params.id),
  ]);
  if (!topic) notFound();
  const rows = ((data ?? []) as unknown as Link[])
    .sort((a, b) => (a.position ?? 9999) - (b.position ?? 9999) || a.posts.created_at.localeCompare(b.posts.created_at))
    .map((l) => ({
      id: l.posts.id,
      title: l.posts.title,
      meta: formatLabel(l.posts.format) ?? "—",
      published: l.posts.published,
    }));

  return (
    <>
      <AdminNav />
      <main className="admin-main">
        <h1>Learning path · {topic.name}</h1>
        {rows.length === 0 ? (
          <p className="subtitle">
            No articles in this topic yet. Open an article and tick &ldquo;{topic.name}&rdquo; under Topics.
          </p>
        ) : (
          <OrderEditor
            rows={rows}
            topicId={topic.id}
            returnTo="/admin/topics"
            help="Drag articles into the order readers should follow — usually Explainer → How to read → How to prepare. Step 1 is at the top."
          />
        )}
      </main>
    </>
  );
}
