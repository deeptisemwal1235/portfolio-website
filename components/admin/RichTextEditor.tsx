"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { Table, TableRow, TableHeader, TableCell } from "@tiptap/extension-table";
import { cleanPastedHtml } from "@/lib/cleanPaste";
import { EDITOR_BLOCKS, NEW_STAT_ROW, figureJson, footnotesIn } from "@/components/admin/editorBlocks";
import { useEffect, useState } from "react";
import { uploadImageToStorage } from "@/lib/storage";
import { toast } from "sonner";

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Start writing…",
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] } }),
      Link.configure({ openOnClick: false, HTMLAttributes: { rel: "noopener noreferrer" } }),
      Image.configure({ HTMLAttributes: { loading: "lazy" } }),
      ...EDITOR_BLOCKS,
      Placeholder.configure({ placeholder }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: value || "",
    immediatelyRender: false,
    // Re-render on selection changes so toolbar states (and table buttons) update.
    shouldRerenderOnTransaction: true,
    editorProps: {
      attributes: { class: "editor-content" },
      // Double-click a footnote marker to edit its note (empty = remove it).
      handleDoubleClickOn: (view, _pos, node, nodePos) => {
        if (node.type.name !== "footnote") return false;
        const next = window.prompt("Footnote text (leave empty to remove the footnote):", node.attrs.note as string);
        if (next === null) return true;
        const tr = next.trim()
          ? view.state.tr.setNodeMarkup(nodePos, undefined, { ...node.attrs, note: next.trim() })
          : view.state.tr.delete(nodePos, nodePos + node.nodeSize);
        view.dispatch(tr);
        return true;
      },
      // Clean up text pasted from Google Docs / Word / Notion.
      transformPastedHTML: (html) =>
        cleanPastedHtml(html, {
          keepImageHost: process.env.NEXT_PUBLIC_SUPABASE_URL,
          onUnresolvedFootnotes: (n) =>
            toast.info(
              `${n} footnote number${n === 1 ? " was" : "s were"} pasted without ${n === 1 ? "its" : "their"} text. Copy the footnotes too, or add them with the Footnote button.`
            ),
          onDroppedImages: (n) =>
            toast.info(
              `${n} image${n === 1 ? "" : "s"} couldn't be copied. Use the Image button to add ${n === 1 ? "it" : "them"}.`
            ),
        }),
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  useEffect(() => {
    if (editor && value && value !== editor.getHTML()) {
      editor.commands.setContent(value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor]);

  if (!mounted || !editor) return <div className="editor" style={{ minHeight: 360 }} />;

  async function onImage() {
    if (!editor) return;
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const url = await uploadImageToStorage(file);
        const alt = window.prompt(
          "Describe the image for screen readers and search (alt text):",
          file.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ")
        ) ?? "";
        const caption = window.prompt("Caption shown under the image (optional, e.g. the source):", "") ?? "";
        editor.chain().focus().insertContent(figureJson(url, alt.trim(), caption.trim())).run();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Upload failed");
      }
    };
    input.click();
  }

  function onFootnote() {
    if (!editor) return;
    const editing = editor.isActive("footnote");
    const prev = editing ? ((editor.getAttributes("footnote").note as string) ?? "") : "";
    const note = window.prompt(
      editing ? "Footnote text (leave empty to remove the footnote):" : "Footnote text — a source, a caveat or an aside. It is numbered automatically:",
      prev
    );
    if (note === null) return;
    const text = note.trim();
    if (editing) {
      if (text) editor.chain().focus().updateAttributes("footnote", { note: text }).run();
      else editor.chain().focus().deleteSelection().run();
      return;
    }
    if (!text) return;
    editor.chain().focus().insertContent({ type: "footnote", attrs: { note: text } }).run();
  }

  function onAlt() {
    if (!editor) return;
    const prev = (editor.getAttributes("image").alt as string | undefined) ?? "";
    const alt = window.prompt("Alt text for this image:", prev);
    if (alt === null) return;
    editor.chain().focus().updateAttributes("image", { alt: alt.trim() }).run();
  }

  function onLink() {
    if (!editor) return;
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("URL", prev ?? "https://");
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }

  const btn = (active: boolean, onClick: () => void, label: string, title: string) => (
    <button type="button" className={active ? "is-active" : ""} onClick={onClick} title={title} aria-label={title}>
      {label}
    </button>
  );
  const notes = footnotesIn(value);
  const sep = <span className="editor-sep" aria-hidden="true" />;
  const inCallout = editor.isActive("callout");

  return (
    <div className="editor">
      <div className="editor-toolbar" role="toolbar" aria-label="Formatting">
        {btn(editor.isActive("heading", { level: 2 }), () => editor.chain().focus().toggleHeading({ level: 2 }).run(), "H2", "Section heading (shows in the table of contents)")}
        {btn(editor.isActive("heading", { level: 3 }), () => editor.chain().focus().toggleHeading({ level: 3 }).run(), "H3", "Sub-heading")}
        {sep}
        {btn(editor.isActive("bold"), () => editor.chain().focus().toggleBold().run(), "B", "Bold (⌘B)")}
        {btn(editor.isActive("italic"), () => editor.chain().focus().toggleItalic().run(), "I", "Italic (⌘I)")}
        {btn(editor.isActive("link"), onLink, "Link", "Add or edit a link")}
        {sep}
        {btn(editor.isActive("bulletList"), () => editor.chain().focus().toggleBulletList().run(), "• List", "Bulleted list")}
        {btn(editor.isActive("orderedList"), () => editor.chain().focus().toggleOrderedList().run(), "1. List", "Numbered list")}
        {btn(editor.isActive("blockquote"), () => editor.chain().focus().toggleBlockquote().run(), "Quote", "Quote")}
        {btn(inCallout, () => (inCallout ? editor.chain().focus().setParagraph().run() : editor.chain().focus().setNode("callout").run()), "Callout", "Highlight a key line as a callout box")}
        {sep}
        {btn(false, onImage, "Figure", "Upload an image with alt text and a caption")}
        {editor.isActive("image") && btn(false, onAlt, "Alt text", "Edit the selected image’s alt text")}
        {btn(editor.isActive("footnote"), onFootnote, editor.isActive("footnote") ? "Edit note" : "Footnote", "Add a numbered footnote at the cursor (double-click one to edit it)")}
        {btn(false, () => editor.chain().focus().insertContent(NEW_STAT_ROW).run(), "Stats", "Insert a row of three key figures")}
        {btn(false, () => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(), "Table", "Insert a table")}
        {btn(false, () => editor.chain().focus().setHorizontalRule().run(), "—", "Divider line")}
        {editor.isActive("table") && (
          <>
            {sep}
            {btn(false, () => editor.chain().focus().addRowAfter().run(), "+ Row", "Add a row below")}
            {btn(false, () => editor.chain().focus().addColumnAfter().run(), "+ Col", "Add a column to the right")}
            {btn(false, () => editor.chain().focus().deleteRow().run(), "− Row", "Delete this row")}
            {btn(false, () => editor.chain().focus().deleteColumn().run(), "− Col", "Delete this column")}
            {btn(false, () => editor.chain().focus().deleteTable().run(), "Delete table", "Delete the whole table")}
          </>
        )}
        <span className="editor-toolbar-end">
          {btn(false, () => editor.chain().focus().undo().run(), "↶", "Undo (⌘Z)")}
          {btn(false, () => editor.chain().focus().redo().run(), "↷", "Redo (⇧⌘Z)")}
        </span>
      </div>
      <EditorContent editor={editor} />
      {notes.length > 0 && (
        <div className="editor-notes">
          <span className="editor-notes-title">Notes · shown at the end of the page</span>
          <ol>
            {notes.map((n, i) => <li key={i}>{n}</li>)}
          </ol>
          <span className="editor-notes-hint">Double-click a number in the text to edit or remove its note.</span>
        </div>
      )}
    </div>
  );
}
