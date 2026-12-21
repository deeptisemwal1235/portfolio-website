import { notFound } from "next/navigation";
import type { Metadata } from "next";
import TopicPage from "@/components/learn/TopicPage";
import { getTopicBySlug, getTopicPath, listPublishedTopicSlugs, listTopics } from "@/lib/db";
import { SITE_URL } from "@/lib/jsonLd";

export const revalidate = 86400; // daily safety net; admin saves refresh pages instantly (app/api/revalidate)

export async function generateStaticParams() {
  const slugs = await listPublishedTopicSlugs("concept");
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const t = await getTopicBySlug("concept", params.slug);
  if (!t) return {};
  const url = `${SITE_URL}/concepts/${t.slug}`;
  const name = t.short_name ? `${t.short_name} (${t.name})` : t.name;
  return {
    title: `${name} · Learn energy policy · Deepti Semwal`,
    description: t.summary ?? undefined,
    alternates: { canonical: url },
    openGraph: { url, title: name, description: t.summary ?? undefined },
  };
}

export default async function Page({ params }: { params: { slug: string } }) {
  const topic = await getTopicBySlug("concept", params.slug);
  if (!topic) notFound();
  const [path, all] = await Promise.all([getTopicPath(topic.id), listTopics()]);
  const parent = all.find((t) => t.id === topic.parent_id) ?? null;
  const children = all.filter((t) => t.parent_id === topic.id);
  const related = all
    .filter((t) => t.kind === topic.kind && t.id !== topic.id)
    .sort((a, b) => Number(b.parent_id === topic.parent_id) - Number(a.parent_id === topic.parent_id));
  return <TopicPage topic={topic} path={path} parent={parent} subtopics={children} related={related} />;
}
