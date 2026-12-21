import Link from "next/link";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import LearningPath from "@/components/learn/LearningPath";
import { JsonLd, breadcrumbJsonLd, SITE_URL } from "@/lib/jsonLd";
import { topicHref } from "@/lib/learning";
import type { PathPost, TopicRow } from "@/lib/types";

/** Shared page for one concept or one skill: intro + its learning path. */
export default function TopicPage({
  topic,
  path,
  parent,
  subtopics,
}: {
  topic: TopicRow;
  path: PathPost[];
  parent: TopicRow | null;
  subtopics: TopicRow[];
}) {
  const isSkill = topic.kind === "skill";
  const indexHref = isSkill ? "/skills" : "/concepts";
  const indexName = isSkill ? "Key terms" : "Concepts";
  const crumbs = breadcrumbJsonLd([
    { name: "Home", url: SITE_URL },
    { name: indexName, url: `${SITE_URL}${indexHref}` },
    { name: topic.name, url: `${SITE_URL}${topicHref(topic)}` },
  ]);

  return (
    <>
      <JsonLd data={crumbs} />
      <Navbar home={false} />
      <header className="index-hero topic-hero">
        <div className="container">
          <Link className="back-link" href={indexHref}>← All {indexName.toLowerCase()}</Link>
          <span className="eyebrow">
            {isSkill ? "§ Key term" : "§ Concept"}
            {parent && <> · <Link href={topicHref(parent)}>{parent.name}</Link></>}
          </span>
          {isSkill && topic.short_name ? (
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
        {topic.intro && (
          <section className="detail-body topic-intro">
            <div className="container" dangerouslySetInnerHTML={{ __html: topic.intro }} />
          </section>
        )}
        <section className="s topic-path">
          <div className="container">
            <div className="path-head">
              <span className="eyebrow">Learning path</span>
              <h2>
                {path.length > 0
                  ? <>Read in <em>order.</em></>
                  : <>Coming <em>soon.</em></>}
              </h2>
            </div>
            <LearningPath posts={path} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
