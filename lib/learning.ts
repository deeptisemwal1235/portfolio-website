import type { TopicKind } from "@/lib/types";

/** Article formats, in learning-ladder order. */
export const FORMATS = [
  { value: "explainer", label: "Explainer", hint: "What is it?" },
  { value: "how-to-read", label: "How to read", hint: "Reading the real document" },
  { value: "how-to-prepare", label: "How to prepare", hint: "Building it yourself" },
  { value: "insight", label: "Insight", hint: "Deepti's view" },
  { value: "research", label: "Research", hint: "Research paper" },
] as const;

export const LEVELS = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
] as const;

export function formatLabel(v: string | null | undefined): string | null {
  return FORMATS.find((f) => f.value === v)?.label ?? null;
}

export function levelLabel(v: string | null | undefined): string | null {
  return LEVELS.find((l) => l.value === v)?.label ?? null;
}

/** Public URL base for a topic kind. */
export function topicBase(kind: TopicKind): "/concepts" | "/skills" {
  return kind === "skill" ? "/skills" : "/concepts";
}

export function topicHref(t: { kind: TopicKind; slug: string }): string {
  return `${topicBase(t.kind)}/${t.slug}`;
}
