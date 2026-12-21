import Link from "next/link";
import { ConceptGrid } from "@/components/learn/TopicCards";
import { getTopicArticleCounts, listTopics } from "@/lib/db";
import { getSettings } from "@/lib/settings";

/** Home: the concept grid — the main way into the learning hub. */
export default async function LearnConcepts() {
  const [concepts, skills, counts, s] = await Promise.all([
    listTopics("concept"),
    listTopics("skill"),
    getTopicArticleCounts(),
    getSettings(),
  ]);
  if (concepts.length === 0) return null;
  return (
    <section className="s" id="concepts">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="section-num">{s.section_concepts_eyebrow}</span>
            <h2 dangerouslySetInnerHTML={{ __html: s.section_concepts_title_html }} />
          </div>
          <p className="lede">{s.section_concepts_lede}</p>
        </div>
        <ConceptGrid concepts={concepts} skills={skills} counts={counts} compact />
        <div style={{ marginTop: 36, textAlign: "right" }}>
          <Link href="/concepts" className="btn btn-ghost">All concepts <span className="arr">↗</span></Link>
        </div>
      </div>
    </section>
  );
}
