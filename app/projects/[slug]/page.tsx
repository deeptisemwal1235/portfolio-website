import Link from "next/link";
import ArticleToc from "@/components/ArticleToc";
import { withHeadingIds } from "@/lib/toc";
import { withFootnotes } from "@/lib/footnotes";
import { notFound, permanentRedirect } from "next/navigation";
import { findSlugRedirect } from "@/lib/slugRedirectsServer";
import type { Metadata } from "next";
import Image from "next/image";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import { getProjectBySlug, listPublishedProjectSlugs } from "@/lib/db";
import { PROJECT_THUMB_SVG, thumbClassFor } from "@/lib/svgMap";
import { JsonLd, articleJsonLd, breadcrumbJsonLd, SITE_URL } from "@/lib/jsonLd";
import { getSettings } from "@/lib/settings";
import { isMeaningfullyUpdated, formatLongDate } from "@/lib/utils";
import ShareButtons from "@/components/ShareButtons";
import AuthorBio from "@/components/AuthorBio";

export const revalidate = 86400; // daily safety net; admin saves refresh pages instantly (app/api/revalidate)

export async function generateStaticParams() {
  const slugs = await listPublishedProjectSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = await getProjectBySlug(params.slug);
  if (!p) return {};
  const url = `${SITE_URL}/projects/${p.slug}`;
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
      publishedTime: p.created_at,
      modifiedTime: p.updated_at,
      authors: ["Deepti Semwal"],
      section: p.category ?? undefined,
      tags: p.tags ?? undefined,
    },
    twitter: { card: "summary_large_image", title: p.title, description: p.excerpt ?? undefined },
  };
}

export default async function ProjectDetailPage({ params }: { params: { slug: string } }) {
  const [p, settings] = await Promise.all([getProjectBySlug(params.slug), getSettings()]);
  if (!p) {
    // A published item whose slug changed: send old links to the new address.
    const to = await findSlugRedirect(`/projects/${params.slug}`);
    if (to) permanentRedirect(to);
    notFound();
  }

  const thumb = thumbClassFor(p.slug);

  const updated = isMeaningfullyUpdated(p.created_at, p.updated_at);

  const ld = articleJsonLd({
    kind: "TechArticle",
    url: `${SITE_URL}/projects/${p.slug}`,
    title: p.title,
    description: p.excerpt,
    image: p.cover_image_url,
    datePublished: p.created_at,
    dateModified: p.updated_at,
    category: p.category,
    tags: p.tags,
    settings,
  });

  const crumbs = breadcrumbJsonLd([
    { name: "Home", url: SITE_URL },
    { name: "Projects", url: `${SITE_URL}/projects` },
    { name: p.title, url: `${SITE_URL}/projects/${p.slug}` },
  ]);

  const body = withHeadingIds(withFootnotes(p.content ?? ""));

  return (
    <>
      <JsonLd data={ld} />
      <JsonLd data={crumbs} />
      <Navbar home={false} />
      <header className="detail-hero">
        <div className="container">
          <Link className="back-link" href="/projects">← All research</Link>
          <div className="detail-tags">
            <span className="format-badge">Research</span>
            {(p.tags ?? []).slice(0, 3).map((t) => <span className="level-badge" key={t}>{t}</span>)}
          </div>
          <h1>{p.title}.</h1>
          {p.excerpt && <p className="standfirst">{p.excerpt}</p>}
          <p className="detail-byline">
            By Deepti Semwal
            {p.year !== null && <> · <time dateTime={String(p.year)}>{p.year}</time></>}
            {p.read_time && <> · {p.read_time}</>}
          </p>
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
          ) : (
            <div className="scene" aria-hidden="true">{PROJECT_THUMB_SVG[p.slug]}</div>
          )}
        </div>
      </div>

      <main className="detail-body">
        <ArticleToc items={body.toc} />
        <article className="container" dangerouslySetInnerHTML={{ __html: body.html }} />
        <div className="container">
          <ShareButtons url={`${SITE_URL}/projects/${p.slug}`} title={p.title} />
        </div>
        <div className="container">
          <AuthorBio settings={settings} />
        </div>
      </main>

      <Footer />
    </>
  );
}
