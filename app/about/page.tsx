import Link from "next/link";
import type { Metadata } from "next";
import Image from "next/image";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import { getSettings } from "@/lib/settings";
import { JsonLd, faqJsonLd, servicesJsonLd } from "@/lib/jsonLd";
import Services from "@/components/sections/Services";
import Testimonials from "@/components/sections/Testimonials";
import Contact from "@/components/sections/Contact";


export const metadata: Metadata = {
  title: "About · Deepti Semwal",
  description:
    "About Deepti Semwal, energy policy and regulations researcher: background, education, research work, and how to get in touch.",
};

export default async function AboutPage() {
  const s = await getSettings();
  const faqs = [1, 2, 3, 4, 5]
    .map((i) => ({
      question: s[`faq_${i}_q` as keyof typeof s],
      answer: s[`faq_${i}_a` as keyof typeof s],
    }))
    .filter((f) => f.question && f.answer);
  return (
    <>
      {faqs.length > 0 && <JsonLd data={faqJsonLd(faqs)} />}
      <JsonLd data={servicesJsonLd(s)} />
      <Navbar home={false} />

      <header className="about-hero">
        <div className="container">
          <div className="about-hero-grid">
            <div className="about-hero-text">
              <span className="eyebrow">§ About</span>
              <h1 className="display">
                Hi, I&apos;m<br /><em>Deepti.</em>
              </h1>
              <div
                className="about-intro prose-block"
                dangerouslySetInnerHTML={{ __html: s.about_intro_html }}
              />
            </div>
            <div className="about-hero-portrait">
              <Image
                src={s.hero_image_url}
                alt="Deepti Semwal"
                fill
                priority
                sizes="(max-width: 820px) 70vw, 360px"
              />
            </div>
          </div>
        </div>
      </header>

      <main className="about-body">
        <div className="container">
          <Section html={s.about_experience_html} />
          <Section html={s.about_education_html} />
          <Section html={s.about_certifications_html} />
          <Section html={s.about_skills_html} />

          {faqs.length > 0 && (
            <section className="faq-section" aria-labelledby="faq-heading">
              <h2 id="faq-heading" className="faq-heading">Frequently asked</h2>
              {faqs.map((f, i) => (
                <details className="faq-item" key={i}>
                  <summary>{f.question}</summary>
                  <p className="faq-answer">{f.answer}</p>
                </details>
              ))}
            </section>
          )}

          <div className="about-cta">
            <p className="lede">
              If any of this overlaps with what you&apos;re working on — regulation, market design,
              a financing model, a tariff strategy — I&apos;d like to hear about it.
            </p>
            <div className="hero-actions" style={{ marginTop: 20 }}>
              <a className="btn btn-primary" href="#contact">Send a note ↗</a>
              <Link className="btn btn-ghost" href="/#projects">See research &amp; projects</Link>
            </div>
          </div>
        </div>
      </main>

      {/* Moved here from the home page, which is now learning-first. */}
      <Services />
      <Testimonials />
      <Contact />

      <Footer />
    </>
  );
}

function Section({ html }: { html: string }) {
  if (!html?.trim()) return null;
  return (
    <section
      className="about-section prose-block"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
