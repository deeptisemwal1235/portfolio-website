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
  opts: {
    keepImageHost?: string;
    onDroppedImages?: (n: number) => void;
    onUnresolvedFootnotes?: (n: number) => void;
  } = {}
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

  // Footnotes from Google Docs ([1] → #ftnt1) and Word ([1] → #_ftn1):
  // turn each reference into an editor footnote carrying its text, and
  // remove the footnote list the apps paste at the end.
  const unresolved = convertFootnotes(body);
  if (unresolved && opts.onUnresolvedFootnotes) opts.onUnresolvedFootnotes(unresolved);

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
    if (el.hasAttribute("data-note")) { el.removeAttribute("style"); return; }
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

const REF_TEXT = /^\s*\[?\s*(\d{1,3}|[ivx]{1,5}|\*)\s*\]?\s*$/i;

/** Returns how many footnote references had no footnote text in the paste. */
function convertFootnotes(body: HTMLElement): number {
  const doc = body.ownerDocument;
  const byAnchor = (key: string) =>
    doc.getElementById(key) ?? body.querySelector(`a[name="${CSS.escape(key)}"]`);
  const refs = Array.from(body.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')).filter(
    (a) => REF_TEXT.test(a.textContent || "") && /(ftn|footnote|fn)/i.test(a.getAttribute("href") || "")
  );
  // Work out each reference's footnote before changing anything. A real
  // reference points forward to its note; the note's own "[1]" link points
  // back, so links that point backwards are skipped.
  const pairs: { a: HTMLAnchorElement; target: Element | null }[] = [];
  for (const a of refs) {
    const key = decodeURIComponent((a.getAttribute("href") || "").slice(1));
    const target = key ? byAnchor(key) : null;
    if (target && target !== a && !(a.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
    pairs.push({ a, target });
  }
  const containers = new Set<Element>();
  let unresolved = 0;
  for (const { a, target } of pairs) {
    if (!target || target === a) { unresolved++; continue; }
    const box = target.closest("li, p, div") ?? target.parentElement;
    if (!box || box.contains(a)) { unresolved++; continue; }
    const clone = box.cloneNode(true) as Element;
    clone.querySelectorAll("a").forEach((x) => { if (REF_TEXT.test(x.textContent || "")) x.remove(); });
    const note = (clone.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
    if (!note) { unresolved++; continue; }
    containers.add(box);
    // Replace the reference (and a <sup>/<span> wrapper that only holds it).
    let outer: Element = a;
    while (outer.parentElement && outer.parentElement !== body &&
      /^(SUP|SPAN)$/.test(outer.parentElement.tagName) &&
      (outer.parentElement.textContent || "").trim() === (a.textContent || "").trim()) {
      outer = outer.parentElement;
    }
    const sup = doc.createElement("sup");
    sup.className = "fn";
    sup.setAttribute("data-note", note);
    outer.replaceWith(sup);
  }
  // Remove the pasted footnote list and any wrapper it leaves empty.
  containers.forEach((box) => {
    let el: Element | null = box;
    while (el && el !== body) {
      const parent: Element | null = el.parentElement;
      el.remove();
      el = parent && parent !== body && !parent.textContent?.trim() && !parent.querySelector("img") ? parent : null;
    }
  });
  // …and the divider the apps put above that list, now with nothing after it.
  if (containers.size) {
    const hrs = Array.from(body.querySelectorAll("hr"));
    for (const hr of hrs.reverse()) {
      if (nothingAfter(hr, body)) hr.remove();
      else break;
    }
  }
  // References whose note wasn't in the paste: keep the number, drop the dead link.
  pairs.forEach(({ a }) => { if (a.isConnected) a.replaceWith(doc.createTextNode(a.textContent || "")); });
  return unresolved;
}

function nothingAfter(el: Element, root: Element): boolean {
  let cur: Element | null = el;
  while (cur && cur !== root) {
    for (let n = cur.nextSibling; n; n = n.nextSibling) {
      if (n.textContent?.trim()) return false;
      if (n instanceof Element && n.querySelector("img")) return false;
    }
    cur = cur.parentElement;
  }
  return true;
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
