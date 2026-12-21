import Link from "next/link";
import { SkillGrid } from "@/components/learn/TopicCards";
import { getTopicArticleCounts, listTopics } from "@/lib/db";
import { getSettings } from "@/lib/settings";

/** Home: key-term skills (RTM, ToD, ToU, CUF…). */
export default async function LearnSkills() {
  const [skills, concepts, counts, s] = await Promise.all([
    listTopics("skill"),
    listTopics("concept"),
    getTopicArticleCounts(),
    getSettings(),
  ]);
  if (skills.length === 0) return null;
  return (
    <section className="s skills" id="skills">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="section-num">{s.section_terms_eyebrow}</span>
            <h2 dangerouslySetInnerHTML={{ __html: s.section_terms_title_html }} />
          </div>
          <p className="lede">{s.section_terms_lede}</p>
        </div>
        <SkillGrid skills={skills.slice(0, 8)} concepts={concepts} counts={counts} />
        {skills.length > 8 && (
          <div style={{ marginTop: 36, textAlign: "right" }}>
            <Link href="/skills" className="btn btn-ghost">All key terms <span className="arr">↗</span></Link>
          </div>
        )}
      </div>
    </section>
  );
}
