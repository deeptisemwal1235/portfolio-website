import Link from "next/link";
import type { PathPost } from "@/lib/types";
import { formatLabel, levelLabel } from "@/lib/learning";

/** Numbered, ordered list of a topic's articles. */
export default function LearningPath({ posts }: { posts: PathPost[] }) {
  if (posts.length === 0) {
    return <p className="lede">Articles for this topic are coming soon — check back shortly.</p>;
  }
  return (
    <ol className="path-list">
      {posts.map((p, i) => {
        const fmt = formatLabel(p.format);
        const lvl = levelLabel(p.level);
        return (
          <li key={p.id} data-slug={p.slug}>
            <Link className="path-step" href={`/analysis/${p.slug}`}>
              <span className="path-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}<span className="path-tick">✓</span></span>
              <span className="path-body">
                <span className="path-meta">
                  <span className="sr-only">Step {i + 1}. </span>
                  <span className="path-read-label">Read</span>
                  {fmt && <span className="format-badge">{fmt}</span>}
                  {lvl && <span>{lvl}</span>}
                  {p.read_time && <span>{p.read_time}</span>}
                </span>
                <span className="path-title">{p.title}</span>
                {p.excerpt && <span className="path-excerpt">{p.excerpt}</span>}
              </span>
              <span className="path-arr" aria-hidden="true">↗</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
