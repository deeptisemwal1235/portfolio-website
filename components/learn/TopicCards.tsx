import Link from "next/link";
import type { TopicRow } from "@/lib/types";
import { topicHref } from "@/lib/learning";

function countLabel(n: number) {
  if (n === 0) return "Coming soon";
  return `${n} article${n === 1 ? "" : "s"}`;
}

/** Grid of concept cards, each listing the skills that sit under it. */
export function ConceptGrid({
  concepts,
  skills,
  counts,
  compact = false,
}: {
  concepts: TopicRow[];
  skills: TopicRow[];
  counts: Record<string, number>;
  /** Home page: two small cards per row on phones, no summaries. */
  compact?: boolean;
}) {
  return (
    <div className={`topic-grid${compact ? " topic-grid--compact" : ""}`}>
      {concepts.map((c, i) => {
        const kids = skills.filter((s) => s.parent_id === c.id);
        return (
          <Link className="topic-card reveal" href={topicHref(c)} key={c.id}>
            <span className="topic-card-num">{String(i + 1).padStart(2, "0")}</span>
            <h3>{c.name}</h3>
            {c.summary && <p>{c.summary}</p>}
            <div className="topic-card-foot">
              <span className="topic-card-count">{countLabel(counts[c.id] ?? 0)}</span>
              {kids.length > 0 && (
                <span className="topic-card-skills">
                  {kids.map((k) => (
                    <span className="term-chip" key={k.id}>{k.short_name ?? k.name}</span>
                  ))}
                </span>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}

/** Grid of skill (key term) cards: big abbreviation + full name. */
export function SkillGrid({
  skills,
  concepts,
  counts,
}: {
  skills: TopicRow[];
  concepts: TopicRow[];
  counts: Record<string, number>;
}) {
  return (
    <div className="term-grid">
      {skills.map((s) => {
        const parent = concepts.find((c) => c.id === s.parent_id);
        return (
          <Link className="term-card reveal" href={topicHref(s)} key={s.id}>
            <span className="term-abbr">{s.short_name ?? s.name}</span>
            <span className="term-name">{s.name}</span>
            {s.summary && <p>{s.summary}</p>}
            <span className="term-foot">
              {parent ? <span>{parent.name}</span> : <span />}
              <span>{(counts[s.id] ?? 0) > 0 ? countLabel(counts[s.id]) : "Definition"} <span className="arr">↗</span></span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
