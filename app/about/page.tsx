import Link from "next/link";
import type { Metadata } from "next";
import Image from "next/image";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import { getSettings } from "@/lib/settings";
import { JsonLd, faqJsonLd, servicesJsonLd } from "@/lib/jsonLd";
import Services from "@/components/sections/Services";
import Testimonials from "@/components/sections/Testimonials";
import Skills from "@/components/sections/Skills";
import ProjectGrid from "@/components/ProjectGrid";
import { getPublishedProjects } from "@/lib/db";
import { EXPERIENCE, EDUCATION, CERTIFICATIONS, OTHER_PROJECTS } from "@/lib/content/about";

export const revalidate = 86400; // projects come from Supabase; admin saves refresh it instantly


export const metadata: Metadata = {
  title: "About · Deepti Semwal",
  description:
    "About Deepti Semwal, energy policy and regulations researcher: background, education, research work, and how to get in touch.",
};

export default async function AboutPage() {
  const [s, projects] = await Promise.all([getSettings(), getPublishedProjects()]);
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
          <section className="about-block" aria-labelledby="exp-h">
            <h2 id="exp-h" className="about-h">Experience</h2>
            <ol className="timeline">
              {EXPERIENCE.map((r) => (
                <li key={r.role + r.org}>
                  <span className="timeline-when">{r.when}</span>
                  <div className="timeline-body">
                    <h3>{r.role}</h3>
                    <span className="timeline-org">{r.org}</span>
                    <p>{r.note}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="about-block" aria-labelledby="edu-h">
            <h2 id="edu-h" className="about-h">Education</h2>
            <div className="edu-grid">
              {EDUCATION.map((d) => (
                <article className="edu-card" key={d.degree}>
                  <span className="edu-degree">{d.degree}</span>
                  <h3>{d.field}</h3>
                  {d.school && <span className="edu-school">{d.school}</span>}
                  {d.when && <span className="edu-when">{d.when}</span>}
                  {d.note && <p>{d.note}</p>}
                </article>
              ))}
            </div>
          </section>

          <section className="about-block about-block--wide" aria-labelledby="proj-h">
            <h2 id="proj-h" className="about-h">Research &amp; projects</h2>
            {projects.length > 0 && <ProjectGrid projects={projects} />}
            {OTHER_PROJECTS.length > 0 && (
              <ul className="other-projects">
                {OTHER_PROJECTS.map((o) => (
                  <li key={o.title}><strong>{o.title}</strong> — {o.note}</li>
                ))}
              </ul>
            )}
          </section>

          <section className="about-block about-block--wide" aria-labelledby="cert-h">
            <h2 id="cert-h" className="about-h">Certifications</h2>
            <div className="cert-grid">
              {CERTIFICATIONS.map((c) => (
                <article className="cert-card" key={c.title}>
                  <span className="cert-issuer">{c.issuer}</span>
                  <h3>{c.title}</h3>
                  <span className="cert-when">{c.when}{c.note ? <> · {c.note}</> : null}</span>
                </article>
              ))}
            </div>
          </section>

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
              <Link className="btn btn-primary" href="/contact">Send a note ↗</Link>
              <Link className="btn btn-ghost" href="/concepts">Start learning</Link>
            </div>
          </div>
        </div>
      </main>

      {/* Expertise moved here from the home page; contact has its own page. */}
      <Skills />
      <Services />
      <Testimonials />

      <Footer />
    </>
  );
}
