"use client";

import { refreshSite } from "@/lib/refreshSite";
import { addSlugRedirect } from "@/lib/slugRedirects";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import slugify from "slugify";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { calcReadTime } from "@/lib/utils";
import { sanitizeHtml } from "@/lib/sanitize";
import RichTextEditor from "./RichTextEditor";
import ImageUpload from "./ImageUpload";
import { FORMATS, LEVELS } from "@/lib/learning";
import type { TopicRow } from "@/lib/types";

type Mode = "create" | "edit";
type Kind = "projects" | "posts";

type Initial = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image_url: string | null;
  category: string;
  tags: string;
  year?: number | null;
  read_time: string;
  published_at?: string | null;
  published: boolean;
  // Posts only (learning hub)
  format?: string;
  level?: string;
  topic_ids?: string[];
};

export default function ContentEditor({
  mode,
  kind,
  initial,
  knownTags = [],
  topics = [],
}: {
  mode: Mode;
  kind: Kind;
  initial: Initial;
  knownTags?: string[];
  topics?: TopicRow[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const draftKey = `editor-draft:${kind}:${initial.id ?? "new"}`;
  const [form, setForm] = useState<Initial>(initial);
  const [restoredAt, setRestoredAt] = useState<string | null>(null);
  const [autosavedAt, setAutosavedAt] = useState<string | null>(null);
  // When true, slug auto-tracks title. Flipped to false the moment the
  // user edits the slug field manually, so we don't clobber their edit.
  const [slugAuto, setSlugAuto] = useState(mode === "create");

  // Dirty-tracking: keep a snapshot of the saved form. Anything diverging
  // means there are unsaved edits, which trips Cmd+S + beforeunload.
  const savedRef = useRef<Initial>(initial);
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    setDirty(JSON.stringify(form) !== JSON.stringify(savedRef.current));
  }, [form]);

  // Autosave: debounce writes of the working form to localStorage so a tab
  // close / browser crash / accidental navigation doesn't eat a long write.
  // Restore prompt offered on mount if a fresher draft exists than `initial`.
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(draftKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { savedAt: string; form: Initial };
      const sameAsServer =
        JSON.stringify(parsed.form) === JSON.stringify(initial);
      if (sameAsServer) {
        window.localStorage.removeItem(draftKey);
        return;
      }
      setRestoredAt(parsed.savedAt);
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!dirty || typeof window === "undefined") return;
    const t = setTimeout(() => {
      try {
        const stamp = new Date().toISOString();
        window.localStorage.setItem(draftKey, JSON.stringify({ savedAt: stamp, form }));
        setAutosavedAt(stamp);
      } catch {}
    }, 1000);
    return () => clearTimeout(t);
  }, [form, dirty, draftKey]);

  function restoreDraft() {
    try {
      const raw = window.localStorage.getItem(draftKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { savedAt: string; form: Initial };
      setForm(parsed.form);
      setRestoredAt(null);
      toast.success("Draft restored");
    } catch {}
  }
  function discardDraft() {
    try { window.localStorage.removeItem(draftKey); } catch {}
    setRestoredAt(null);
  }

  // beforeunload — browser-native "unsaved changes" warning.
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      // Most modern browsers ignore the message string but honour the prompt.
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  // Cmd+S / Ctrl+S → save.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;
      if (meta && e.key.toLowerCase() === "s") {
        e.preventDefault();
        save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // `save` is stable enough — it reads form from closure each call. Re-binding
    // every keystroke would be wasteful.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form]);

  function currentTags(): string[] {
    return form.tags.split(",").map((t) => t.trim()).filter(Boolean);
  }
  function addTag(tag: string) {
    const existing = currentTags();
    if (existing.includes(tag)) return;
    const next = [...existing, tag].join(", ");
    update("tags", next);
  }

  function toggleTopic(id: string) {
    setForm((s) => {
      const cur = s.topic_ids ?? [];
      return { ...s, topic_ids: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] };
    });
  }

  function update<K extends keyof Initial>(key: K, value: Initial[K]) {
    setForm((s) => ({ ...s, [key]: value }));
  }

  function onTitleChange(value: string) {
    setForm((s) => {
      const next: Initial = { ...s, title: value };
      if (slugAuto) {
        next.slug = slugify(value, { lower: true, strict: true });
      }
      return next;
    });
  }

  function onSlugChange(value: string) {
    setSlugAuto(false);
    update("slug", value);
  }

  function autoSlug() {
    if (!form.title) return;
    setSlugAuto(true);
    update("slug", slugify(form.title, { lower: true, strict: true }));
  }

  const base = kind === "posts" ? "/analysis" : "/projects";
  const slugMoved = mode === "edit" && initial.published && !!initial.slug && form.slug.trim() !== initial.slug;
  const viewHref = form.published && mode === "edit"
    ? `${base}/${savedRef.current.slug}`
    : `/admin/preview/${kind === "posts" ? "analysis" : "projects"}/${savedRef.current.slug}`;

  async function save() {
    if (!form.title.trim() || !form.slug.trim()) {
      toast.error("Title and slug are required");
      return;
    }
    start(async () => {
      const sb = createSupabaseBrowserClient();
      // Sanitize before persisting — strips <script>, inline event handlers,
      // and any unexpected tags Tiptap shouldn't be able to produce.
      const safeContent = sanitizeHtml(form.content);
      // Auto-fill read_time when the editor left it blank.
      const readTime = form.read_time.trim() || calcReadTime(safeContent) || null;
      const row: Record<string, unknown> = {
        title: form.title.trim(),
        slug: form.slug.trim(),
        excerpt: form.excerpt.trim() || null,
        content: safeContent,
        cover_image_url: form.cover_image_url,
        category: form.category.trim() || null,
        tags: form.tags
          ? form.tags.split(",").map((t) => t.trim()).filter(Boolean)
          : null,
        read_time: readTime,
        published: form.published,
      };
      if (kind === "projects") row.year = form.year ?? null;
      if (kind === "posts") {
        row.published_at = form.published_at || (form.published ? new Date().toISOString() : null);
        // format / level / topics only exist once migration 0010 has run;
        // `topics` is empty before then, so older databases keep saving.
        if (topics.length > 0) {
          row.format = form.format || null;
          row.level = form.level || null;
        }
      }

      const res = mode === "create"
        ? await sb.from(kind).insert(row).select("id").single()
        : await sb.from(kind).update(row).eq("id", form.id!).select("id").single();

      if (res.error) {
        toast.error(res.error.message);
        return;
      }

      // A published item changed address: keep the old link working.
      if (slugMoved) {
        try {
          await addSlugRedirect(kind === "posts" ? "/analysis" : "/projects", initial.slug, row.slug as string);
        } catch (e) {
          toast.error(`Saved, but the old link redirect failed: ${e instanceof Error ? e.message : e}`);
        }
      }

      // Sync the article's topics. New links go to the end of that topic's
      // learning path; existing links keep their position.
      if (kind === "posts" && topics.length > 0) {
        const postId = res.data.id as string;
        const wanted = form.topic_ids ?? [];
        const { data: existing, error: exErr } = await sb
          .from("post_topics").select("topic_id").eq("post_id", postId);
        if (exErr) { toast.error(`Saved, but topics failed: ${exErr.message}`); return; }
        const have = (existing ?? []).map((r) => r.topic_id as string);
        const remove = have.filter((id) => !wanted.includes(id));
        const add = wanted.filter((id) => !have.includes(id));
        if (remove.length) {
          const { error: e } = await sb.from("post_topics").delete().eq("post_id", postId).in("topic_id", remove);
          if (e) { toast.error(`Saved, but topics failed: ${e.message}`); return; }
        }
        for (const topicId of add) {
          const { data: last } = await sb
            .from("post_topics").select("position").eq("topic_id", topicId)
            .order("position", { ascending: false, nullsFirst: false }).limit(1).maybeSingle();
          const position = ((last?.position as number | null) ?? 0) + 1;
          const { error: e } = await sb.from("post_topics").insert({ post_id: postId, topic_id: topicId, position });
          if (e) { toast.error(`Saved, but topics failed: ${e.message}`); return; }
        }
      }
      // Mark clean before navigating so beforeunload doesn't prompt.
      savedRef.current = { ...form };
      setDirty(false);
      // Clear the local draft now that the server has the canonical copy.
      try { window.localStorage.removeItem(draftKey); } catch {}
      setAutosavedAt(null);
      await refreshSite({ type: kind === "posts" ? "post" : "project", slugs: [form.slug.trim(), ...(initial.slug && initial.slug !== form.slug.trim() ? [initial.slug] : [])] });
      toast.success("Saved — live site updated");
      router.push("/admin/dashboard");
      router.refresh();
    });
  }

  const status = form.published ? "Published" : "Draft";
  const tagSuggestions = knownTags.filter((t) => !currentTags().includes(t)).slice(0, 16);

  return (
    <div className="admin-form editor-layout">
      {restoredAt && (
        <div className="restore-banner" role="status">
          <span>
            ● A more recent draft was found in this browser
            (autosaved {new Date(restoredAt).toLocaleString()}).
          </span>
          <span>
            <button type="button" className="btn-link" onClick={restoreDraft}>Restore</button>
            <button type="button" className="btn-link danger" onClick={discardDraft}>Discard</button>
          </span>
        </div>
      )}

      {/* ---------- Writing column ---------- */}
      <div className="editor-main">
        <label htmlFor="ce-title" className="sr-only">Title</label>
        <textarea
          id="ce-title"
          className="title-input"
          rows={1}
          value={form.title}
          onChange={(e) => onTitleChange(e.target.value.replace(/\n/g, " "))}
          placeholder={kind === "posts" ? "Article title" : "Project title"}
        />
        <div className="slug-row">
          <label htmlFor="ce-slug">Address</label>
          <span className="slug-base">{base}/</span>
          <input id="ce-slug" type="text" value={form.slug} onChange={(e) => onSlugChange(e.target.value)} />
          <button type="button" className="btn-link" onClick={autoSlug}>From title</button>
        </div>
        {slugMoved && (
          <p className="slug-warning" role="status">
            This is published at <code>{base}/{initial.slug}</code>. Saving moves it to the new address,
            and the old link will redirect there automatically.
          </p>
        )}

        <label htmlFor="ce-excerpt">Standfirst <span className="hint">· the one-paragraph summary under the title</span></label>
        <textarea id="ce-excerpt" value={form.excerpt} onChange={(e) => update("excerpt", e.target.value)} rows={3} />

        <label>Content</label>
        <RichTextEditor value={form.content} onChange={(html) => update("content", html)} placeholder="Write the article body…" />
      </div>

      {/* ---------- Settings sidebar ---------- */}
      <aside className="editor-side">
        <div className="side-card side-publish">
          <div className="side-status">
            <span className={`status-pill ${form.published ? "published" : "draft"}`}>{status}</span>
            <span className="save-state">
              {pending ? "Saving…" : dirty ? "● Unsaved changes" : mode === "edit" ? "All changes saved" : ""}
            </span>
          </div>
          <label className="switch-row" htmlFor="published">
            <input id="published" type="checkbox" checked={form.published} onChange={(e) => update("published", e.target.checked)} />
            <span>Show on the live site</span>
          </label>
          <button type="button" className="btn-primary-cta side-save" onClick={save} disabled={pending} title="Save (⌘S / Ctrl+S)">
            {pending ? "Saving…" : mode === "create" ? (form.published ? "Publish" : "Save draft") : "Save changes"}
          </button>
          <div className="side-links">
            {mode === "edit" && savedRef.current.slug && (
              <a className="btn-link" href={viewHref} target="_blank" rel="noreferrer">
                {form.published ? "View live" : "Preview"} ↗
              </a>
            )}
            <button type="button" className="btn-link" onClick={() => router.push("/admin/dashboard")}>Back to dashboard</button>
          </div>
          <p className="side-hint">⌘S / Ctrl+S saves from anywhere.{autosavedAt && dirty ? ` Draft kept in this browser at ${new Date(autosavedAt).toLocaleTimeString()}.` : ""}</p>
        </div>

        <div className="side-card">
          <span className="side-head">Cover image</span>
          <ImageUpload value={form.cover_image_url} onChange={(url) => update("cover_image_url", url)} />
        </div>

        {kind === "posts" && (
          <div className="side-card">
            <span className="side-head">Learning</span>
            <label htmlFor="fmt">Format</label>
            <select id="fmt" value={form.format ?? ""} onChange={(e) => update("format", e.target.value)}>
              <option value="">— Choose —</option>
              {FORMATS.map((f) => (
                <option key={f.value} value={f.value}>{f.label} — {f.hint}</option>
              ))}
            </select>
            <label htmlFor="lvl">Level</label>
            <select id="lvl" value={form.level ?? ""} onChange={(e) => update("level", e.target.value)}>
              <option value="">— Choose —</option>
              {LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
            {topics.length > 0 && (
              <fieldset className="topic-picker">
                <legend>Topics — where this article appears</legend>
                {(["concept", "skill"] as const).map((k) => (
                  <div className="topic-picker-group" key={k}>
                    <span className="topic-picker-label">{k === "concept" ? "Concepts" : "Key terms"}</span>
                    <div className="topic-picker-options">
                      {topics.filter((t) => t.kind === k).map((t) => {
                        const on = (form.topic_ids ?? []).includes(t.id);
                        return (
                          <label key={t.id} className={`topic-option${on ? " on" : ""}`}>
                            <input type="checkbox" checked={on} onChange={() => toggleTopic(t.id)} />
                            {t.short_name && k === "skill" ? t.short_name : t.name}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
                <p className="topic-picker-help">
                  The first ticked concept is the main topic (back link and &ldquo;next in path&rdquo;).
                  Reorder paths under Topics.
                </p>
              </fieldset>
            )}
          </div>
        )}

        <div className="side-card">
          <span className="side-head">Details</span>
          <label htmlFor="ce-category">Category</label>
          <input id="ce-category" type="text" value={form.category} onChange={(e) => update("category", e.target.value)} placeholder={kind === "projects" ? "Project · Wind" : "Carbon"} />
          <label htmlFor="ce-tags">Tags <span className="hint">· comma-separated</span></label>
          <input id="ce-tags" type="text" value={form.tags} onChange={(e) => update("tags", e.target.value)} placeholder="Wind, Techno-econ" list="known-tags" />
          <datalist id="known-tags">
            {knownTags.map((t) => <option key={t} value={t} />)}
          </datalist>
          {tagSuggestions.length > 0 && (
            <div className="tag-suggest">
              {tagSuggestions.map((t) => (
                <button key={t} type="button" className="tag-chip" onClick={() => addTag(t)}>+ {t}</button>
              ))}
            </div>
          )}
          {kind === "projects" ? (
            <>
              <label htmlFor="ce-year">Year</label>
              <input id="ce-year" type="number" value={form.year ?? ""} onChange={(e) => update("year", e.target.value ? parseInt(e.target.value) : null)} />
            </>
          ) : (
            <>
              <label htmlFor="ce-date">Publish date</label>
              <input
                id="ce-date"
                type="date"
                value={form.published_at ? form.published_at.slice(0, 10) : ""}
                onChange={(e) => update("published_at", e.target.value ? new Date(e.target.value).toISOString() : null)}
              />
            </>
          )}
          <label htmlFor="ce-read">Read time</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input id="ce-read" type="text" value={form.read_time} onChange={(e) => update("read_time", e.target.value)} placeholder="Auto on save" />
            <button type="button" className="btn-link" onClick={() => update("read_time", calcReadTime(form.content) ?? "")} title="Compute from current content">
              Auto
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
