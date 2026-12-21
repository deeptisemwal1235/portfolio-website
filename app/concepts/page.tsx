import type { Metadata } from "next";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import { ConceptGrid } from "@/components/learn/TopicCards";
import { getTopicArticleCounts, listTopics } from "@/lib/db";
import { SITE_URL } from "@/lib/jsonLd";

export const revalidate = 86400; // daily safety net; admin saves refresh pages instantly (app/api/revalidate)
const URL = `${SITE_URL}/concepts`;

export const metadata: Metadata = {
  title: "Concepts · Learn energy policy · Deepti Semwal",
  description:
    "Learn India's energy sector topic by topic — tariff orders, ARR, power markets, policy, regulation, renewables and new energies.",
  alternates: { canonical: URL, languages: { "en-IN": URL, "x-default": URL } },
};

export default async function ConceptsIndex() {
  const [concepts, skills, counts] = await Promise.all([
    listTopics("concept"),
    listTopics("skill"),
    getTopicArticleCounts(),
  ]);
  return (
    <>
      <Navbar home={false} />
      <header className="index-hero">
        <div className="container">
          <span className="eyebrow">§ Learn</span>
          <h1 className="display">Every <em>concept</em>.</h1>
          <p className="lede">
            Each concept has its own learning path — start with what it is, then learn to read the
            real documents, then to prepare them yourself.
          </p>
        </div>
      </header>
      <main id="main">
        <section className="s">
          <div className="container">
            {concepts.length === 0 ? (
              <p className="lede">Concepts are being set up — check back shortly.</p>
            ) : (
              <ConceptGrid concepts={concepts} skills={skills} counts={counts} />
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
