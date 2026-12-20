import AdminNav from "@/components/admin/AdminNav";
import TopicEditor from "@/components/admin/TopicEditor";
import { listAllTopicsForAdmin } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function NewTopicPage({ searchParams }: { searchParams: { kind?: string } }) {
  const topics = await listAllTopicsForAdmin();
  const kind = searchParams.kind === "skill" ? "skill" : "concept";
  return (
    <>
      <AdminNav />
      <main className="admin-main">
        <h1>New {kind}</h1>
        <div className="subtitle">It gets its own page with a learning path of articles</div>
        <TopicEditor
          concepts={topics.filter((t) => t.kind === "concept")}
          initial={{
            kind, name: "", short_name: "", slug: "", summary: "", intro: "",
            parent_id: "", display_order: "", published: true,
          }}
        />
      </main>
    </>
  );
}
