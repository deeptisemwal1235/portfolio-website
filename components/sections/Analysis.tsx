import Link from "next/link";
import { getPublishedPosts } from "@/lib/db";
import ArticleList from "@/components/ArticleList";
import { getSettings } from "@/lib/settings";

export default async function Analysis() {
  const [all, s] = await Promise.all([getPublishedPosts(), getSettings()]);
  const posts = all.slice(0, 5);
  const hasMore = all.length > 5;

  return (
    <section className="s" id="analysis">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="section-num">{s.section_analysis_eyebrow}</span>
            <h2 dangerouslySetInnerHTML={{ __html: s.section_analysis_title_html }} />
          </div>
          <p className="lede">{s.section_analysis_lede}</p>
        </div>

        {posts.length === 0 ? (
          <p className="lede">Articles coming soon — check back shortly.</p>
        ) : (
          <div className="reveal">
            <ArticleList
              posts={posts.map((p) => ({
                slug: p.slug,
                title: p.title,
                category: p.category,
                excerpt: p.excerpt,
                read_time: p.read_time,
                published_at: p.published_at,
                format: p.format ?? null,
                cover_image_url: p.cover_image_url,
              }))}
            />
          </div>
        )}
        {hasMore && (
          <div style={{ marginTop: 32, textAlign: "right" }}>
            <Link href="/analysis" className="btn btn-ghost">See all analysis ↗</Link>
          </div>
        )}
      </div>
    </section>
  );
}
