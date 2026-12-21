import Navbar from "@/components/ui/Navbar";
import Hero from "@/components/sections/Hero";
import Skills from "@/components/sections/Skills";
import LearnConcepts from "@/components/sections/LearnConcepts";
import LearnSkills from "@/components/sections/LearnSkills";
import Projects from "@/components/sections/Projects";
import Analysis from "@/components/sections/Analysis";
import Footer from "@/components/ui/Footer";
import type { Metadata } from "next";
import { JsonLd, websiteJsonLd, personJsonLd, SITE_URL } from "@/lib/jsonLd";
import { getSettings } from "@/lib/settings";

// Re-fetch Supabase content at most once a minute so admin edits reach the
// home page without a redeploy (it is otherwise built once, at deploy time).
export const revalidate = 86400; // daily safety net; admin saves refresh pages instantly (app/api/revalidate)

export const metadata: Metadata = {
  alternates: {
    canonical: SITE_URL,
    languages: { "en-IN": SITE_URL, "x-default": SITE_URL },
  },
};

export default async function HomePage() {
  const settings = await getSettings();
  return (
    <>
      <JsonLd data={websiteJsonLd()} />
      <JsonLd data={personJsonLd(settings)} />
      <Navbar />
      <main id="main">
      {/* Learning first: topics, then writing, then the research and expertise
          behind it. Services, contact and personal details live on /about. */}
      <Hero />
      <LearnConcepts />
      <LearnSkills />
      <Analysis />
      <Projects />
      <Skills />
      </main>
      <Footer />
    </>
  );
}
