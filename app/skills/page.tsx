import type { Metadata } from "next";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import { SkillGrid } from "@/components/learn/TopicCards";
import { getTopicArticleCounts, listTopics } from "@/lib/db";
import { SITE_URL } from "@/lib/jsonLd";

export const revalidate = 86400; // daily safety net; admin saves refresh pages instantly (app/api/revalidate)
const URL = `${SITE_URL}/skills`;

export const metadata: Metadata = {
  title: "Key terms · Learn energy policy · Deepti Semwal",
  description:
    "The key terms of India's power sector — RTM, ToD, ToU, CUF and more — each explained across its own set of articles.",
  alternates: { canonical: URL, languages: { "en-IN": URL, "x-default": URL } },
};

export default async function SkillsIndex() {
  const [skills, concepts, counts] = await Promise.all([
    listTopics("skill"),
    listTopics("concept"),
    getTopicArticleCounts(),
  ]);
  return (
    <>
      <Navbar home={false} />
      <header className="index-hero">
        <div className="container">
          <span className="eyebrow">§ Key terms</span>
          <h1 className="display">Key <em>terms</em>.</h1>
          <p className="lede">
            The terms you&apos;ll meet in every tariff order, market report and interview. Each one
            has its own set of articles, from the basics up.
          </p>
        </div>
      </header>
      <main id="main">
        <section className="s">
          <div className="container">
            {skills.length === 0 ? (
              <p className="lede">Key terms are being set up — check back shortly.</p>
            ) : (
              <SkillGrid skills={skills} concepts={concepts} counts={counts} />
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
