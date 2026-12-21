/**
 * About page: structured background, rendered as a timeline, cards and a grid.
 * Taken from the former about_*_html copy (Deepti's LinkedIn). Edit here and
 * redeploy.
 */

export type Role = { role: string; org: string; when: string; note: string };

export const EXPERIENCE: Role[] = [
  {
    role: "Research Intern",
    org: "Gujarat Power Research and Development (GPRD), Gandhinagar",
    when: "Jul 2025 – present",
    note: "On-site research on India’s power sector, including a two-year wind data study for micro wind turbines in Gujarat.",
  },
  {
    role: "Research contributor",
    org: "Dr Kiran C Patel Centre for Sustainable Development (KPCSD), IIT Gandhinagar",
    when: "",
    note: "Authored analytical reports on India’s progress towards SDG 7 (affordable and clean energy) and SDG 12 (responsible consumption and production).",
  },
  {
    role: "Operations Associate",
    org: "IT consulting firm",
    when: "Oct 2020 – Nov 2021",
    note: "Joined as an intern and received a pre-placement offer.",
  },
  {
    role: "Summer Intern",
    org: "Siemens, Andhra Pradesh",
    when: "Jul – Aug 2019",
    note: "Basics of SCADA, PLC, process instrumentation and induction motors.",
  },
  {
    role: "Summer Intern",
    org: "THDC India Limited",
    when: "Jul – Aug 2018",
    note: "Observed the operation of electrical equipment in a hydro power plant.",
  },
];

export type Degree = { degree: string; field: string; school: string; when?: string; note?: string };

export const EDUCATION: Degree[] = [
  {
    degree: "Master’s degree",
    field: "Energy Policy & Regulations",
    school: "Department of Electrical Engineering, IIT Gandhinagar",
    when: "Dec 2023 – Dec 2025",
    note: "Coursework and projects across renewable energy, green hydrogen and electricity markets.",
  },
  {
    degree: "Bachelor’s degree",
    field: "Electrical Engineering",
    school: "",
  },
];

export type Cert = { title: string; issuer: string; when: string; note?: string };

export const CERTIFICATIONS: Cert[] = [
  {
    title: "Electricity Market certificate course",
    issuer: "Indian Energy Exchange (IEX Academy)",
    when: "Aug 2026",
    note: "Certificate of Excellence · ID IEXA-QTdEYdG41v",
  },
  { title: "Hands-on practice on ARR, revenue model and tariff design", issuer: "IIT Gandhinagar · Workshop", when: "Sep 2025" },
  { title: "Green hydrogen and power derivatives", issuer: "IIT Gandhinagar · Workshop", when: "Sep 2025" },
  { title: "Grid operation management and electricity market in India", issuer: "Dept. of Electrical Engineering, IIT Gandhinagar", when: "Sep 2024" },
  { title: "SCADA, PLC, process instrumentation and induction motor basics", issuer: "Siemens · 4 certificates", when: "Jul 2019" },
  { title: "Smart grid technology and its applications", issuer: "GBPIET & Andhra University", when: "Sep 2018" },
];

/** Projects without their own page on the site (those with one are pulled from Supabase). */
export const OTHER_PROJECTS = [
  {
    title: "Global lessons for India’s EV ecosystem",
    note: "Data analysis of global EV policies and market structures to derive actionable insights for India.",
  },
  {
    title: "Smart metering to curb power theft",
    note: "A smart-meter-based framework to reduce non-technical power losses.",
  },
];
