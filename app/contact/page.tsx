import type { Metadata } from "next";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import Contact from "@/components/sections/Contact";
import { SITE_URL } from "@/lib/jsonLd";

const URL = `${SITE_URL}/contact`;

export const metadata: Metadata = {
  title: "Contact · Deepti Semwal",
  description:
    "Get in touch with Deepti Semwal about an article, a topic you'd like covered, or a research or advisory project on India's energy sector.",
  alternates: { canonical: URL, languages: { "en-IN": URL, "x-default": URL } },
};

export default function ContactPage() {
  return (
    <>
      <Navbar home={false} />
      <main id="main" className="contact-page">
        <Contact as="h1" />
      </main>
      <Footer />
    </>
  );
}
