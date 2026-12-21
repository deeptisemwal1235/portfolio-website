"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { refreshSite } from "@/lib/refreshSite";
import { formatLabel, levelLabel, FORMATS } from "@/lib/learning";

export type ContentRow = {
  id: string;
  title: string;
  slug: string;
  published: boolean;
  category: string | null;
  date: string | null; // already formatted (month year, or project year)
  format?: string | null;
  level?: string | null;
  topics?: string[];
};

/** Searchable, filterable list of articles or research items with a per-row actions menu. */
export default function ContentTable({ kind, rows }: { kind: "posts" | "projects"; rows: ContentRow[] }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | "published" | "draft">("all");
  const [format, setFormat] = useState("all");

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((r) =>
      (status === "all" || (status === "published") === r.published) &&
      (format === "all" || r.format === format) &&
      (!needle ||
        [r.title, r.category, ...(r.topics ?? [])].some((v) => v?.toLowerCase().includes(needle)))
    );
  }, [rows, q, status, format]);

  const formats = FORMATS.filter((f) => rows.some((r) => r.format === f.value));
  const publicBase = kind === "posts" ? "/analysis" : "/projects";
  const previewBase = kind === "posts" ? "/admin/preview/analysis" : "/admin/preview/projects";
  const editBase = kind === "posts" ? "/admin/analysis" : "/admin/projects";

  return (
    <>
      <div className="table-tools">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={kind === "posts" ? "Search articles, categories, topics…" : "Search research…"}
          aria-label="Search"
        />
        <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} aria-label="Status">
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
        </select>
        {formats.length > 1 && (
          <select value={format} onChange={(e) => setFormat(e.target.value)} aria-label="Format">
            <option value="all">All formats</option>
            {formats.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
        )}
        <span className="table-count">{visible.length} of {rows.length}</span>
      </div>

      {visible.length === 0 ? (
        <p className="table-empty">{rows.length === 0 ? "Nothing here yet." : "No matches."}</p>
      ) : (
        <ul className="content-rows">
          {visible.map((r) => (
            <li key={r.id} className="content-row">
              <Link className="content-row-main" href={`${editBase}/${r.id}`}>
                <span className="content-row-title">{r.title}</span>
                <span className="content-row-meta">
                  <span className={`status-pill ${r.published ? "published" : "draft"}`}>{r.published ? "Published" : "Draft"}</span>
                  {formatLabel(r.format) && <span>{formatLabel(r.format)}</span>}
                  {levelLabel(r.level) && <span>{levelLabel(r.level)}</span>}
                  {r.category && <span>{r.category}</span>}
                  {r.date && <span>{r.date}</span>}
                  {r.topics && r.topics.length > 0 && <span className="content-row-topics">in {r.topics.join(", ")}</span>}
                </span>
              </Link>
              <a
                className="btn-link"
                href={r.published ? `${publicBase}/${r.slug}` : `${previewBase}/${r.slug}`}
                target="_blank"
                rel="noreferrer"
              >
                {r.published ? "View" : "Preview"} ↗
              </a>
              <Link className="btn-link" href={`${editBase}/${r.id}`}>Edit</Link>
              <RowMenu table={kind} row={r} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function RowMenu({ table, row }: { table: "posts" | "projects"; row: ContentRow }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);

  function setPublished(next: boolean) {
    setOpen(false);
    start(async () => {
      const sb = createSupabaseBrowserClient();
      const patch: Record<string, unknown> = { published: next };
      const { error } = await sb.from(table).update(patch).eq("id", row.id);
      if (error) { toast.error(error.message); return; }
      // An article published for the first time gets today's date.
      if (table === "posts" && next) {
        await sb.from("posts").update({ published_at: new Date().toISOString() }).eq("id", row.id).is("published_at", null);
      }
      await refreshSite({ type: table === "posts" ? "post" : "project", slugs: [row.slug] });
      toast.success(next ? "Published — live site updated" : "Unpublished — now a draft");
      router.refresh();
    });
  }

  function remove() {
    setOpen(false);
    if (!confirm(`Permanently delete "${row.title}"?\n\nThis cannot be undone. To hide it from the site instead, choose Unpublish.`)) return;
    start(async () => {
      const sb = createSupabaseBrowserClient();
      const { error } = await sb.from(table).delete().eq("id", row.id);
      if (error) { toast.error(error.message); return; }
      await refreshSite({ type: table === "posts" ? "post" : "project", slugs: [row.slug] });
      toast.success("Deleted");
      router.refresh();
    });
  }

  return (
    <div className="row-menu" ref={ref}>
      <button
        type="button"
        className="row-menu-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`More actions for ${row.title}`}
        onClick={() => setOpen((v) => !v)}
        disabled={pending}
      >
        {pending ? "…" : "⋯"}
      </button>
      {open && (
        <div className="row-menu-list" role="menu">
          <button type="button" role="menuitem" onClick={() => setPublished(!row.published)}>
            {row.published ? "Unpublish (hide from site)" : "Publish now"}
          </button>
          <button type="button" role="menuitem" className="danger" onClick={remove}>Delete permanently…</button>
        </div>
      )}
    </div>
  );
}
