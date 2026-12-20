/**
 * Cleans HTML pasted into the editor from Google Docs, Word or Notion so it
 * keeps its structure (headings, bold/italic, lists, links, tables) but drops
 * the inline styling those apps add.
 *
 * Images that live on other sites (Docs/Word images are temporary Google or
 * local links) are removed; `onDroppedImages` reports how many, so the
 * editor can ask the author to re-insert them with the Image button.
 */
export function cleanPastedHtml(
  html: string,
  opts: { keepImageHost?: string; onDroppedImages?: (n: number) => void } = {}
): string {
  if (typeof window === "undefined" || !html) return html;
  const doc = new DOMParser().parseFromString(html, "text/html");
  const body = doc.body;

  // Comments, <style>, <meta>, Word's <o:p> and similar.
  const walker = doc.createTreeWalker(body, NodeFilter.SHOW_COMMENT);
  const comments: Node[] = [];
  while (walker.nextNode()) comments.push(walker.currentNode);
  comments.forEach((c) => c.parentNode?.removeChild(c));
  body.querySelectorAll("style, meta, link, script, title, xml").forEach((n) => n.remove());
  Array.from(body.getElementsByTagName("*"))
    .filter((el) => el.tagName.includes(":"))
    .forEach((el) => unwrap(el));

  // Google Docs wraps the whole paste in <b style="font-weight:normal">.
  body.querySelectorAll('b[id^="docs-internal-guid"]').forEach((b) => unwrap(b));

  // Turn styled spans into real bold / italic, then drop the span.
  body.querySelectorAll("span").forEach((span) => {
    const st = (span.getAttribute("style") || "").toLowerCase();
    let inner: Element = span;
    const weight = /font-weight:\s*(\d+|bold)/.exec(st)?.[1];
    if (weight && (weight === "bold" || parseInt(weight, 10) >= 600)) inner = wrapChildren(inner, "strong");
    if (/font-style:\s*italic/.test(st)) inner = wrapChildren(inner, "em");
    if (/vertical-align:\s*super/.test(st)) inner = wrapChildren(inner, "sup");
    if (/vertical-align:\s*sub/.test(st)) inner = wrapChildren(inner, "sub");
    unwrap(span);
  });
  body.querySelectorAll("font").forEach((f) => unwrap(f));

  // Headings: the article title is the H1, so pasted H1 → H2 and H4–H6 → H3.
  body.querySelectorAll("h1").forEach((h) => rename(h, "h2"));
  body.querySelectorAll("h4, h5, h6").forEach((h) => rename(h, "h3"));

  // Google wraps links in a redirect: google.com/url?q=<real>.
  body.querySelectorAll("a[href]").forEach((a) => {
    const href = a.getAttribute("href") || "";
    try {
      const u = new URL(href);
      if (/(^|\.)google\.[a-z.]+$/.test(u.hostname) && u.pathname === "/url" && u.searchParams.get("q")) {
        a.setAttribute("href", u.searchParams.get("q")!);
      }
    } catch {}
  });

  // Images from other hosts won't load on the site — drop and report them.
  let dropped = 0;
  body.querySelectorAll("img").forEach((img) => {
    const src = img.getAttribute("src") || "";
    const ok = opts.keepImageHost && src.startsWith(opts.keepImageHost);
    if (!ok) { img.remove(); dropped++; }
  });
  if (dropped && opts.onDroppedImages) opts.onDroppedImages(dropped);

  // Strip presentational attributes everywhere.
  body.querySelectorAll("*").forEach((el) => {
    ["style", "class", "id", "dir", "lang", "role", "width", "height", "align", "valign", "bgcolor", "border", "cellpadding", "cellspacing"]
      .forEach((a) => el.removeAttribute(a));
  });

  // Docs puts <p> inside every <li> and table cell — keep it simple.
  body.querySelectorAll("li > p:only-child").forEach((p) => unwrap(p));

  // Drop empty paragraphs (blank lines between Docs paragraphs).
  body.querySelectorAll("p").forEach((p) => {
    if (!p.textContent?.replace(/\u00a0/g, " ").trim() && !p.querySelector("img")) p.remove();
  });

  return body.innerHTML.replace(/\u00a0/g, " ");
}

function unwrap(el: Element) {
  const parent = el.parentNode;
  if (!parent) return;
  while (el.firstChild) parent.insertBefore(el.firstChild, el);
  parent.removeChild(el);
}

function wrapChildren(el: Element, tag: string): Element {
  const w = el.ownerDocument.createElement(tag);
  while (el.firstChild) w.appendChild(el.firstChild);
  el.appendChild(w);
  return w;
}

function rename(el: Element, tag: string) {
  const n = el.ownerDocument.createElement(tag);
  while (el.firstChild) n.appendChild(el.firstChild);
  el.replaceWith(n);
}
