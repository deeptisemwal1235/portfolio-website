/**
 * Footnotes: the editor stores each one inline as
 *   <sup class="fn" data-note="…"></sup>
 * This numbers them in order, links each number to its note, and appends a
 * "Notes" list (with links back) at the end of the article. URLs in a note
 * become links. Run it before withHeadingIds so "Notes" joins the contents.
 */
const FN_RE = /<sup\b([^>]*)>([\s\S]*?)<\/sup>/gi;

function linkify(escaped: string) {
  return escaped.replace(/\bhttps?:\/\/[^\s<]+/g, (url) => {
    const trail = /[.,;:)\]]+$/.exec(url)?.[0] ?? "";
    const clean = trail ? url.slice(0, -trail.length) : url;
    return `<a href="${clean}" target="_blank" rel="noopener noreferrer">${clean}</a>${trail}`;
  });
}

export function withFootnotes(html: string): string {
  if (!html || !html.includes("data-note")) return html;
  const notes: string[] = [];
  const out = html.replace(FN_RE, (whole, attrs: string) => {
    const note = /\bdata-note="([^"]*)"/i.exec(attrs)?.[1];
    if (note === undefined || !/\bclass="[^"]*\bfn\b/i.test(attrs) || !note.trim()) return note === undefined ? whole : "";
    const n = notes.push(note);
    return `<sup class="fn-ref" id="fnref-${n}"><a href="#fn-${n}" title="${note}" aria-label="Note ${n}">${n}</a></sup>`;
  });
  if (!notes.length) return out;
  const items = notes
    .map((note, i) => `<li id="fn-${i + 1}">${linkify(note)} <a class="fn-back" href="#fnref-${i + 1}" aria-label="Back to the text for note ${i + 1}">↩</a></li>`)
    .join("");
  return `${out}<section class="footnotes"><h2 id="notes">Notes</h2><ol>${items}</ol></section>`;
}
