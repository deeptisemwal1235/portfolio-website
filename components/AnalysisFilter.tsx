"use client";

import { useMemo, useState } from "react";
import ArticleList, { type ArticleListPost } from "@/components/ArticleList";
import { LEVELS } from "@/lib/learning";

export default function AnalysisFilter({ posts }: { posts: ArticleListPost[] }) {
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    posts.forEach((p) => p.category && counts.set(p.category, (counts.get(p.category) || 0) + 1));
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [posts]);
  const [active, setActive] = useState("All");
  const [level, setLevel] = useState("all");
  // Only offer a level filter once articles span more than one level.
  const levels = LEVELS.filter((l) => posts.some((p) => p.level === l.value));

  const visible = posts.filter(
    (p) => (active === "All" || p.category === active) && (level === "all" || p.level === level)
  );
  const filtered = active !== "All" || level !== "all";

  return (
    <>
      {categories.length > 1 && (
        <div className="filter-chips" role="tablist" aria-label="Filter by category">
          {[["All", posts.length] as [string, number], ...categories].map(([c, n]) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={active === c}
              className={`filter-chip${active === c ? " active" : ""}`}
              onClick={() => setActive(c)}
            >
              {c}
              {n > 1 && <span className="filter-chip-count">{n}</span>}
            </button>
          ))}
        </div>
      )}

      {levels.length > 1 && (
        <div className="filter-chips filter-levels" role="tablist" aria-label="Filter by level">
          {[{ value: "all", label: "Any level" }, ...levels].map((l) => (
            <button
              key={l.value}
              type="button"
              role="tab"
              aria-selected={level === l.value}
              className={`filter-chip${level === l.value ? " active" : ""}`}
              onClick={() => setLevel(l.value)}
            >
              {l.label}
            </button>
          ))}
        </div>
      )}

      {/* Feature the newest only in the unfiltered view; a filtered view is a plain list. */}
      {visible.length > 0 ? (
        <ArticleList posts={visible} featured={!filtered} />
      ) : (
        <p className="lede">No articles match these filters yet.</p>
      )}
    </>
  );
}
