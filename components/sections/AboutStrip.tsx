import Image from "next/image";
import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { ABOUT_STRIP } from "@/lib/content/site";

/** Home: a short "who writes this" strip linking to the full About page. */
export default function AboutStrip() {
  const s = getSettings();
  return (
    <section className="s about-strip" id="about">
      <div className="container">
        <div className="about-strip-grid">
          <div className="about-strip-photo">
            <Image src={s.hero_image_small_url} alt="Deepti Semwal" fill sizes="(max-width: 640px) 120px, 200px" />
          </div>
          <div>
            <span className="section-num">{ABOUT_STRIP.eyebrow}</span>
            <h2 className="about-strip-title" dangerouslySetInnerHTML={{ __html: ABOUT_STRIP.title_html }} />
            <p className="about-strip-body">{ABOUT_STRIP.body}</p>
            <div className="hero-actions">
              <Link className="btn btn-ghost" href="/about">More about Deepti <span className="arr">↗</span></Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
