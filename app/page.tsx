import Navbar from "@/components/ui/Navbar";
import Hero from "@/components/sections/Hero";
import LearnConcepts from "@/components/sections/LearnConcepts";
import LearnSkills from "@/components/sections/LearnSkills";
import Projects from "@/components/sections/Projects";
import Analysis from "@/components/sections/Analysis";
import AboutStrip from "@/components/sections/AboutStrip";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/ui/Footer";
import type { Metadata } from "next";
import { JsonLd, websiteJsonLd, personJsonLd, SITE_URL } from "@/lib/jsonLd";
import { getSettings } from "@/lib/settings";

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
      {/* Learning first: topics, then writing, then the research behind it,
          then who writes it and how to get in touch. Expertise, services and
          the full bio live on /about. */}
      <Hero />
      <LearnConcepts />
      <LearnSkills />
      <Analysis />
      <Projects />
      <AboutStrip />
      <Contact />
      </main>
      <Footer />
    </>
  );
}
