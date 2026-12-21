"use client";

import { refreshSite } from "@/lib/refreshSite";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import slugify from "slugify";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { sanitizeHtml } from "@/lib/sanitize";
import RichTextEditor from "./RichTextEditor";
import type { TopicKind, TopicRow } from "@/lib/types";

type Form = {
  id?: string;
  kind: TopicKind;
  name: string;
  short_name: string;
  slug: string;
  summary: string;
  intro: string;
  parent_id: string;
  display_order: string;
  published: boolean;
};

export function topicToForm(t: TopicRow): Form {
  return {
    id: t.id,
    kind: t.kind,
    name: t.name,
    short_name: t.short_name ?? "",
    slug: t.slug,
    summary: t.summary ?? "",
    intro: t.intro ?? "",
    parent_id: t.parent_id ?? "",
    display_order: t.display_order != null ? String(t.display_order) : "",
    published: t.published,
  };
}

export default function TopicEditor({
  initial,
  concepts,
}: {
  initial: Form | null;
  concepts: TopicRow[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const creating = !initial?.id;
  const [slugAuto, setSlugAuto] = useState(creating);
  const [form, setForm] = useState<Form>(
    initial ?? {
      kind: "concept", name: "", short_name: "", slug: "", summary: "", intro: "",
      parent_id: "", display_order: "", published: true,
    }
  );

  function update<K extends keyof Form>(k: K, v: Form[K]) {
    setForm((s) => ({ ...s, [k]: v }));
  }
  function onName(v: string) {
    setForm((s) => ({
      ...s,
      name: v,
      slug: slugAuto ? slugify(s.kind === "skill" && s.short_name ? s.short_name : v, { lower: true, strict: true }) : s.slug,
    }));
  }
  function onShort(v: string) {
    setForm((s) => ({
      ...s,
      short_name: v,
      slug: slugAuto && s.kind === "skill" && v ? slugify(v, { lower: true, strict: true }) : s.slug,
    }));
  }

  function save() {
    if (!form.name.trim() || !form.slug.trim()) {
      toast.error("Name and slug are required");
      return;
    }
    start(async () => {
      const sb = createSupabaseBrowserClient();
      const row = {
        kind: form.kind,
        name: form.name.trim(),
        short_name: form.short_name.trim() || null,
        slug: form.slug.trim(),
        summary: form.summary.trim() || null,
        intro: form.intro && form.intro !== "<p></p>" ? sanitizeHtml(form.intro) : null,
        parent_id: form.kind === "skill" && form.parent_id ? form.parent_id : null,
        display_order: form.display_order ? parseInt(form.display_order, 10) : null,
        published: form.published,
      };
      const { error } = creating
        ? await sb.from("topics").insert(row)
        : await sb.from("topics").update(row).eq("id", form.id!);
      if (error) {
        toast.error(error.message);
        return;
      }
      await refreshSite({ type: "topic", slugs: [row.slug] });
      toast.success("Saved — live site updated");
      router.push("/admin/topics");
      router.refresh();
    });
  }

  return (
    <div className="admin-form">
      <fieldset className="kind-toggle">
        <legend>Type</legend>
        {(["concept", "skill"] as const).map((k) => (
          <label key={k} className={`topic-option${form.kind === k ? " on" : ""}`}>
            <input type="radio" name="kind" checked={form.kind === k} onChange={() => update("kind", k)} />
            {k === "concept" ? "Concept — a broad topic (e.g. Tariff Orders)" : "Key term (e.g. RTM)"}
          </label>
        ))}
      </fieldset>

      <div className="row">
        {form.kind === "skill" && (
          <div>
            <label htmlFor="t-short">Short name</label>
            <input id="t-short" type="text" value={form.short_name} onChange={(e) => onShort(e.target.value)} placeholder="RTM" />
          </div>
        )}
        <div>
          <label htmlFor="t-name">{form.kind === "skill" ? "Full name" : "Name"}</label>
          <input id="t-name" type="text" value={form.name} onChange={(e) => onName(e.target.value)} placeholder={form.kind === "skill" ? "Real Time Market" : "Tariff Orders"} />
        </div>
        <div>
          <label htmlFor="t-slug">Web address</label>
          <input id="t-slug" type="text" value={form.slug} onChange={(e) => { setSlugAuto(false); update("slug", e.target.value); }} />
        </div>
      </div>

      <div>
        <label htmlFor="t-summary">One-line summary (shown on cards)</label>
        <textarea id="t-summary" rows={2} value={form.summary} onChange={(e) => update("summary", e.target.value)} />
      </div>

      <div className="row">
        {form.kind === "skill" && (
          <div>
            <label htmlFor="t-parent">Belongs to concept</label>
            <select id="t-parent" value={form.parent_id} onChange={(e) => update("parent_id", e.target.value)}>
              <option value="">— None —</option>
              {concepts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        )}
        <div>
          <label htmlFor="t-order">Position in list</label>
          <input id="t-order" type="number" min={1} value={form.display_order} onChange={(e) => update("display_order", e.target.value)} placeholder="1 = first" />
        </div>
      </div>

      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
          <label>{form.kind === "skill" ? "Definition" : "Overview"}</label>
          {!form.intro?.replace(/<[^>]+>/g, "").trim() && (
            <button
              type="button"
              className="btn-link"
              onClick={() => update("intro", form.kind === "skill" ? TERM_TEMPLATE : CONCEPT_TEMPLATE)}
            >
              Insert template
            </button>
          )}
        </div>
        <p className="field-hint">
          {form.kind === "skill"
            ? "Shown as the definition card. Keep the four H2 headings: What it is, Why it matters, Worked example, Where you’ll see it."
            : "Shown beside the learning path summary. Keep the two H2 headings: What you’ll learn (three bullets) and Who it’s for."}
        </p>
        <RichTextEditor value={form.intro} onChange={(html) => update("intro", html)} placeholder="Click “Insert template” to start…" />
      </div>

      <div className="checkbox-row">
        <input id="t-pub" type="checkbox" checked={form.published} onChange={(e) => update("published", e.target.checked)} />
        <label htmlFor="t-pub" style={{ margin: 0 }}>Show on the site</label>
      </div>

      <div className="actions">
        <button type="button" className="btn-primary-cta" onClick={save} disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </button>
        <button type="button" className="btn-link" onClick={() => router.push("/admin/topics")}>Cancel</button>
      </div>
    </div>
  );
}

const CONCEPT_TEMPLATE =
  "<h2>What you’ll learn</h2><ul><li>First outcome</li><li>Second outcome</li><li>Third outcome</li></ul><h2>Who it’s for</h2><p>Who should read this path.</p>";

const TERM_TEMPLATE =
  "<h2>What it is</h2><p>A plain-language definition.</p><h2>Why it matters</h2><p>Why readers should care.</p><h2>Worked example</h2><p>A short example with real numbers.</p><h2>Where you’ll see it</h2><ul><li>Documents or reports where this term appears</li></ul>";
