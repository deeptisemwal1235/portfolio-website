import { Node, mergeAttributes } from "@tiptap/core";

/**
 * Custom blocks the public site already styles. Without these nodes Tiptap
 * would drop the markup when an existing article is opened and saved.
 *
 *   <div class="callout">…</div>
 *   <div class="stat-row"><div class="stat"><div class="num">…</div><div class="lbl">…</div></div>…</div>
 *   <figure class="figure"><img …><figcaption>…</figcaption></figure>
 */

export const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "inline*",
  defining: true,
  parseHTML: () => [{ tag: "div.callout" }],
  renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes, { class: "callout" }), 0],
});

export const StatRow = Node.create({
  name: "statRow",
  group: "block",
  content: "stat+",
  isolating: true,
  parseHTML: () => [{ tag: "div.stat-row" }],
  renderHTML: () => ["div", { class: "stat-row" }, 0],
});

export const Stat = Node.create({
  name: "stat",
  content: "statNum statLbl",
  isolating: true,
  parseHTML: () => [{ tag: "div.stat" }],
  renderHTML: () => ["div", { class: "stat" }, 0],
});

export const StatNum = Node.create({
  name: "statNum",
  content: "inline*",
  parseHTML: () => [{ tag: "div.num" }],
  renderHTML: () => ["div", { class: "num" }, 0],
});

export const StatLbl = Node.create({
  name: "statLbl",
  content: "inline*",
  parseHTML: () => [{ tag: "div.lbl" }],
  renderHTML: () => ["div", { class: "lbl" }, 0],
});

export const Figure = Node.create({
  name: "figure",
  group: "block",
  content: "image figcaption",
  isolating: true,
  draggable: true,
  parseHTML: () => [{ tag: "figure" }],
  renderHTML: () => ["figure", { class: "figure" }, 0],
});

export const Figcaption = Node.create({
  name: "figcaption",
  content: "inline*",
  parseHTML: () => [{ tag: "figcaption" }],
  renderHTML: () => ["figcaption", 0],
});

/**
 * Footnote: an inline marker that carries its own note text.
 *   <sup class="fn" data-note="Source: CERC order, 2024."></sup>
 * The editor numbers markers in order with a CSS counter; the public page
 * turns them into numbered links plus a "Notes" list (lib/footnotes.ts).
 */
export const Footnote = Node.create({
  name: "footnote",
  group: "inline",
  inline: true,
  atom: true,
  selectable: true,
  addAttributes: () => ({
    note: {
      default: "",
      parseHTML: (el) => el.getAttribute("data-note") ?? "",
      renderHTML: (attrs) => ({ "data-note": attrs.note, title: attrs.note }),
    },
  }),
  parseHTML: () => [{ tag: "sup.fn[data-note]" }],
  renderHTML: ({ HTMLAttributes }) => ["sup", mergeAttributes(HTMLAttributes, { class: "fn" })],
});

export const EDITOR_BLOCKS = [Callout, StatRow, Stat, StatNum, StatLbl, Figure, Figcaption, Footnote];

/** Note texts in document order, read from the editor's HTML. */
export function footnotesIn(html: string): string[] {
  const out: string[] = [];
  const re = /<sup\b[^>]*\bdata-note="([^"]*)"[^>]*>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    out.push(m[1].replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"));
  }
  return out;
}

const stat = (num: string, lbl: string) => ({
  type: "stat",
  content: [
    { type: "statNum", content: [{ type: "text", text: num }] },
    { type: "statLbl", content: [{ type: "text", text: lbl }] },
  ],
});

/** JSON for a new three-figure stat row, ready to edit in place. */
export const NEW_STAT_ROW = {
  type: "statRow",
  content: [stat("0%", "First figure"), stat("0", "Second figure"), stat("0", "Third figure")],
};

export function figureJson(src: string, alt: string, caption: string) {
  return {
    type: "figure",
    content: [
      { type: "image", attrs: { src, alt } },
      { type: "figcaption", content: caption ? [{ type: "text", text: caption }] : [] },
    ],
  };
}
