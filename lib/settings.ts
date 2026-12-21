import { createClient } from "@supabase/supabase-js";

/**
 * Every key we recognise + its fallback. Footer / Hero / Contact / About all
 * read through getSettings(); if a row is missing the fallback ships, so the
 * page never breaks while the user is mid-edit (or before the migration runs).
 */
export const SETTING_DEFAULTS = {
  // ---- footer social ----
  social_linkedin_url: "https://www.linkedin.com/in/deeptisemwal1235",
  social_twitter_url: "https://x.com/deeptis736860",
  social_github_url: "",

  // ---- hero ----
  hero_eyebrow: "Energy policy · Learning hub",
  hero_headline_html: "Understand India’s<br><em>energy sector.</em>",
  hero_bio:
    "Clear explainers, step-by-step learning paths and original research on tariff orders, power markets, regulation and renewable energy. For students, job-seekers and anyone who works with India’s power sector. Written by energy policy researcher Deepti Semwal.",
  hero_pill_1: "Free to read",
  hero_pill_2: "Beginner to advanced",
  hero_pill_3: "Research-backed",
  hero_cta_primary_label: "Start learning ↗",
  hero_cta_primary_href: "/concepts",
  hero_cta_secondary_label: "Browse articles",
  hero_cta_secondary_href: "/analysis",
  hero_image_url:
    "https://brtymmjustqesyworyav.supabase.co/storage/v1/object/public/portfolio-media/hero/deepti-headshot.jpeg",

  // ---- ticker (separator-delimited list) ----
  ticker_words: "Tariff Orders · ARR · Power Markets · Carbon Credits · Green Hydrogen · CBG · Regulations",

  // ---- section heads ----
  section_concepts_eyebrow: "§ 01 — Learn",
  section_concepts_title_html: "Start with a <em>concept.</em>",
  section_concepts_lede: "Pick a topic and follow its learning path — from the basics, to reading the real documents, to preparing them yourself.",
  section_terms_eyebrow: "§ 02 — Skills",
  section_terms_title_html: "Key <em>skills.</em>",
  section_terms_lede: "The terms that come up in every tariff order, market report and interview — each with its own set of articles.",
  section_skills_eyebrow: "§ 05 — Expertise",
  section_skills_title_html: "Areas of <em>expertise.</em>",
  section_skills_lede: "The six areas Deepti researches and writes about. Each one feeds the concepts, learning paths and articles on this site.",
  section_services_eyebrow: "§ Work with me",
  section_services_title_html: "How I can <em>help.</em>",
  section_services_lede: "Alongside the writing, I take on a small number of advisory and research projects, from a one-off read of a tariff order to a longer strategy engagement.",
  section_projects_eyebrow: "§ 04 — Research",
  section_projects_title_html: "Research <em>&</em> projects.",
  section_projects_lede: "The research behind the writing, from a two-year wind study for Gujarat to battery storage and solar control. Click any card for the full write-up.",
  section_analysis_eyebrow: "§ 03 — Articles",
  section_analysis_title_html: "Latest <em>articles.</em>",
  section_analysis_lede: "Explainers, insights and research on India’s energy sector: what new tariff orders, market rules and policies mean, and how to read them yourself.",
  section_contact_eyebrow: "§ Get in touch",
  section_contact_title_html: "Say <em>hello.</em>",
  section_contact_lede: "A question about an article, a topic you’d like covered, or a research or advisory project? Send a note. I read every message.",

  // ---- skills (6 cards, glyph stays hardcoded by index) ----
  skill_1_title: "Energy Regulations",
  skill_1_desc: "CERC and SERC frameworks, the Electricity Act, licensing, and how regulatory filings work.",
  skill_2_title: "Power Markets",
  skill_2_desc: "Day-ahead, real-time and term-ahead markets on IEX and HPX, and how clearing prices are set.",
  skill_3_title: "Tariff Order & ARR",
  skill_3_desc: "Aggregate Revenue Requirement, true-up petitions, and how tariffs for distribution companies are designed.",
  skill_4_title: "Carbon Markets",
  skill_4_desc: "India’s Carbon Credit Trading Scheme, voluntary credits, baselines and MRV, and the PAT scheme.",
  skill_5_title: "CBG — Compressed Bio-Gas",
  skill_5_desc: "The SATAT scheme, feedstock economics, off-take pricing, and how CBG projects are financed.",
  skill_6_title: "Green H₂ & Power Derivatives",
  skill_6_desc: "The National Green Hydrogen Mission, electrolyser tenders, and India’s new electricity derivatives.",

  // ---- services (4 rows) ----
  service_1_title: "Energy Regulations Consultation",
  service_1_desc: "Decode tariff orders, CERC / SERC notifications, and PPA terms. Written opinions, redlines, and stakeholder briefings — turnaround in days, not weeks.",
  service_2_title: "Strategy & New-Initiative Ideation",
  service_2_desc: "For energy startups: market-entry strategy, regulatory moats, and pricing playbooks across power, carbon, hydrogen, and bio-gas.",
  service_3_title: "Energy Consumption Analysis",
  service_3_desc: "Load profiling, tariff arbitrage and demand-side optimisation for industrial and commercial consumers — quantified bill-savings before you sign.",
  service_4_title: "Income Projection in Renewables",
  service_4_desc: "Bankable revenue models for solar, wind and hybrid plants — capturing GTAM, RTC, RECs and emerging green-attribute markets.",

  // ---- contact ----
  contact_email: "deeptisemwal1235@gmail.com",
  contact_location: "Noida, India · IST",
  contact_availability: "Open to research collaborations & advisory work",
  contact_response_time: "Within 48 hours",

  // ---- about page (HTML from Tiptap) ----
  about_intro_html:
    "<p>I'm Deepti Semwal — an energy policy and regulations specialist based in Noida, focused on India's energy transition. I work with startups, regulators, and developers to make sense of tariff orders, carbon markets, and power-sector rules.</p><p>This page is the long version of my work. The short version lives on the <a href=\"/\">home page</a>.</p>",
  about_experience_html:
    "<h2>Experience</h2><ul><li><strong>Independent Consultant — Energy Policy &amp; Regulations</strong> (2024 – present). Advisory engagements for energy startups and policy think-tanks across tariff design, CCTS, CBG, and green hydrogen.</li><li><strong>Research Assistant — IIT Gandhinagar</strong> (2022 – 2024). M.Tech research on distributed energy economics and market design.</li></ul><p><em>Edit this section in /admin/settings → About with your full LinkedIn experience.</em></p>",
  about_education_html:
    "<h2>Education</h2><ul><li><strong>M.Tech, Energy Policy &amp; Regulations</strong> — Indian Institute of Technology Gandhinagar (2022 – 2024)</li><li><strong>B.Tech</strong> — undergraduate degree (year). <em>Add details here.</em></li></ul>",
  about_certifications_html:
    "<h2>Certifications &amp; affiliations</h2><ul><li><em>Add your certifications, training, or memberships here.</em></li></ul>",
  about_skills_html:
    "<h2>Core expertise</h2><ul><li>CERC / SERC regulations, tariff orders, ARR filings</li><li>India CCTS, voluntary carbon credits, PAT scheme</li><li>SATAT / CBG project economics</li><li>National Green Hydrogen Mission, SECI tender analysis</li><li>Power markets (DAM / TAM / RTM) and emerging derivatives</li><li>RE income projection, P90 revenue scenarios</li></ul>",

  // ---- Testimonials (home page section between Services and Projects) ----
  // Leave a quote_n_text empty to hide that slot. Section hides entirely if
  // every slot is empty.
  section_testimonials_eyebrow: "§ — Trust",
  section_testimonials_title_html: "What clients <em>say.</em>",
  testimonial_1_text: "",
  testimonial_1_author: "",
  testimonial_1_role: "",
  testimonial_2_text: "",
  testimonial_2_author: "",
  testimonial_2_role: "",
  testimonial_3_text: "",
  testimonial_3_author: "",
  testimonial_3_role: "",

  // ---- FAQ (about page + FAQPage JSON-LD) ----
  faq_1_q: "Who is this site for?",
  faq_1_a: "Students, job-seekers preparing for roles in the power sector, and professionals who want a clear grounding in how India’s electricity sector is regulated, priced and traded.",
  faq_2_q: "Where should I start?",
  faq_2_a: "Pick a concept, such as Tariff Orders or Energy Markets, and follow its learning path from the basics to reading the real documents. The Skills pages cover key terms like RTM, ToD and CUF.",
  faq_3_q: "Who writes the articles?",
  faq_3_a: "Every article is written by Deepti Semwal, an energy policy and regulations researcher with a Master’s from IIT Gandhinagar and research experience at the Gujarat Power Research & Development Cell (GUVNL).",
  faq_4_q: "Is the content free?",
  faq_4_a: "Yes. Every concept, learning path and article is free to read.",
  faq_5_q: "Does Deepti take on advisory or research work?",
  faq_5_a: "Yes, a small number of projects alongside the writing: regulatory reads, market and tariff analysis, and research collaborations. Use the contact form on this page to get in touch.",
} as const;

export type SettingKey = keyof typeof SETTING_DEFAULTS;
export const SETTING_KEYS = Object.keys(SETTING_DEFAULTS) as SettingKey[];
export type Settings = Record<SettingKey, string>;

function anon() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  );
}

/**
 * Fetched server-side. Safe at build time; uses anon + public RLS read.
 * Always returns every key — missing rows fall back to SETTING_DEFAULTS so
 * components don't need null checks for the common case.
 */
export async function getSettings(): Promise<Settings> {
  const out: Settings = { ...SETTING_DEFAULTS };
  const { data, error } = await anon().from("site_settings").select("key, value");
  if (error) {
    console.error("[settings] read:", error.message);
    return out;
  }
  (data ?? []).forEach((r) => {
    if ((SETTING_KEYS as readonly string[]).includes(r.key) && r.value) {
      out[r.key as SettingKey] = r.value;
    }
  });
  return out;
}
