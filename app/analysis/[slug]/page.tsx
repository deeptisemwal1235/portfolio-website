import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import Link from "next/link";
import ArticleList from "@/components/ArticleList";
import { MarkRead } from "@/components/learn/ReadingProgress";
import { getPostBySlug, listPublishedPostSlugs, formatPostDate, getRelatedPosts, getPostTopics, getTopicPath } from "@/lib/db";
import { formatLabel, levelLabel, topicHref } from "@/lib/learning";
import ShareButtons from "@/components/ShareButtons";
import AuthorBio from "@/components/AuthorBio";
import { thumbClassFor } from "@/lib/svgMap";
import { JsonLd, articleJsonLd, breadcrumbJsonLd, SITE_URL } from "@/lib/jsonLd";
import { getSettings } from "@/lib/settings";
import { isMeaningfullyUpdated, formatLongDate } from "@/lib/utils";

export const revalidate = 86400; // daily safety net; admin saves refresh pages instantly (app/api/revalidate)

export async function generateStaticParams() {
  const slugs = await listPublishedPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = await getPostBySlug(params.slug);
  if (!p) return {};
  const url = `${SITE_URL}/analysis/${p.slug}`;
  const datePublished = p.published_at ?? p.created_at;
  return {
    title: `${p.title} · Deepti Semwal`,
    description: p.excerpt ?? undefined,
    authors: [{ name: "Deepti Semwal", url: SITE_URL }],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: p.title,
      description: p.excerpt ?? undefined,
      publishedTime: datePublished ?? undefined,
      modifiedTime: p.updated_at ?? undefined,
      authors: ["Deepti Semwal"],
      section: p.category ?? undefined,
      tags: p.tags ?? undefined,
    },
    twitter: { card: "summary_large_image", title: p.title, description: p.excerpt ?? undefined },
  };
}

export default async function AnalysisDetailPage({ params }: { params: { slug: string } }) {
  const [p, settings] = await Promise.all([getPostBySlug(params.slug), getSettings()]);
  if (!p) notFound();
  const [related, topics] = await Promise.all([
    getRelatedPosts({ slug: p.slug, category: p.category, tags: p.tags }, 3),
    getPostTopics(p.id),
  ]);
  // Primary topic = first concept (else first skill). Its learning path gives
  // the back link and the previous / next article.
  const primary = topics[0] ?? null;
  const path = primary ? await getTopicPath(primary.id) : [];
  const idx = path.findIndex((x) => x.id === p.id);
  const prev = idx > 0 ? path[idx - 1] : null;
  const next = idx >= 0 && idx < path.length - 1 ? path[idx + 1] : null;
  const fmt = formatLabel(p.format);
  const lvl = levelLabel(p.level);
  const backHref = primary ? topicHref(primary) : "/analysis";
  const backLabel = primary ? `← ${primary.name}` : "← All articles";
  const articleUrl = `${SITE_URL}/analysis/${p.slug}`;

  const date = formatPostDate(p.published_at);
  const thumb = thumbClassFor(p.slug);
  const updated = isMeaningfullyUpdated(p.published_at ?? p.created_at, p.updated_at);

  const ld = articleJsonLd({
    kind: "BlogPosting",
    url: `${SITE_URL}/analysis/${p.slug}`,
    title: p.title,
    description: p.excerpt,
    image: p.cover_image_url,
    datePublished: p.published_at ?? p.created_at,
    dateModified: p.updated_at,
    category: p.category,
    tags: p.tags,
    settings,
  });

  const crumbs = breadcrumbJsonLd([
    { name: "Home", url: SITE_URL },
    { name: "Articles", url: `${SITE_URL}/analysis` },
    { name: p.title, url: `${SITE_URL}/analysis/${p.slug}` },
  ]);

  return (
    <>
      <JsonLd data={ld} />
      <JsonLd data={crumbs} />
      <Navbar home={false} />
      <header className="detail-hero">
        <div className="container">
          <Link className="back-link" href={backHref}>{backLabel}</Link>
          <div className="detail-meta">
            {fmt ? <span className="cat">{fmt}</span> : p.category && <span className="cat">{p.category}</span>}
            {lvl && <span>{lvl}</span>}
            {date && <time dateTime={p.published_at ?? p.created_at ?? undefined}>{date}</time>}
            {p.read_time && <span>{p.read_time}</span>}
            <span>by Deepti Semwal</span>
          </div>
          <h1>{p.title}.</h1>
          {p.excerpt && <p className="standfirst">{p.excerpt}</p>}
          {topics.length > 0 && (
            <nav className="article-topics" aria-label="Topics">
              <span className="eyebrow">Part of</span>
              {topics.map((t) => (
                <Link className="article-topic" href={topicHref(t)} key={t.id}>
                  {t.kind === "skill" && t.short_name ? t.short_name : t.name}
                  {t.id === primary?.id && idx >= 0 ? ` · step ${idx + 1} of ${path.length}` : ""}
                </Link>
              ))}
            </nav>
          )}
          {updated && (
            <p className="updated-note">
              Last updated{" "}
              <time dateTime={p.updated_at ?? undefined}>{formatLongDate(p.updated_at)}</time>
            </p>
          )}
        </div>
      </header>

      <div className="container">
        <div className={`detail-banner ${p.cover_image_url ? "" : thumb}`}>
          {p.cover_image_url ? (
            <Image
              src={p.cover_image_url}
              alt={p.title}
              fill
              priority
              sizes="(max-width: 1240px) 100vw, 1240px"
              style={{ objectFit: "cover" }}
            />
          ) : null}
        </div>
      </div>

      <main className="detail-body">
        <article className="container" dangerouslySetInnerHTML={{ __html: p.content ?? "" }} />
        {primary && idx >= 0 && (
          <div className="container">
            <nav className="path-nav" aria-label={`${primary?.name} learning path`}>
              {prev && (
                <Link href={`/analysis/${prev.slug}`}>
                  <span className="pn-label">← Step {idx} of {path.length}</span>
                  <span className="pn-title">{prev.title}</span>
                </Link>
              )}
              {next && (
                <Link className="pn-next" href={`/analysis/${next.slug}`}>
                  <span className="pn-label">Continue: step {idx + 2} of {path.length} →</span>
                  <span className="pn-title">{next.title}</span>
                </Link>
              )}
              {!next && (
                <Link className="pn-next" href={topicHref(primary)}>
                  <span className="pn-label">Path complete ✓</span>
                  <span className="pn-title">Back to {primary.name}</span>
                </Link>
              )}
            </nav>
          </div>
        )}
        <div className="container">
          <ShareButtons url={articleUrl} title={p.title} />
        </div>
        <div className="container">
          <AuthorBio settings={settings} />
          <MarkRead slug={p.slug} />
        </div>
        {related.length > 0 && (
          <div className="container">
            <aside className="related-posts">
              <h2 className="related-heading">Related reading</h2>
              <ArticleList
                featured={false}
                posts={related.map((r) => ({
                  slug: r.slug,
                  title: r.title,
                  category: r.category,
                  excerpt: null,
                  read_time: r.read_time,
                  published_at: r.published_at,
                  format: r.format ?? null,
                }))}
              />
            </aside>
          </div>
        )}
        <div className="container">
          <div className="detail-footer">
            <div>
              {date && (
                <>Published <time dateTime={p.published_at ?? p.created_at ?? undefined}>{date}</time></>
              )}
              {p.category && <> · {p.category}</>}
            </div>
            <Link href={backHref}>{primary ? `← All of ${primary.name}` : "← All articles"}</Link>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
