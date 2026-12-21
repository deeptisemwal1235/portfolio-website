import Link from "next/link";
import Image from "next/image";
import { formatLabel } from "@/lib/learning";

export type ArticleListPost = {
  slug: string;
  title: string;
  category: string | null;
  excerpt: string | null;
  read_time: string | null;
  published_at: string | null;
  format?: string | null;
  level?: string | null;
  cover_image_url?: string | null;
};

// Kept local (not lib/db) so client components can render this list without
// pulling the Supabase client into their bundle.
function monthYear(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
}

function Meta({ p, withCategory }: { p: ArticleListPost; withCategory: boolean }) {
  const parts = [
    withCategory ? p.category : null,
    formatLabel(p.format),
    p.read_time,
  ].filter(Boolean) as string[];
  return (
    <span className="alist-meta">
      {parts.map((t, i) => (
        <span key={i} className={i === 0 && withCategory ? "alist-cat" : undefined}>
          {t}
        </span>
      ))}
    </span>
  );
}

/**
 * Articles as one featured card (the newest) followed by a scannable list:
 * date · title · one short meta line · arrow. Excerpts appear only on the
 * featured card, so the page reads as titles, not paragraphs.
 */
export default function ArticleList({
  posts,
  featured = true,
}: {
  posts: ArticleListPost[];
  featured?: boolean;
}) {
  if (posts.length === 0) return null;
  const [lead, ...rest] = featured ? posts : [null, ...posts];

  return (
    <div className="alist">
      {lead && (
        <Link href={`/analysis/${lead.slug}`} className="alist-feature">
          <div className="alist-feature-copy">
            <span className="alist-eyebrow">
              Latest{lead.category ? ` · ${lead.category}` : ""}
            </span>
            <h3>{lead.title}</h3>
            {lead.excerpt && <p>{lead.excerpt}</p>}
            <div className="alist-feature-foot">
              <span className="alist-meta">
                {lead.published_at && (
                  <time dateTime={lead.published_at}>{monthYear(lead.published_at)}</time>
                )}
                {formatLabel(lead.format) && <span>{formatLabel(lead.format)}</span>}
                {lead.read_time && <span>{lead.read_time}</span>}
              </span>
              <span className="alist-go">Read <span className="arr">→</span></span>
            </div>
          </div>
          <div className="alist-feature-art" aria-hidden="true">
            {lead.cover_image_url ? (
              <Image src={lead.cover_image_url} alt="" fill sizes="(max-width: 820px) 100vw, 480px" />
            ) : (
              <span className="alist-feature-word">{lead.category || "Analysis"}</span>
            )}
          </div>
        </Link>
      )}

      {rest.length > 0 && (
        <ul className="alist-rows">
          {(rest as ArticleListPost[]).map((p) => (
            <li key={p.slug}>
              <Link href={`/analysis/${p.slug}`} className="alist-row">
                <span className="alist-date">
                  {p.published_at && (
                    <time dateTime={p.published_at}>{monthYear(p.published_at)}</time>
                  )}
                </span>
                <span className="alist-main">
                  <span className="alist-title">{p.title}</span>
                  <Meta p={p} withCategory />
                </span>
                <span className="alist-arrow" aria-hidden="true">↗</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
