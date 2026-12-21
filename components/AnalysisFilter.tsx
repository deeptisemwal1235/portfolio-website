"use client";

import { useMemo, useState } from "react";
import ArticleList, { type ArticleListPost } from "@/components/ArticleList";

export default function AnalysisFilter({ posts }: { posts: ArticleListPost[] }) {
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    posts.forEach((p) => p.category && counts.set(p.category, (counts.get(p.category) || 0) + 1));
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [posts]);
  const [active, setActive] = useState("All");

  const visible = active === "All" ? posts : posts.filter((p) => p.category === active);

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

      {/* Feature the newest only in the unfiltered view; a filtered view is a plain list. */}
      <ArticleList posts={visible} featured={active === "All"} />
    </>
  );
}
