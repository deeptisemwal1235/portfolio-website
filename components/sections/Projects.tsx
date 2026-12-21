import Link from "next/link";
import { getPublishedProjects } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import ProjectGrid from "@/components/ProjectGrid";

export default async function Projects() {
  const [all, s] = await Promise.all([getPublishedProjects(), getSettings()]);
  const projects = all.slice(0, 3);
  const hasMore = all.length > 3;

  return (
    <section className="s projects" id="projects">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="section-num">{s.section_projects_eyebrow}</span>
            <h2 dangerouslySetInnerHTML={{ __html: s.section_projects_title_html }} />
          </div>
          <p className="lede">{s.section_projects_lede}</p>
        </div>

        <ProjectGrid projects={projects} />
        {hasMore && (
          <div style={{ marginTop: 36, textAlign: "right" }}>
            <Link className="btn btn-ghost" href="/projects">See all projects ↗</Link>
          </div>
        )}
      </div>
    </section>
  );
}
