"use client";

import { useEffect, useState } from "react";
import type { TocItem } from "@/lib/toc";

/**
 * Reading-progress bar plus a table of contents: a sticky side list on wide
 * screens, a collapsible "In this article" box on smaller ones.
 */
export default function ArticleToc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState<string | null>(items[0]?.id ?? null);
  const [progress, setProgress] = useState(0);
  const [inArticle, setInArticle] = useState(true);

  useEffect(() => {
    const article = document.querySelector<HTMLElement>(".detail-body > article");
    if (!article) return;
    const heads = items
      .map((i) => document.getElementById(i.id))
      .filter((h): h is HTMLElement => !!h);

    let frame = 0;
    const update = () => {
      frame = 0;
      const r = article.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6;
      const done = Math.min(1, Math.max(0, -r.top / (total > 0 ? total : 1)));
      setProgress(done);
      setInArticle(r.bottom > window.innerHeight * 0.4);
      let current = heads[0]?.id ?? null;
      for (const h of heads) if (h.getBoundingClientRect().top < 140) current = h.id;
      setActive(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  const list = (
    <ol>
      {items.map((i) => (
        <li key={i.id}>
          <a href={`#${i.id}`} className={active === i.id ? "active" : undefined} aria-current={active === i.id ? "location" : undefined}>
            {i.text}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <div className="read-progress" aria-hidden="true" style={{ transform: `scaleX(${progress})` }} />
      {items.length >= 3 && (
        <>
          <nav className={`toc-side${inArticle ? "" : " is-hidden"}`} aria-label="In this article">
            <span className="toc-head">In this article</span>
            {list}
          </nav>
          <details className="toc-inline">
            <summary>In this article · {items.length} sections</summary>
            {list}
          </details>
        </>
      )}
    </>
  );
}
