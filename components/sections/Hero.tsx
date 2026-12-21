import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { getPublishedPosts } from "@/lib/db";
import { START_HERE } from "@/lib/content/site";
import { formatLabel, levelLabel } from "@/lib/learning";

export default async function Hero() {
  const [s, posts] = await Promise.all([getSettings(), getPublishedPosts()]);
  const featured = posts[0];

  return (
    <header className="hero" id="top">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">{s.hero_eyebrow}</span>
            <h1
              dangerouslySetInnerHTML={{ __html: s.hero_headline_html }}
            />
            <p className="hero-lede">{s.hero_bio}</p>
            <div className="hero-actions">
              {s.hero_cta_primary_label && (
                <Link className="btn btn-primary" href={s.hero_cta_primary_href || "/concepts"}>
                  {s.hero_cta_primary_label}
                </Link>
              )}
              {s.hero_cta_secondary_label && (
                <Link className="btn btn-ghost" href={s.hero_cta_secondary_href || "/analysis"}>
                  {s.hero_cta_secondary_label}
                </Link>
              )}
            </div>
            <div className="hero-meta">
              {s.hero_pill_1 && <PillFromString text={s.hero_pill_1} />}
              {s.hero_pill_2 && <PillFromString text={s.hero_pill_2} />}
              {s.hero_pill_3 && <PillFromString text={s.hero_pill_3} />}
            </div>
          </div>
          <aside className="hero-aside hero-panel" aria-label="Where to begin">
            {featured && (
              <Link href={`/analysis/${featured.slug}`} className="hero-feature">
                <span className="hero-panel-label">
                  New {formatLabel(featured.format)?.toLowerCase() ?? "article"}
                  {levelLabel(featured.level) && <> · {levelLabel(featured.level)}</>}
                </span>
                <span className="hero-feature-title">{featured.title}</span>
                {featured.excerpt && <span className="hero-feature-excerpt">{featured.excerpt}</span>}
                <span className="hero-feature-more">Read it <span className="arr">↗</span></span>
              </Link>
            )}
            <div className="hero-starts">
              <span className="hero-panel-label">New here? Start with a path</span>
              <ol>
                {START_HERE.map((p, i) => (
                  <li key={p.href}>
                    <Link href={p.href}>
                      <span className="hero-start-num">{String(i + 1).padStart(2, "0")}</span>
                      <span className="hero-start-name">
                        {p.title}
                        <span className="hero-start-note">{p.note}</span>
                      </span>
                      <span className="arr" aria-hidden="true">→</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </div>

      <Ticker words={s.ticker_words} />
    </header>
  );
}

/**
 * "● Some text" → pill with the leading bullet styled as
 * the existing .dot. Any pill that doesn't start with ● renders as plain text.
 */
function PillFromString({ text }: { text: string }) {
  if (text.startsWith("●")) {
    const rest = text.slice(1).trim();
    return (
      <span className="pill">
        <span className="dot"></span>
        {rest}
      </span>
    );
  }
  return <span className="pill">{text}</span>;
}

function Ticker({ words }: { words: string }) {
  // Accept either " · " or "," as separators.
  const items = words.split(/\s*·\s*|\s*,\s*/).map((w) => w.trim()).filter(Boolean);
  const line = (
    <span>
      {items.map((w, i) => (
        <span key={i}>
          {w} <span className="sep" />{" "}
        </span>
      ))}
    </span>
  );
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">
        {line}
        {line}
      </div>
    </div>
  );
}
