"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Learning-path progress, kept only in this browser (no login). An article
 * counts as read once it has been opened; concept pages show ticks and a
 * "Continue" button from that.
 */
const KEY = "ds-read-articles";

function readSet(): Set<string> {
  try {
    const raw = localStorage.getItem(KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

/** Article page: remember that this article was opened. */
export function MarkRead({ slug }: { slug: string }) {
  useEffect(() => {
    try {
      const s = readSet();
      if (s.has(slug)) return;
      s.add(slug);
      localStorage.setItem(KEY, JSON.stringify(Array.from(s)));
    } catch {
      /* storage blocked: progress just isn't remembered */
    }
  }, [slug]);
  return null;
}

type Step = { slug: string; title: string };

/** Concept page: "Start with step 1" or "Continue: step N", plus ticks on read steps. */
export function PathStart({ steps }: { steps: Step[] }) {
  const [read, setRead] = useState<Set<string> | null>(null);

  useEffect(() => {
    const s = readSet();
    setRead(s);
    document.querySelectorAll<HTMLElement>(".path-list li[data-slug]").forEach((li) => {
      li.classList.toggle("is-read", s.has(li.dataset.slug ?? ""));
    });
  }, []);

  if (steps.length === 0) return null;
  const done = read ? steps.filter((s) => read.has(s.slug)).length : 0;
  const nextIdx = read ? steps.findIndex((s) => !read.has(s.slug)) : 0;

  let label = "Start with step 1";
  let target = steps[0];
  if (read && done > 0) {
    if (nextIdx === -1) label = "Path complete · read again";
    else {
      label = `Continue: step ${nextIdx + 1}`;
      target = steps[nextIdx];
    }
  }

  return (
    <div className="path-start">
      {read && done > 0 && (
        <span className="path-progress">
          <span className="path-progress-bar" style={{ width: `${(done / steps.length) * 100}%` }} />
          <span className="path-progress-text">{done} of {steps.length} read</span>
        </span>
      )}
      <Link className="btn btn-primary" href={`/analysis/${target.slug}`}>
        {label} <span className="arr">→</span>
      </Link>
    </div>
  );
}
