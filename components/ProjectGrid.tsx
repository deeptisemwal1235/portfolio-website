import Link from "next/link";
import Image from "next/image";
import { PROJECT_THUMB_SVG, thumbClassFor } from "@/lib/svgMap";
import type { ProjectRow } from "@/lib/types";

/** Three-up research cards (home, /about). */
export default function ProjectGrid({ projects }: { projects: ProjectRow[] }) {
  return (
  <div className="project-grid">
    {projects.map((p, i) => {
      const thumbClass = thumbClassFor(p.slug, i);
      const svg = PROJECT_THUMB_SVG[p.slug];
      return (
        <Link className="project reveal" href={`/projects/${p.slug}`} key={p.slug}>
          <div className="project-thumb">
            {p.cover_image_url ? (
              <Image
                src={p.cover_image_url}
                alt={p.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 980px) 50vw, 33vw"
                style={{ objectFit: "cover" }}
              />
            ) : (
              <div className={`scene ${thumbClass}`}>{svg}</div>
            )}
            {p.year !== null && <span className="year">{p.year}</span>}
          </div>
          <div className="project-meta">
            <h3 className="project-title">{p.title}</h3>
            {p.tags && p.tags.length > 0 && (
              <div className="project-tags">
                {p.tags.map((t) => <span key={t}>{t}</span>)}
              </div>
            )}
          </div>
        </Link>
      );
    })}
  </div>
  );
}
