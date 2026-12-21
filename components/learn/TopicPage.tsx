import Link from "next/link";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import LearningPath from "@/components/learn/LearningPath";
import { PathStart } from "@/components/learn/ReadingProgress";
import { JsonLd, breadcrumbJsonLd, SITE_URL } from "@/lib/jsonLd";
import { LEVELS, topicHref } from "@/lib/learning";
import type { PathPost, TopicRow } from "@/lib/types";

/** "7 min read" → 7 */
function minutes(readTime: string | null): number {
  const m = readTime?.match(/\d+/);
  return m ? parseInt(m[0], 10) : 0;
}

/** "Intermediate", or "Beginner → Advanced" when the path spans levels. */
function levelRange(path: PathPost[]): string | null {
  const present = LEVELS.filter((l) => path.some((p) => p.level === l.value));
  if (present.length === 0) return null;
  if (present.length === 1) return present[0].label;
  return `${present[0].label} → ${present[present.length - 1].label}`;
}

/** Shared page for one concept or one key term. */
export default function TopicPage({
  topic,
  path,
  parent,
  subtopics,
  related,
}: {
  topic: TopicRow;
  path: PathPost[];
  parent: TopicRow | null;
  subtopics: TopicRow[];
  related: TopicRow[];
}) {
  const isTerm = topic.kind === "skill";
  const indexHref = isTerm ? "/skills" : "/concepts";
  const indexName = isTerm ? "Key terms" : "Concepts";
  const crumbs = breadcrumbJsonLd([
    { name: "Home", url: SITE_URL },
    { name: indexName, url: `${SITE_URL}${indexHref}` },
    { name: topic.name, url: `${SITE_URL}${topicHref(topic)}` },
  ]);

  return (
    <>
      <JsonLd data={crumbs} />
      {isTerm && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "DefinedTerm",
            name: topic.short_name ? `${topic.short_name} (${topic.name})` : topic.name,
            description: topic.summary ?? undefined,
            url: `${SITE_URL}${topicHref(topic)}`,
            inDefinedTermSet: `${SITE_URL}/skills`,
          }}
        />
      )}
      <Navbar home={false} />
      <header className="index-hero topic-hero">
        <div className="container">
          <Link className="back-link" href={indexHref}>← All {indexName.toLowerCase()}</Link>
          <span className="eyebrow">
            {isTerm ? "§ Key term" : "§ Concept"}
            {parent && <> · <Link href={topicHref(parent)}>{parent.name}</Link></>}
          </span>
          {isTerm && topic.short_name ? (
            <h1 className="display">
              {topic.short_name}
              <span className="topic-fullname">{topic.name}</span>
            </h1>
          ) : (
            <h1 className="display">{topic.name}</h1>
          )}
          {topic.summary && <p className="lede">{topic.summary}</p>}
          {subtopics.length > 0 && (
            <div className="topic-chips">
              <span className="eyebrow">Key terms in this concept</span>
              {subtopics.map((c) => (
                <Link className="term-chip" href={topicHref(c)} key={c.id}>
                  {c.short_name ?? c.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </header>

      <main id="main">
        {isTerm ? (
          <TermBody topic={topic} parent={parent} related={related} />
        ) : (
          <ConceptOverview topic={topic} path={path} />
        )}

        {(!isTerm || path.length > 0) && (
          <section className="s topic-path">
            <div className="container">
              <div className="path-head">
                <span className="eyebrow">{isTerm ? "Go deeper" : "Learning path"}</span>
                <h2>
                  {isTerm
                    ? <>Articles on <em>{topic.short_name ?? topic.name}.</em></>
                    : path.length > 0
                      ? <>Read in <em>order.</em></>
                      : <>Coming <em>soon.</em></>}
                </h2>
              </div>
              <LearningPath posts={path} />
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}

/** Concept: what you'll learn + who it's for, beside a summary box with the start button. */
function ConceptOverview({ topic, path }: { topic: TopicRow; path: PathPost[] }) {
  const total = path.reduce((n, p) => n + minutes(p.read_time), 0);
  const levels = levelRange(path);
  if (!topic.intro && path.length === 0) return null;
  return (
    <section className="concept-overview">
      <div className="container concept-overview-grid">
        {topic.intro ? (
          <div className="concept-intro prose-block" dangerouslySetInnerHTML={{ __html: topic.intro }} />
        ) : <div />}
        <aside className="concept-stats" aria-label="This learning path">
          <dl>
            <div><dt>Steps</dt><dd>{path.length || "—"}</dd></div>
            <div><dt>Reading</dt><dd>{total ? `${total} min` : "—"}</dd></div>
            <div className="wide"><dt>Level</dt><dd>{levels ?? "—"}</dd></div>
          </dl>
          {path.length > 0 ? (
            <PathStart steps={path.map((p) => ({ slug: p.slug, title: p.title }))} />
          ) : (
            <p className="concept-stats-note">The first articles for this concept are being written.</p>
          )}
        </aside>
      </div>
    </section>
  );
}

/** Key term: the definition card, with where it belongs and related terms beside it. */
function TermBody({ topic, parent, related }: { topic: TopicRow; parent: TopicRow | null; related: TopicRow[] }) {
  return (
    <section className="term-body">
      <div className="container term-body-grid">
        {topic.intro ? (
          <article className="term-def prose-block" dangerouslySetInnerHTML={{ __html: topic.intro }} />
        ) : (
          <article className="term-def prose-block"><p>A full definition is on the way.</p></article>
        )}
        <aside className="term-aside">
          {parent && (
            <Link className="term-aside-card" href={topicHref(parent)}>
              <span className="eyebrow">Part of the concept</span>
              <span className="term-aside-title">{parent.name}</span>
              {parent.summary && <span className="term-aside-text">{parent.summary}</span>}
              <span className="term-aside-more">Follow the learning path <span className="arr">→</span></span>
            </Link>
          )}
          {related.length > 0 && (
            <div className="term-aside-related">
              <span className="eyebrow">Related terms</span>
              <div className="term-aside-chips">
                {related.map((t) => (
                  <Link className="term-chip" href={topicHref(t)} key={t.id} title={t.name}>
                    {t.short_name ?? t.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
