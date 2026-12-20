import { notFound } from "next/navigation";
import AdminNav from "@/components/admin/AdminNav";
import TopicEditor, { topicToForm } from "@/components/admin/TopicEditor";
import { listAllTopicsForAdmin } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function EditTopicPage({ params }: { params: { id: string } }) {
  const topics = await listAllTopicsForAdmin();
  const topic = topics.find((t) => t.id === params.id);
  if (!topic) notFound();
  return (
    <>
      <AdminNav />
      <main className="admin-main">
        <h1>Edit {topic.kind}</h1>
        <div className="subtitle">{topic.name}</div>
        <TopicEditor
          initial={topicToForm(topic)}
          concepts={topics.filter((t) => t.kind === "concept" && t.id !== topic.id)}
        />
      </main>
    </>
  );
}
