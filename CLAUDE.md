# CLAUDE.md — Deepti Semwal Portfolio Website

> **Design source:** Claude Design prototype bundle at `energy-policy-expert-portfolio-website/`.
> Read `chats/chat1.md` for full design intent. The finalized HTML/CSS/JS files are the
> pixel-perfect visual reference — implement them in Next.js/React, matching every layout
> detail, spacing, color, and typographic choice exactly.

---

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 14** (App Router) | SSR/SSG, Vercel-native, API routes built-in |
| Styling | **Tailwind CSS** + global CSS variables | Matches prototype's CSS-variable architecture |
| Database | **Supabase** (free tier) | Postgres, Auth, Storage — all free |
| Auth | **Supabase Auth** (email/password, single admin) | No extra service needed |
| Image uploads | **Supabase Storage** | Free 1 GB bucket |
| Hosting | **Vercel** (free hobby tier) | Zero-config Next.js deployment |
| Rich text editor | **Tiptap** (open-source) | Blog/project content editing |
| Contact form | Save to Supabase `contacts` table + optional **Resend** (100 emails/day free) | |
| Prose rendering | `@tailwindcss/typography` (`prose` class) | Renders saved HTML from Tiptap |

**All services are free tier — no credit card required for hobby usage.**

---

## Design System — Lock These In Exactly

### Color Tokens (Rose Clay — locked, do not allow user to change)

```css
:root {
  --bg:           #f6e2d5;   /* page background */
  --bg-2:         #f0d2c0;   /* subtle alternate bg */
  --bg-3:         #e8c0a8;   /* deeper bg / hover states */
  --paper:        #fcefe4;   /* card / panel surfaces */
  --ink:          #2f1d1a;   /* primary text */
  --ink-2:        #503530;   /* secondary text */
  --ink-3:        #806258;   /* muted / captions */
  --rule:         #e0b8a4;   /* dividers */
  --rule-2:       #d09f88;   /* stronger dividers */
  --accent:       #c46a5a;   /* CTA, highlights (terracotta-peach) */
  --accent-deep:  #9a4438;   /* accent hover */
  --accent-soft:  #f0c0b0;   /* subtle accent tint */
  --accent-glow:  #f8d6c8;   /* very light accent bg */
  --leaf:         #5e6b48;   /* deep sage — used for tags/chips */
}
```

Map these to Tailwind via `tailwind.config.js` `extend.colors`.

### Typography (Editorial pairing — locked)

| Role | Font | Source |
|---|---|---|
| Display / headings | **Instrument Serif** (regular + italic) | Google Fonts |
| Body / UI | **DM Sans** (400, 500, 700) | Google Fonts |
| Labels / metadata / eyebrows | **JetBrains Mono** (400, 500) | Google Fonts |

Load via `next/font/google`. Apply as CSS variables `--serif`, `--sans`, `--mono`.

Typography classes to implement (match prototype exactly):
- `.display` — Instrument Serif, weight 400, letter-spacing -0.01em, line-height 0.95
- `.eyebrow` — JetBrains Mono, 11px, letter-spacing 0.22em, uppercase, color `--ink-3`
- `.label` — JetBrains Mono, 11px, letter-spacing 0.18em, uppercase

### Body background

Apply subtle radial gradient over the flat `--bg` color (paper-grain warmth):
```css
background-image:
  radial-gradient(1200px 800px at 80% -10%, rgba(201,122,85,0.10), transparent 60%),
  radial-gradient(900px 600px at -5% 30%, rgba(243,205,178,0.35), transparent 60%);
```

### Logo / Favicon

- **DS wordmark** in nav: circular `--ink` filled badge (38×38px, border-radius 50%) with italic `DS` in Instrument Serif in `--paper` color. Beside it: "Deepti Semwal" in Instrument Serif + "Energy Policy · Regulations" in small DM Sans.
- **Favicon:** inline SVG — dark square background `#2a1f17`, italic "DS" text `#f4ebe0`.

---

## Site Structure

```
/                        → Public portfolio (single-page scroll)
/projects/[slug]         → Project full-page article view
/analysis/[slug]         → Blog/analysis article view
/admin                   → Login page
/admin/dashboard         → CMS dashboard (protected)
/admin/projects/new      → Create project
/admin/projects/[id]     → Edit project
/admin/analysis/new      → Create blog post
/admin/analysis/[id]     → Edit blog post
```

Section IDs for smooth-scroll nav: `#top`, `#skills`, `#services`, `#projects`, `#analysis`, `#contact`

---

## Public Sections — Implement Pixel-Perfect from Prototype

### Navbar (`components/ui/Navbar.tsx`)

- Sticky, `backdrop-filter: blur(14px) saturate(140%)`, bg `rgba(244,235,224,0.78)`
- On scroll: add bottom border `var(--rule)` (`nav.scrolled` class via JS scroll listener)
- Left: DS logo mark + name + subtitle
- Center/right: nav links — Skills, Services, Projects, Analysis, Contact
- Far right: `"Let's Talk →"` CTA button (pill, accent bg)
- All links are anchor links (`#section`) on home page; prefix with `/` on inner pages

### 01 — Hero (`components/sections/Hero.tsx`)

Layout: two-column grid (`hero-grid`)
- **Left column:**
  - Eyebrow (JetBrains Mono): `"Deepti Semwal · est. portfolio 2025"`
  - Large display heading (Instrument Serif, ~80–100px): `"Energy Policy & Regulations Expert"`
  - Bio copy: *"I help startups, regulators, and developers navigate India's energy transition — turning tariff orders, carbon markets, and power-sector rules into clear, executable strategy."*
  - Pills row: `● Available for consultation` · `Masters · IIT Gandhinagar` · `Noida, India`
  - CTA buttons: `"View work ↗"` (accent filled) + `"Get in touch"` (ghost/outline)

- **Right column (aside):**
  - Portrait image: `assets/headshot.png` → store in Supabase Storage, reference via env var or Next.js public folder. Subtle bottom gradient overlay in accent tones.
  - Below portrait: short italic quote or availability note

- **Below the grid:** Horizontal ticker / marquee strip (dark `--ink` bg, light text):
  `Tariff Orders · ARR · Power Markets · Carbon Credits · Green Hydrogen · CBG · Regulations ·` (repeated, CSS animation scroll)

### 02 — Skills (`components/sections/Skills.tsx`)

Section header pattern (reused across all sections):
- Section number eyebrow: `§ 01 — Capabilities`
- Section heading: `"What I know."`
- Lede paragraph

6-cell grid (`skills-grid`), each card (`skill` article):
- Numbered eyebrow: `01` – `06` in mono
- SVG glyph icon (stroke, 24×24 viewBox, use inline SVGs from prototype)
- Skill name (Instrument Serif heading)
- 1–2 line description

Skills with descriptions:
1. **Energy Regulations** — CERC/SERC orders, licensing, compliance, and PPA structuring across generation and distribution segments.
2. **Power Markets** — DAM/TAM/RTM mechanics, IEX price-curve reading, and portfolio hedging strategy.
3. **Tariff Order and ARR** — Annual Revenue Requirement filings, tariff petitions, and true-up proceedings.
4. **Carbon Markets** — PAT scheme, carbon credit valuation, and emerging Article 6 compliance pathways.
5. **CBG (Compressed Bio Gas)** — SATAT scheme, feedstock economics, off-take pricing and project finance for CBG developers.
6. **Green Hydrogen & Power Derivatives** — SECI tender analysis, electrolyser economics, and electricity derivative instruments.

### 03 — Services (`components/sections/Services.tsx`)

Section eyebrow: `§ 02 — Engagement`
Section heading: `"How I can help."`
Lede: *"Four service tracks I run for clients — from one-off regulatory reads to month-long strategy retainers. Each engagement is scoped against your decision deadline, not the other way around."*

Editorial vertical list (`services-list`) — each service is a clickable row linking to `#contact`:
- Service number: `/01`, `/02`, `/03`, `/04` in mono
- Service title in Instrument Serif (display size)
- Description in DM Sans
- `↗` arrow right-aligned

Services:
1. **Energy Regulations Consultation** — Decode tariff orders, CERC/SERC notifications, and PPA terms. Written opinions, redlines, and stakeholder briefings — turnaround in days, not weeks.
2. **Strategy & New-Initiative Ideation** — For energy startups: market-entry strategy, regulatory moats, and pricing playbooks across power, carbon, hydrogen, and bio-gas.
3. **Energy Consumption Analysis** — Load profiling, baseline benchmarking, and peak-demand reduction plans that translate directly into lower power-purchase costs.
4. **Income Projection in RE** — Financial modelling for solar, wind, and hybrid assets — tariff discovery, generation forecasting, and P90 revenue scenarios.

### 04 — Projects (`components/sections/Projects.tsx`)

Section eyebrow: `§ 03 — Projects`
Section heading: `"Selected work."`
Lede: *"Selected academic and consulting projects — from microgrid economics to MPPT control. Click any card for the full write-up."*

Asymmetric 3-card grid (`project-grid`). Each card:
- Thumbnail area with cover image (or styled placeholder with `scene-label` text if no image yet)
- Year badge (mono, top-right of thumb)
- Project title (Instrument Serif)
- Tag chips (e.g. `Wind`, `Techno-econ`)
- Clicking card → `/projects/[slug]`

**Seed projects (add via admin or SQL):**

| Slug | Title | Year | Tags |
|---|---|---|---|
| `micro-wind-turbine-cost-benefit-2025` | Micro wind turbine vs. large turbine — a cost-benefit analysis | 2025 | Wind, Techno-econ |
| `bess-smart-ev-charging-flexibility-2025` | BESS & smart EV charging for grid flexibility | 2025 | Storage, EV |
| `mppt-grey-wolf-optimization-pv-2020` | MPPT design using grey-wolf optimization for PV systems under partial shading | 2020 | Solar, Control, Optimisation |

### 05 — My Analysis / Blogs (`components/sections/Analysis.tsx`)

Section eyebrow: `§ 04 — Analysis`
Section heading: `"My analysis."` (with `<em>analysis</em>` in italic Instrument Serif)

Blog card grid (`analysis-grid`), each card (`article`):
- Cover image area (placeholder until real image added)
- Category tag chip + read time
- Article title
- Excerpt
- Date + `"Read →"`

**Seed blog posts (add via admin or SQL — content already written in prototype `blog/` folder, copy verbatim):**

| Slug | Title | Category |
|---|---|---|
| `cbg-satat-2-0-bankable` | Why SATAT 2.0 finally makes CBG bankable | Bio-energy |
| `cbam-india-readiness` | CBAM and India: reading the EU carbon border mechanism | Carbon |
| `green-h2-seci-tender` | Inside SECI's latest green hydrogen tender | Hydrogen |
| `discom-true-up-explained` | How DISCOM true-up proceedings actually work | Tariff |
| `electricity-derivatives-india` | Electricity derivatives come to India — what traders need to know | Power Markets |
| `pm-surya-ghar-rooftop` | PM Surya Ghar — the real numbers behind the rooftop push | Solar |

Empty state (when no posts): *"Articles coming soon — check back shortly."*

### 06 — Contact (`components/sections/Contact.tsx`)

Two-column layout:
- **Left:** contact details
  - Email: `deeptisemwal1235@gmail.com` (mailto link)
  - Location: Noida, India
  - Availability note: `● Available for consultation`
- **Right:** form with fields:
  - Name (text, required, placeholder: `"Your full name"`)
  - Email (email, required, placeholder: `"you@company.com"`)
  - Subject (text, placeholder: `"What is this about?"`)
  - Message (textarea 5 rows, required, placeholder: `"Tell me a little about your project, timeline, and what you'd like to discuss…"`)
  - Submit button: `"Send message →"` (accent filled)
- On submit: POST to `/api/contact` → save to Supabase `contacts` table
- Show success/error toast via `sonner`

---

## Project Detail Page (`/projects/[slug]`)

Match `projects/micro-wind.html`, `projects/bess-ev.html`, `projects/mppt.html` from prototype.

Layout:
- Back link: `← Back to projects` (links to `/#projects`)
- Detail meta row: Category tag · Year · Read time · `by Deepti Semwal`
- Large display heading (Instrument Serif)
- Standfirst / excerpt paragraph (larger, italic)
- Full-width cover image banner (placeholder striped div until image uploaded)
- Rich text body (`prose` class, max-width ~720px, centered)
  - Supports: drop caps on first paragraph, stat rows (`detail-stat` items), callout blocks (`detail-callout`), figure/caption pairs
- Footer nav: prev/next project links

Fetch: `getStaticParams` from Supabase `projects` table (published only). Use `generateMetadata` with title + excerpt.

---

## Blog Detail Page (`/analysis/[slug]`)

Match `blog/cbg-satat.html` etc. from prototype (identical layout to project detail).

Layout:
- Back link: `← Back to analysis`
- Meta: Category · Date (e.g. `May 2026`) · Read time · `by Deepti Semwal`
- Heading + standfirst
- Cover image banner
- Rich text body (`prose` class)

Fetch: `getStaticParams` from Supabase `posts` table (published only).

---

## Database Schema (Supabase / Postgres)

```sql
-- Projects
create table projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  excerpt text,                 -- standfirst, ~160 chars
  content text,                 -- HTML from Tiptap
  cover_image_url text,
  year int,
  category text,
  tags text[],
  read_time text,               -- e.g. "8 min read"
  published boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Blog posts (My Analysis)
create table posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  excerpt text,
  content text,                 -- HTML from Tiptap
  cover_image_url text,
  category text,
  tags text[],
  read_time text,
  published boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Contact form submissions
create table contacts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text,
  message text not null,
  created_at timestamptz default now()
);
```

**RLS Policies:**
- `projects`, `posts`: public `SELECT` where `published = true`; authenticated users full access
- `contacts`: anyone can `INSERT`; only authenticated users can `SELECT`

---

## Admin CMS

### Auth & Middleware

- Single user — create manually in Supabase Auth dashboard (no public sign-up route)
- `/admin` → login form (email + password) using `@supabase/ssr`
- `middleware.ts` protects all `/admin/*` routes → redirect to `/admin` if unauthenticated
- Logout button in admin nav

### Dashboard (`/admin/dashboard`)

- Two tables: Projects list + Analysis list
- Columns: Title · Status (Published / Draft) · Year/Date · Edit · Delete
- `"New Project"` and `"New Article"` CTA buttons

### Editor (shared pattern for projects and posts)

Fields:
- Title → auto-generates slug (editable)
- Excerpt / standfirst (textarea)
- Category (text)
- Tags (comma-separated or tag chip input)
- Year (number — projects only)
- Read time (text, e.g. `"6 min read"`)
- Cover image (file upload → Supabase Storage bucket `portfolio-media`)
- **Content** — Tiptap rich text editor with: headings (H2, H3), bold, italic, lists, blockquote, image insert, link, horizontal rule, drop-cap support
- Published toggle
- Save / Publish button

---

## File Structure

```
deepti-portfolio/
├── app/
│   ├── page.tsx                   # Main portfolio page (all sections)
│   ├── layout.tsx                 # Root layout, fonts, metadata
│   ├── globals.css                # CSS custom properties (matches prototype :root exactly)
│   ├── projects/
│   │   └── [slug]/page.tsx        # Project detail
│   ├── analysis/
│   │   └── [slug]/page.tsx        # Blog article
│   ├── api/
│   │   └── contact/route.ts       # Contact form POST handler
│   └── admin/
│       ├── page.tsx               # Login
│       ├── dashboard/page.tsx
│       ├── projects/
│       │   ├── new/page.tsx
│       │   └── [id]/page.tsx
│       └── analysis/
│           ├── new/page.tsx
│           └── [id]/page.tsx
├── components/
│   ├── sections/
│   │   ├── Hero.tsx
│   │   ├── Skills.tsx
│   │   ├── Services.tsx
│   │   ├── Projects.tsx
│   │   ├── Analysis.tsx
│   │   └── Contact.tsx
│   ├── ui/
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   ├── ProjectCard.tsx
│   │   ├── ArticleCard.tsx
│   │   ├── Ticker.tsx             # Marquee strip under hero
│   │   └── RichTextEditor.tsx     # Tiptap wrapper
│   └── admin/
│       ├── AdminNav.tsx
│       └── ImageUpload.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts              # Browser Supabase client
│   │   ├── server.ts              # Server Supabase client
│   │   └── middleware.ts
│   └── utils.ts                   # slugify, formatDate, calcReadTime
├── middleware.ts                   # Protect /admin/*
├── public/
│   └── headshot.png               # Hero portrait (copy from assets/headshot.png)
├── .env.local
├── tailwind.config.js
├── next.config.js
└── package.json
```

---

## Animations & Interactions (match prototype)

- **Scroll reveal:** elements with `.reveal` class fade-in + translate-up when they enter viewport. Use `IntersectionObserver` in a `useEffect` hook or a `RevealWrapper` client component. CSS:
  ```css
  .reveal { opacity: 0; transform: translateY(24px); transition: opacity 0.6s ease, transform 0.6s ease; }
  .reveal.visible { opacity: 1; transform: none; }
  ```
- **Ticker/marquee:** CSS `@keyframes` horizontal scroll, duplicated content for seamless loop. Pause on hover.
- **Nav scroll effect:** add `scrolled` class to nav on `window.scrollY > 10`.
- **Service rows:** hover → background shifts to `--bg-2`, `↗` arrow translates right.
- **Project cards:** hover → thumb image scales slightly (1.03), card lifts with box-shadow.
- No heavy animation libraries — all CSS-driven.

---

## Key Dependencies

```json
{
  "dependencies": {
    "next": "14.x",
    "react": "18.x",
    "tailwindcss": "3.x",
    "@tailwindcss/typography": "^0.5",
    "@supabase/supabase-js": "^2",
    "@supabase/ssr": "^0.5",
    "@tiptap/react": "^2",
    "@tiptap/starter-kit": "^2",
    "@tiptap/extension-image": "^2",
    "@tiptap/extension-link": "^2",
    "@tiptap/extension-placeholder": "^2",
    "resend": "^3",
    "slugify": "^1",
    "date-fns": "^3",
    "sonner": "^1"
  }
}
```

---

## Environment Variables

```env
# .env.local — never commit
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Optional — contact form email notification
RESEND_API_KEY=your-resend-key
CONTACT_TO_EMAIL=deeptisemwal1235@gmail.com
```

Add all to Vercel → Settings → Environment Variables before deploying.

---

## Deployment Checklist

1. Create Supabase project → run SQL migrations above → enable RLS policies
2. Create Supabase Storage bucket `portfolio-media` (public read)
3. Create admin user: Supabase Dashboard → Authentication → Users → Invite User
4. Upload `headshot.png` to `public/` or Supabase Storage
5. Push code to GitHub → connect to Vercel → add env vars → deploy
6. Seed 3 projects + 6 blog posts via admin dashboard (use content from prototype `projects/` and `blog/` HTML files — the full article text is already written there)
7. Verify `/admin` login works on production
8. Test contact form end-to-end

---

## Content Migration from Prototype

The prototype `blog/` and `projects/` HTML files contain complete, publication-ready article content. When seeding:

- Copy body text from `<main class="detail-body">` into the Tiptap editor
- Use `<h1>` as the post title, `<p class="standfirst">` as excerpt
- Image placeholders (`<div class="detail-banner">`) → replace with real images when available; leave cover_image_url null until then

**Prototype blog files → post slugs:**
- `blog/cbg-satat.html` → `cbg-satat-2-0-bankable`
- `blog/cbam-india.html` → `cbam-india-readiness`
- `blog/green-h2-tender.html` → `green-h2-seci-tender`
- `blog/discom-true-up.html` → `discom-true-up-explained`
- `blog/power-derivatives.html` → `electricity-derivatives-india`
- `blog/rooftop-pm-surya.html` → `pm-surya-ghar-rooftop`

**Prototype project files → slugs:**
- `projects/micro-wind.html` → `micro-wind-turbine-cost-benefit-2025`
- `projects/bess-ev.html` → `bess-smart-ev-charging-flexibility-2025`
- `projects/mppt.html` → `mppt-grey-wolf-optimization-pv-2020`

---

## Session Log

### Session 1 — 2026-05-24 — Public site scaffold

Scope: ship the full public portfolio (everything visible at `/`, `/projects/[slug]`, `/analysis/[slug]`) and stub the contact API. CMS / Supabase / Tiptap / Resend are deferred to Session 2.

Added:
- `package.json`, `tsconfig.json`, `next.config.js`, `postcss.config.js`, `tailwind.config.ts`, `.gitignore`, `README.md`
- `app/layout.tsx` — fonts (Instrument Serif, DM Sans, JetBrains Mono via `next/font/google` → CSS vars), inline-SVG favicon, Sonner toaster, `NavScroll` mount
- `app/globals.css` — ported verbatim from prototype `assets/styles.css`, with the design tokens kept exactly as specified
- `app/page.tsx` — composes the six public sections
- `app/projects/[slug]/page.tsx` and `app/analysis/[slug]/page.tsx` — SSG via `generateStaticParams`, prototype copy rendered into `.detail-body` via `dangerouslySetInnerHTML`
- `app/api/contact/route.ts` — POST stub: validates, logs, returns `{ok:true}` (Supabase persistence + Resend in Session 2)
- `components/sections/{Hero,Skills,Services,Projects,Analysis,Contact}.tsx`
- `components/ui/{Navbar,Footer,NavScroll}.tsx` — `NavScroll` is the only client component; it handles the scroll class, `IntersectionObserver` reveal, and `[data-year]` from the prototype's `script.js`
- `components/ContactForm.tsx` — client form, sonner toasts, POSTs to `/api/contact`
- `lib/content/projects.ts` and `lib/content/posts.ts` — typed seed arrays. Body copy lifted verbatim from each prototype detail HTML. The shape (slug/title/excerpt/contentHtml/cover) matches the planned Supabase schema, so Session 2 can swap fetching from the same template
- `public/headshot.png` — copied from prototype assets

Verified: `npm run build` succeeds, 14 routes prerendered (1 home, 6 analysis, 3 projects, 1 not-found, 1 dynamic API).

Out of scope (Session 2+): Supabase client + schema + RLS, `/admin` login & dashboard, Tiptap editor, image upload to Storage, Resend email, Vercel deploy. The contact API will be swapped to persist + email at that point.

Git: repo initialised at the workspace root, author `Deepti <deeptisemwal1235@gmail.com>` (repo-local config), single commit pushed to `main` on `https://github.com/deeptisemwal1235/portfolio-website.git`. The prototype bundle under `energy-policy-expert-portfolio-website/` is gitignored — it stays locally as visual reference but doesn't ship.

### Session 2 — 2026-05-24 — Supabase CMS + admin + Resend + deploy guide

Scope: everything deferred from Session 1 — Supabase persistence, admin CMS, Tiptap editor, Resend wiring, and a step-by-step deploy guide. The public site now reads from Supabase instead of the static seed.

Added:
- `supabase/schema.sql` — projects, posts, contacts tables + `updated_at` trigger + RLS policies + Storage `portfolio-media` bucket policies. Run once via Supabase SQL editor.
- `lib/supabase/{client,server,middleware}.ts` — `@supabase/ssr` clients (browser, RSC, edge middleware)
- `lib/db.ts` — server-side fetchers (`getPublishedProjects`, `getProjectBySlug`, `getPublishedPosts`, `getPostBySlug`, `formatPostDate`) and cookie-free `listPublished*Slugs` helpers for `generateStaticParams` at build time
- `lib/svgMap.ts` — slug → SVG / thumb-class map so the three prototype projects keep their hand-drawn schematics; new admin-created projects fall back to a rotating gradient placeholder
- `lib/types.ts` — `ProjectRow`, `PostRow`
- `middleware.ts` + `lib/supabase/middleware.ts` — protects `/admin/*` (redirects unauthenticated → `/admin`, and already-signed-in → `/admin/dashboard`)
- Refactored `components/sections/Projects.tsx`, `components/sections/Analysis.tsx`, `app/projects/[slug]/page.tsx`, `app/analysis/[slug]/page.tsx` to fetch from Supabase. Pages use `revalidate = 60` for ISR.
- `app/admin/layout.tsx` + `app/admin/admin.css` — admin chrome (rose-clay palette, utilitarian tables / forms / Tiptap styles)
- `app/admin/page.tsx` — login form (`components/admin/LoginForm.tsx`, email/password via Supabase Auth)
- `app/admin/dashboard/page.tsx` — projects + posts tables with status pills + edit/delete (`components/admin/{AdminNav,DeleteRowButton}.tsx`)
- `app/admin/{projects,analysis}/new/page.tsx` and `[id]/page.tsx` — create/edit shared component `components/admin/ContentEditor.tsx` (title/slug auto, excerpt, category, tags, year or publish-date, read time, cover upload, published toggle)
- `components/admin/RichTextEditor.tsx` — Tiptap (StarterKit + Link + Image + Placeholder) with toolbar (H2/H3, bold/italic, lists, blockquote, HR, link, image upload)
- `components/admin/ImageUpload.tsx` + `lib/storage.ts` — uploads to Supabase Storage `portfolio-media` bucket, returns public URL
- Updated `app/api/contact/route.ts` — persists to `contacts` via service-role client, fires Resend email if `RESEND_API_KEY` + `CONTACT_TO_EMAIL` are set (failure to send email does not fail the save)
- `scripts/seed.ts` — one-shot idempotent seeder that upserts the prototype 3 projects + 6 posts; run `npx tsx scripts/seed.ts`
- `.env.example` — documents the five (or six) required env vars
- `SETUP.md` — end-to-end first-time setup: Supabase project / schema / storage / admin user / API keys / Resend / local dev / seed / Vercel deploy via GitHub

Out of scope (Session 3+): live deploy verification (waiting on user to create Supabase + Resend accounts and paste keys), favicon iteration, draft preview routes, project/post drag-to-reorder.

Verified: `npm run build` succeeds with placeholder env vars; 11 routes generated (4 admin, 2 dynamic detail, public home, login, not-found, api). Middleware compiled to 82.4 kB.

### Session 3 — 2026-05-24 — Supabase wired, seeded, live on Vercel

Scope: connect the Session 2 scaffold to a real Supabase project, seed it, and ship it to Vercel. No code changes — pure configuration + deploy.

Done:
- `.env.local` populated with Supabase project `brtymmjustqesyworyav`, the new-format API keys (`sb_publishable_*` as anon, `sb_secret_*` as service role), Resend key, and `CONTACT_TO_EMAIL`. File is gitignored.
- Ran `supabase/schema.sql` in the Supabase SQL editor → `projects`, `posts`, `contacts` tables + RLS + Storage bucket policies in place.
- Created Storage bucket `portfolio-media` (public read).
- Created admin auth user in Supabase Auth (email `deeptisemwal1235@gmail.com`).
- Ran `npx tsx scripts/seed.ts` → 3 projects + 6 posts upserted successfully.
- `npm run build` against live Supabase: 15 routes (public home + 3 project SSG + 6 analysis SSG + 6 admin + api + not-found), middleware 82.4 kB.
- Imported the GitHub repo into Vercel as `portfolio-website`, framework auto-detected Next.js, env vars pasted into Production + Preview + Development scope.
- **Live:** https://portfolio-website-xi-ivory.vercel.app
- Smoke-tested live: `/`, `/projects/micro-wind-turbine-cost-benefit-2025`, `/analysis/cbg-satat-2-0-bankable`, `/admin` all return 200.

---

## Backlog (deferred — pick up in future sessions)

Legend: **🔥** high-impact / do-soon · **📦** quality-of-life · **🌱** nice-to-have

### Operational
- 📦 Verify a custom Resend sending domain (currently emails go from the sandbox `onboarding@resend.dev`, which is rate-limited and may land in spam). Once verified, set `RESEND_FROM_EMAIL=Portfolio <contact@yourdomain.com>` in Vercel env.
- 🌱 Point a real custom domain at the Vercel project (e.g. `deeptisemwal.com`) and update the Supabase Site URL accordingly.

### UI / UX
- 📦 Admin-created projects with no cover image always get `thumb-a` gradient — rotate a/b/c by index instead.
- 📦 Footer is three-up center alignment — could tighten: name + tagline left, social right.
- 📦 No favicon variations (apple-touch-icon, maskable). Single SVG works but install on mobile looks generic.
- 📦 Footer mentions "Designed with care · Noida → World" — replace with a real tagline or remove.
- 🌱 Pause ticker on hover; respect `prefers-reduced-motion`.

### Features missing
- 📦 **Category filter** on analysis once post count > ~8.
- 📦 **Related-posts** widget on each article (by shared category/tags).
- 📦 **Share buttons** on articles (X, LinkedIn, copy-link).
- 📦 **"Last updated"** indicator on articles when `updated_at` > `published_at + N days`.
- 📦 **Newsletter signup** even if it's just a Supabase email-capture row.
- 📦 **Drag-reorder for posts** (currently only projects have it).
- 📦 **Image library / reuse** in admin — every upload creates a new file; can't pick a previously-uploaded image.
- 🌱 Site-wide search (FlexSearch in browser is enough for this content size).
- 🌱 Auto-save / draft in Tiptap editor — long writes risk loss on tab close.
- 🌱 Post revision history.
- 🌱 Bulk publish/delete in admin.
- 🌱 Soft-delete / trash with 30-day restore.

### SEO
- 📦 **Breadcrumb JSON-LD** on detail pages (`Home > Analysis > {title}`).
- 📦 **Canonical URLs** explicit on home + index pages (detail pages done in Session 6).
- 📦 Project pages use `Article` — `TechArticle` or `ScholarlyArticle` would be more precise.
- 📦 Declare `<link rel="alternate" hreflang>` even at single-locale.
- 🌱 Add `/feed.xml` (RSS/Atom) — energy analysts use feed readers.
- 🌱 Verify ownership in Google Search Console + Bing Webmaster + submit sitemap.

### AI / LLM optimization
- 📦 **Structured Service schema** for the 4 services — appears in AI assistant "what does she offer" answers.
- 📦 **FAQ block on `/about`** ("What does Deepti consult on?", "Where is she based?") with FAQPage JSON-LD. AI loves Q&A.
- 🌱 **Author bio block** on every article with structured Person data — helps AI cite you, not just the article.
- 🌱 Wrap dates in `<time datetime="...">` for richer parsing.

### Performance
- 📦 Pre-generate OG image at build instead of edge runtime.
- 📦 Add `@next/bundle-analyzer` so future bloat is visible.
- 🌱 PWA manifest + service worker for installable / offline-first.
- 🌱 Lazy-load `sonner` toaster import (saves ~10KB on first paint).
- 🌱 Preload the hero image with `<link rel="preload" as="image">` for absolute fastest LCP.

### Accessibility
- 📦 **Focus trap** inside open mobile drawer — tab currently leaks to elements behind the drawer.
- 📦 Respect `prefers-reduced-motion` — disable ticker, reveal transitions, hover translates.
- 📦 Color contrast: `--ink-3` (#806258) on `--bg-2` (#f0d2c0) is ~3.4:1 — below WCAG AA 4.5:1 for body. Bump `--ink-3` to ~#6a4f44.
- 📦 Add `aria-modal="true"` to mobile drawer when open.
- 🌱 Audit heading hierarchy (h1 → h2 → h3 with no skips).
- 🌱 Add `aria-describedby` from form fields to help/error text.

### Security
- 📦 **Origin check on `/api/contact`** — drop requests not from your own domain or empty Origin (kills most bots).
- 📦 Sanitize Tiptap HTML server-side (DOMPurify) — belt-and-suspenders against admin-side mistakes.
- 📦 Add a honeypot field to the contact form — kills 90% of bot submissions instantly.
- 🌱 Tighten CSP to nonce-based (drop `'unsafe-inline'` from script-src).
- 🌱 2FA on Supabase admin login.

### Reliability / observability
- 📦 **Global `error.tsx`** error boundary so a render failure in one section doesn't blow up the page.
- 📦 **Supabase nightly backups** — set up via Supabase dashboard → Database → Backups (free tier has 7-day point-in-time).
- 📦 **Sentry (or similar)** for runtime error tracking — free tier covers personal sites.
- 🌱 UptimeRobot or BetterStack ping every 5 min.

### Admin UX
- 📦 **`Cmd+S` shortcut** in editor to save.
- 📦 **Unsaved-changes warning** when navigating away from the editor.
- 📦 **Visible link** to draft preview directly from the editor (currently have to go back to dashboard).
- 📦 **Saving spinner** in the editor toolbar.
- 🌱 Mobile-friendly admin (currently desktop-only assumption).
- 🌱 "Duplicate post" button to clone a post as starter.

### Content (user tasks)
- ✅ ~~Real About page content~~ — done from LinkedIn (Session 14); now structured in `lib/content/about.ts` (Session 21).
- 🔥 **At least one project cover image** uploaded — proves the upload flow works and looks great on social.
- 📦 **Testimonials section** with 2-3 quotes from clients/professors. Trust signal.
- 📦 Write the next 1–2 analysis posts through admin to validate the end-to-end author flow.

### Dev experience
- 🌱 Vitest + Playwright for at least one smoke test per public route.
- 🌱 Storybook for the section components.
- 🌱 Expand README with full "fork this and use it" walkthrough.

---

### Session 4 — 2026-05-24 — Polish + CMS expansion

Scope: clear every remaining backlog item from Session 3, then a polish round (404, JSON-LD, footer social).

Headshot + media
- New portrait `deepti-headshot.jpeg` uploaded to Supabase Storage at `portfolio-media/hero/deepti-headshot.jpeg`. Hero now reads from `NEXT_PUBLIC_HEADSHOT_URL` with the bucket URL as fallback. Old `public/headshot.png` deleted.
- `scripts/upload-headshot.ts` — one-off uploader using the service role key.

Social + SEO
- `app/opengraph-image.tsx` — Next ImageResponse renders a 1200x630 brand card (Rose Clay bg, DS mark, "Energy Policy & Regulations Expert" serif headline, capability strip).
- `app/layout.tsx` got `metadataBase`, full `openGraph` + `twitter` blocks. Twitter inherits the OG image via Next convention.
- `app/sitemap.ts` + `app/robots.ts` — auto-generated XML sitemap (home + every published project + post with real `updated_at` lastmod), robots blocks `/admin` and `/api`.
- `lib/jsonLd.tsx` — JSON-LD builders for WebSite, Person, Article (project detail), BlogPosting (analysis detail). Home + both detail templates emit structured data.

Mobile UX
- Hamburger nav: client `Navbar` with slide-down drawer rendered as a sibling of `<nav>` (the nav's `backdrop-filter` was containing-blocking `position: fixed` descendants — drawer was collapsing to ~76px).
- Mobile clamps: hero h1 → `clamp(58px, 19vw, 104px)`, gutter min → 32px, sections + detail pages tightened (drop-cap 4.4em → 3em, stat-row collapses to 1-col below 380px, banner 21:9 → 16:10 on phones).
- Fixed `.nav-inner { padding: 18px 0 }` silently zeroing the container's horizontal padding — split into `padding-top`/`padding-bottom`.

Reliability + analytics
- Rate-limit on `/api/contact`: in-memory sliding window keyed by `x-forwarded-for`, 3 req / 60s per IP, `429` + `Retry-After` header. Frontend surfaces the server message in the toast.
- `@vercel/analytics` + `@vercel/speed-insights` mounted in `layout.tsx`.
- `.github/workflows/build.yml` — `npm ci && npm run build` on every PR + push, against stub Supabase env so secrets aren't required for the check.

CMS
- View/Preview link per row in the admin dashboard.
- Tag autocomplete in `ContentEditor` (`<datalist>` + click-to-add chips) backed by `lib/db.listAllTags(table)`.
- Draft-preview routes `/admin/preview/projects/[slug]` and `/admin/preview/analysis/[slug]` — fetch via `get*BySlugForAdmin` (no `published` filter), render with detail templates plus a coloured banner ("DRAFT PREVIEW" or "Published").
- Drag-to-reorder for the projects grid: new `display_order` column (migration `0001_project_display_order.sql`), `/admin/projects/order` with native HTML5 drag handles + ↑/↓ buttons, `getPublishedProjects()` now sorts by `display_order` first.
- `site_settings` (key/value) table for editable site config. Footer renders LinkedIn / X / GitHub icons from this table; admin can edit at `/admin/settings`. Migration `0002_site_settings.sql` seeds with the supplied URLs.

Polish
- Branded 404 (`app/not-found.tsx`) in the Rose Clay palette with home + contact CTAs.

Verified: live at https://portfolio-website-xi-ivory.vercel.app — home, projects, analysis, admin, and `/sitemap.xml` + `/robots.txt` all return 200. Rate limiter test (5 POSTs from same forwarded IP) returns `200,200,200,429,429` with `Retry-After: 58`.

Apply once in Supabase SQL editor: `supabase/migrations/0001_project_display_order.sql` (done) and `supabase/migrations/0002_site_settings.sql` (done — footer social icons live).

### Session 5 — 2026-05-24 — Perf pass + About page + fully editable site

Scope: ship a real perf round, an About page, and turn every piece of copy on the public site into something editable from `/admin/settings`. Three migrations land in this session — all applied to production.

Perf
- `next.config.js`: `images.remotePatterns` whitelists `*.supabase.co/storage/v1/object/public/**`; `formats: ["image/avif","image/webp"]`. Vercel's image optimizer now rewrites every bucket URL.
- All raw `<img>` → `<Image fill>` with realistic `sizes` strings: hero portrait (priority, 320/60vw/420), project card thumbs (100vw/50vw/33vw), detail banners (priority, 100vw → 1240). Admin preview banners stay lazy.
- `<link rel="preconnect">` to the Supabase Storage origin in `<head>` so the TLS handshake starts before the hero image request.
- Verified: headshot served as 30 KB AVIF (was 99 KB JPEG) — roughly 70% smaller, no quality loss.

About page
- New `/about` route (server-rendered, ISR 60s). Hero with serif "Hi, I'm Deepti." + portrait, then four prose sections (intro, experience, education, certifications, skills) all driven by Tiptap-edited HTML in `site_settings`.
- "About" link added to public nav (desktop + mobile drawer) and to `app/sitemap.ts`.
- Placeholder content invites editing — real LinkedIn copy is pasted via `/admin/settings → About`.

Editable site
- `lib/settings.ts` now exports `SETTING_DEFAULTS` (full record of every key + its fallback). `getSettings()` always returns the full `Settings` object — missing rows fall back to defaults so pages never break mid-edit or before a migration runs.
- 20+ keys total: 3 social, 10 hero (eyebrow, bio, 3 pills, image URL, 2 CTA label/href pairs), 4 contact (email, location, availability, response time), 5 about (intro/experience/education/certifications/skills as HTML).
- `Hero.tsx` and `Contact.tsx` refactored as `async` server components reading from settings. The brand headline ("Energy Policy & Regulations Expert.") stays hardcoded — it's identity, not copy.
- `/admin/settings` revamped into a 5-tab editor (Site / Hero image / Contact / About / Social) backed by `components/admin/SettingsForm.tsx`. Tiptap is reused for the About sections; `ImageUpload` is reused for the hero image (uploads land in the `portfolio-media` bucket).
- One "Save all settings" button upserts every key in a single request.

Polish
- Hero grid was `align-items: end` (from the prototype) — pushed the text column to align with the bottom of the taller portrait column, leaving a big empty band above the eyebrow on desktop. Switched to `align-items: start` so both columns flow from the top.

Migrations applied (all in Supabase SQL editor, all `on conflict do nothing` so re-running is a no-op):
- `0001_project_display_order.sql` — projects.display_order column for drag-reorder
- `0002_site_settings.sql` — site_settings table + initial social seeds
- `0003_settings_hero_about.sql` — hero / contact / about default seeds

Live and verified: https://portfolio-website-xi-ivory.vercel.app/ and /about both 200 with content fed from `site_settings`.

### Session 6 — 2026-05-25 — 11 🔥 backlog items + admin loading UX

Scope: cleared every engineering 🔥 backlog item in one stretch. 9 logical commits, three migrations applied.

SEO + AI + a11y (A)
- `Person` JSON-LD now ships `sameAs` (LinkedIn + X + GitHub from settings) and `knowsAbout` (6 core expertise areas). Article schema's author reuses the enriched Person.
- `/llms.txt` route emits the llmstxt.org markdown manifest dynamically — every project + post auto-listed.
- Skip-to-content link in `<body>`, lands at `<main id="main">` on the home page.
- `<html lang="en">` → `"en-IN"`.
- Article + project detail metadata now emits `article:published_time`, `article:modified_time`, `article:author`, `article:section`, `article:tag` OG tags + `<meta name="author">` + canonical URL.

Per-slug OG (B)
- `lib/og.tsx` shared builder (Rose Clay flat bg, DS mark, § CATEGORY eyebrow, big serif title that auto-scales 88px → 76px → 64px for long titles).
- `app/analysis/[slug]/opengraph-image.tsx` + `app/projects/[slug]/opengraph-image.tsx`. Shared cards on LinkedIn/X/WhatsApp now show the actual title + category.

Reading time (C)
- `lib/utils.calcReadTime(html)` — strip tags, 220 wpm, "N min read".
- `ContentEditor.save()` fills `read_time` automatically when blank; "Auto" button next to the field recomputes from current content.

`/admin/messages` (D)
- New route lists every contacts row with name/email/subject/date and unread accent. Expand to read; expansion auto-marks read.
- All/Unread filter tabs. Per-row: reply by email (mailto), toggle read, delete (confirm gate).
- Migration `0004_contacts_read_flag.sql` adds `contacts.read` + RLS update/delete policies.

Index pages (E)
- `/projects` lists every published project in the asymmetric grid.
- `/analysis` lists every published post; groups by category when count > 6.
- Home Projects + Analysis sections show top 3/6 with "See all" CTA when more exists.
- `sitemap.xml` includes both index routes.

Admin loading UX (F)
- `nextjs-toploader` mounted in `app/layout.tsx` — every route change shows a 2px terracotta progress bar at the top. No more silent clicks.
- `ContentEditor` slug now auto-tracks the title field while typing. Editing the slug directly flips `slugAuto` off so manual edits aren't clobbered.

Editable hero + ticker + section heads (G)
- New settings: `hero_headline_html`, `ticker_words`, plus `section_{skills,services,projects,analysis,contact}_{eyebrow,title_html,lede}` (15 keys).
- Hero, Skills, Services, Projects, Analysis, Contact all read from settings.
- `/admin/settings` adds "Hero" and "Section heads" tabs.
- Migration `0005_settings_hero_sections.sql`.

Editable skills + services cards (H)
- 20 new keys: `skill_{1..6}_{title,desc}` + `service_{1..4}_{title,desc}`.
- Glyphs stay hardcoded by index (brand iconography).
- `/admin/settings` adds "Skills (6)" and "Services (4)" tabs.
- Migration `0006_settings_skills_services.sql`.

Security headers (I)
- `next.config.js` `headers()` block: CSP (with `'unsafe-inline'` for now — Next hydration + Tiptap + toploader all need it), `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` denying camera/mic/geo/FLoC, `X-Content-Type-Options: nosniff`. Tightening to nonce-based CSP is a future hardening step.

Migrations applied in production:
- `0004_contacts_read_flag.sql` ✅
- `0005_settings_hero_sections.sql` ✅
- `0006_settings_skills_services.sql` ✅

`/admin/settings` now has 7 tabs covering ~50 editable keys. Every visible word on the home page (except brand iconography) can be edited without touching code.

### Session 7 — 2026-05-25 — Top-5 📦 polish

Scope: knock out the highest-value items remaining in the 📦 tier. Three commits, no migrations.

Reliability + a11y (J)
- `app/error.tsx` — Next renders this when any uncaught error fires below the root layout. Branded Rose Clay page with "Try again" (`reset()`) + Home CTAs and an `error.digest` reference for log correlation.
- `--ink-3` colour token: `#806258` → `#6a4f44`. The old value was ~3.4:1 contrast against `--bg-2`, below WCAG AA's 4.5:1 floor for body text. The new value clears AA on all three light backgrounds. Eyebrows, meta labels, pills, and section nums all read noticeably darker.

Security + SEO (K)
- Honeypot on the contact form. Off-screen "Website (leave blank)" input (`aria-hidden`, `tabIndex={-1}`, autoComplete off). Real visitors never fill it; spam bots fill every field they see. `/api/contact` returns `{ok:true}` when `website` is non-empty — doesn't tell the bot we caught them, doesn't hit Supabase or Resend. Logs the IP + truncated value for monitoring.
- `lib/jsonLd.breadcrumbJsonLd()` builder. Both detail pages now emit a second `<script type="application/ld+json">` with `BreadcrumbList` (`Home > {Projects|Analysis} > {title}`). Google rich-results can render the trail under each search snippet instead of the raw URL.

Editor UX (L)
- ContentEditor tracks dirty state by diffing `form` against a `savedRef` snapshot. Three behaviours hang off that:
  - `Cmd+S` / `Ctrl+S` triggers `save()` from anywhere on the page (window listener, preventDefault swallows the browser's "save page" dialog). Works even while Tiptap has focus.
  - `beforeunload` fires the browser's native "leave with unsaved changes?" prompt when navigating away.
  - Mono pill next to Save reads `● Unsaved changes — ⌘S to save` while dirty, `Saved` after success (edit mode only), `Saving…` during the transition.

Backlog now at 53 items: 0 🔥 engineering items left, 2 🔥 content tasks (real About copy + a project cover image — both need the user, not code). The remaining 51 items are 📦 polish / hardening + 🌱 nice-to-haves.

### Session 8 — 2026-05-25 — 10-item backlog sweep

Scope: ten 📦 items in one pass — security hardening, SEO, a11y, perf, and a couple of editorial features. One commit (`9deeffa`), one migration.

Security
- `lib/sanitize.ts` — `isomorphic-dompurify` whitelist sanitizer. Allowed tags cover Tiptap output + figure / table; FORBID_ATTR strips inline event handlers and `style`. Called from `ContentEditor.save()` for both projects + posts, and from `SettingsForm.save()` for every `*_html` key. Belt-and-suspenders against an admin pasting markup with onclick / script.
- `/api/contact` `originAllowed()`: requires an Origin header, rejects when the host isn't `req.host` or `NEXT_PUBLIC_SITE_URL`'s host. Returns 403 with `{ok:false, error:"Bad request"}`. Bots that POST without an Origin header are dropped before rate limiter, Supabase, or Resend get touched.

Features
- `components/AnalysisFilter.tsx` — client tabs on `/analysis` with `All` + one chip per category (with per-category count). Replaces the old category-grouped layout from Session 6.
- `lib/db.ts:getRelatedPosts()` — scores siblings by (tagOverlap * 2 + categoryMatch). Top 3 render as a `related-posts` block on each `/analysis/[slug]`.
- `components/ShareButtons.tsx` — X / LinkedIn / Copy-link row under each article body. Copy uses `navigator.clipboard` with sonner toast confirmation.

SEO
- `app/feed.xml/route.ts` — valid RSS 2.0 with atom self-link, every published post, 10-min revalidate + 1-day SWR cache header. `<link rel="alternate" type="application/rss+xml">` added to `<head>` so feed readers auto-discover.
- FAQ on `/about` + `FAQPage` JSON-LD via `lib/jsonLd.faqJsonLd()`. 5 editable Q&A pairs (`faq_1_q..5_a`) seeded with sensible defaults that AI assistants will surface when asked "what does Deepti consult on / where is she based / etc."

Perf
- Removed `runtime = "edge"` from all three OG image routes (`/opengraph-image`, `/analysis/[slug]/opengraph-image`, `/projects/[slug]/opengraph-image`). Added `generateStaticParams` to the two per-slug ones — they now build as static assets on the CDN instead of an edge invocation per share. Build output confirms ● for every OG variant (10 cards total).

A11y
- `prefers-reduced-motion` media query in `globals.css` — neutralises `*` animations + transitions, pins ticker, locks `.reveal` to its final state.
- `Navbar` mobile drawer: focus trap (Tab/Shift+Tab cycles within the drawer), focus moves into the drawer on open and back to the burger on Escape, `aria-modal="true"` + `aria-label` set when open.

Admin
- New `FAQ` tab in `/admin/settings` (10 fields). New `faq_*` keys in `SETTING_DEFAULTS` so the page never breaks pre-migration.
- New `.filter-chips`, `.share-row`, `.share-btn`, `.related-posts`, `.faq-section`, `.faq-item` CSS in `globals.css`.

Verified: `npm run build` → 30 routes, 14 SSG (including 10 OG cards), middleware 82.4 kB. Live on `9deeffa`.

Migration applied in production:
- `0007_settings_faq.sql` ✅

### Session 9 — 2026-05-25 — 9 more backlog items (skipped newsletter)

Scope: deeper round of polish + a few new features. One commit (`8b23c05`), two migrations.

Reliability
- `@sentry/nextjs` wired with no-op-without-DSN init for client / server / edge runtimes (`sentry.{client,server,edge}.config.ts` + `instrumentation.ts` + a tiny `components/SentryInit.tsx` for client bootstrap from the root layout). When `NEXT_PUBLIC_SENTRY_DSN` and/or `SENTRY_DSN` are unset, every init is a no-op and the SDK never enters the first-load bundle (dynamic import in `SentryInit` is the gate). `app/error.tsx` now dynamic-imports `@sentry/nextjs` and `captureException`s the boundary's error so visible failures land in the dashboard. CSP `connect-src` extended to `*.sentry.io / *.ingest.sentry.io / *.ingest.us.sentry.io / *.ingest.de.sentry.io`.

Admin UX
- `ImageUpload` got a "Browse uploads" toggle that lazy-lists the `portfolio-media` bucket (newest 100, image MIME filter) and renders a clickable thumbnail grid. Stops bucket bloat from re-uploading the same hero / cover. CSS in `app/admin/admin.css` (`.image-library*`).
- `ContentEditor` autosaves the working form to `localStorage` 1s after every change while dirty. On mount, if a fresher draft is found, a `restore-banner` offers Restore / Discard. Successful server save clears the draft key. Keyed by `editor-draft:${kind}:${id|new}`.
- Drag-reorder extended to analysis: `OrderEditor` parameterised by `table` + a `meta` column (used for category since posts don't have year); new route `app/admin/analysis/order`; dashboard's Analysis card gets the same "Reorder" link as projects.
- `posts.display_order` column + index migration `0008_posts_display_order.sql` (mirror of `0001`). `lib/db.getPublishedPosts()` now orders by `display_order` first.

Editorial
- New `components/sections/Testimonials.tsx` slots between Services and Projects on home. 3 quote slots, all editable from a new "Testimonials" tab in `/admin/settings`. Section auto-hides when every slot is blank. CSS includes responsive count-1 / 2 / 3 grids. Migration `0009_settings_testimonials.sql` seeds the keys (all empty). Defaults in `SETTING_DEFAULTS` so the homepage never breaks pre-migration.
- `components/AuthorBio.tsx` — 120px circular portrait + name + bio paragraph + 3 links (About / Contact / LinkedIn from settings). Rendered under every article and project detail page, after the share row. Reinforces the existing Person JSON-LD for AI-citation purposes.

SEO / a11y
- `<time datetime="…">` wrapping every formatted date and project year across detail pages, card grids, `AnalysisFilter`, and the related-posts block. Tiny diff; every parser (Google, AI assistants, feed readers) now sees structured timestamps.
- `--ink-3` colour token: `#6a4f44` → `#5d4338` (second bump in two sessions). Cleared AA at 10px mono against both `--paper` and `--bg-2`. Contact form label alpha bumped 0.55 → 0.78, placeholder 0.32 → 0.55 to clear AA against the dark contact section background.

Perf / dev experience
- `@next/bundle-analyzer` wired behind `ANALYZE=true`. `npm run analyze` dumps the report to `.next/analyze/`. Wrapped via `withBundleAnalyzer(nextConfig)`; no-op otherwise.

Skipped (per user): newsletter signup. Will pick up later when there's something to email.

Verified: `npm run build` → all routes green, 14 SSG (including the 10 per-slug OG cards from Session 8), middleware 80.7 kB. Tested locally that Sentry is no-op without DSN.

Migrations to apply:
- `0008_posts_display_order.sql`
- `0009_settings_testimonials.sql`

Backlog: still 51-ish items, all 📦 / 🌱. Biggest remaining levers: bulk publish/delete in admin, site-wide search (FlexSearch), post revision history, soft-delete / trash, mobile-friendly admin, project/post revision history, Storybook, Vitest/Playwright smoke tests.

### Session 10 — 2026-05-31 — Domain migration to deepti-semwal.vercel.app

Scope: the Vercel project now serves from `https://deepti-semwal.vercel.app/` (was `portfolio-website-xi-ivory.vercel.app`). Pure config — one commit, no migrations.

- Updated the hardcoded `NEXT_PUBLIC_SITE_URL` fallback in all 5 code files that carry it: `app/robots.ts`, `app/layout.tsx`, `app/llms.txt/route.ts`, `app/sitemap.ts`, `lib/jsonLd.tsx`. These fall back to the new domain when the env var is unset, so canonical / sitemap / robots / RSS / OG / JSON-LD URLs never point at the dead origin.
- `npm run build` green; `grep` confirms zero `portfolio-website-xi-ivory` references remain in source.

Migrations applied this session (user ran in Supabase SQL editor):
- `0008_posts_display_order.sql` ✅ — analysis drag-reorder now functional
- `0009_settings_testimonials.sql` ✅ — testimonials section keys seeded

Operational follow-ups for the user (not code):
- Set `NEXT_PUBLIC_SITE_URL=https://deepti-semwal.vercel.app` in Vercel env (all scopes) + redeploy — the env var is the real source of truth; the code fallback is only a safety net. ✅ done by user
- Update Supabase Auth → URL Configuration (Site URL + redirect URLs) to the new domain so admin login/redirects keep working. ✅ done by user

### Session 11 — 2026-05-31 — SEO quick-wins cluster

Scope: four code-only SEO refinements building on the existing `lib/jsonLd.tsx` infra. No migrations.

- **Service schema** — `servicesJsonLd(settings)` in `lib/jsonLd.tsx` emits a schema.org `OfferCatalog`: one `Offer` per consulting track, each wrapping a `Service` (name + description from `service_{1..4}_*` settings, `provider` = the enriched Person, `areaServed` India). Filters out blank titles. Emitted on the home page (`app/page.tsx`) alongside the existing WebSite + Person JSON-LD. Keeps AI-assistant "what does Deepti offer" answers grounded in the live service copy.
- **TechArticle** — `ArticleInput.kind` union widened to `Article | BlogPosting | TechArticle | ScholarlyArticle`. `app/projects/[slug]/page.tsx` now emits `TechArticle` (more precise than generic `Article` for the technical write-ups); analysis stays `BlogPosting`.
- **"Last updated" indicator** — `isMeaningfullyUpdated(published, updated, minDays=7)` + `formatLongDate(iso)` added to `lib/utils.ts`. The 7-day floor means a draft's first-publish same-day `updated_at` touch never trips it. Both detail pages render a mono "Last updated {date}" line (with `<time datetime>`) under the standfirst when a real revision exists. New `.updated-note` CSS in `globals.css`.
- **Canonicals + hreflang** — explicit `alternates.canonical` + `languages` (`en-IN` + `x-default`) added to the home page, `/projects`, and `/analysis` metadata. Detail pages already carried canonicals (Session 6).

Verified: `npm run build` green, all 30 routes intact (14 SSG including the 10 OG cards), middleware 80.7 kB.

### Session 12 — 2026-12-18 — Theme exploration (kept Rose Clay) + push setup

Scope: design exploration and machine setup only. No site code changes, no migrations.

Theme exploration
- Built a private Claude design canvas, "Portfolio theme explorer" (https://claude.ai/artifact/DSSHciEs2J8nwZcfKaXdcz). It renders the full homepage at desktop (1280) and mobile (390) width in 6 themes: Grid Blueprint (navy + cyan, Space Grotesk / IBM Plex), Solar Noon (warm white + amber, Sora / Inter), Policy Brief (paper + forest green, Source Serif 4 / Source Sans 3), Merit Order (near-black + lime, Inter Tight / JetBrains Mono), Monsoon Teal (teal + coral, Manrope / DM Mono), and the current Rose Clay.
- **Decision: keep Rose Clay.** The design tokens above stay locked; the canvas is kept only as reference.

Push setup (this checkout only)
- The site is owned by Deepti's accounts: GitHub `deeptisemwal1235/portfolio-website` (public, `main`), Vercel project `portfolio-website` (Hobby plan, deploys on every push to `main`), Supabase project `brtymmjustqesyworyav`, and Resend.
- This repo's local `.git/config` (not committed) overrides the GitHub credential helper so that pushes from this folder authenticate as `deeptisemwal1235`, using `gh auth token --user deeptisemwal1235` from the GitHub CLI keyring. The machine's global git config and the GitHub CLI's active account still belong to the maintainer, so their other projects are unaffected. Never run `gh auth switch` to Deepti's account: that changes the active account for every project on the machine.
- Commits here are authored as `Deepti <deeptisemwal1235@gmail.com>` (repo-local `user.*`). Keep it that way: Vercel Hobby can block deploys of commits by non-owner authors.
- Verified: Deepti's token has push access; `git push --dry-run origin main` authenticates.

Proposed next (not started): CMS writing upgrades at zero cost — clean paste from Google Docs/Word, tables, image captions, callout/stat blocks, footnotes, a PDF attachment per post, post type (Research / Blog / Note), scheduled publish, client-side image compression, and a weekly GitHub Actions ping so the free Supabase project doesn't pause after 7 idle days. Optional for full no-switch ops: Deepti invites the maintainer to her Supabase org, and/or provides Supabase + Vercel access tokens stored only in `.env.local`.

### Session 13 — 2026-12-20 — Learning hub: Concepts, Skills, learning paths

Scope: the site's goals changed (decided with the user). It is now a **learning hub for India's energy sector with Deepti as the expert**: (1) Deepti publishes her views and research on energy policy and other tech policy (including AI), and (2) readers, especially people preparing for jobs in the field, learn topic by topic. A class/course is out of scope for now. MCQs (knowledge tests) come later. Writing workflow: Deepti drafts in **Google Docs** and pastes into the admin editor.

Data model (migration `0010_topics_learning_hub.sql`, tested idempotent on a local PGlite copy of the schema)
- `topics` table: `kind` = `concept` (broad topic) | `skill` (key term), `slug`, `name`, `short_name` (e.g. RTM), `summary`, `intro` (HTML), `parent_id` (skill → concept), `display_order`, `published`. Public read when published.
- `post_topics` join table (`post_id`, `topic_id`, `position`): an article can sit in several topics, with its own step number in each topic's learning path.
- `posts.format` (explainer | how-to-read | how-to-prepare | insight | research) and `posts.level` (beginner | intermediate | advanced). Labels in `lib/learning.ts`.
- Seeded 8 concepts (Tariff Orders, ARR, Energy Markets, Policies, Regulations, Renewable Energy, New Energies, AI & Tech Policy) and 4 skills (RTM → Energy Markets, ToD and ToU → Tariff Orders, CUF → Renewable Energy). The 6 existing posts are sorted into topics; DISCOM true-up is an Explainer and the other five are Insights.
- Home section settings: new `section_concepts_*` and `section_terms_*` keys. The old section eyebrows are renumbered and the hero's primary CTA becomes "Start learning ↗" → `/concepts`, **only where the value is still the shipped default**.

Public site
- New routes: `/concepts`, `/concepts/[slug]`, `/skills`, `/skills/[slug]` (SSG + ISR 60s, shared `components/learn/TopicPage.tsx`). Each topic page shows its intro, its skills (for a concept) and a numbered learning path (`components/learn/LearningPath.tsx`).
- Home order: Hero → Concepts → Skills → Latest articles → Expertise (the old capabilities section, id now `#expertise`) → Services → Testimonials → Projects → Contact. The Concepts and Skills sections hide themselves until topics exist.
- Nav: Concepts · Skills · Articles (`/analysis`) · Work (`#projects`) · About.
- Article page: format and level in the meta row, "Part of" topic chips with "step N of M", previous / next links within the main topic (the first concept by display order), and a back link to that topic.
- Sitemap includes `/concepts`, `/skills` and every topic page. Table styles added for article bodies.

Admin
- `/admin/topics`: concepts and skills tables (article count, shown/hidden, view, learning path, edit, delete). `/admin/topics/new` and `/admin/topics/[id]` use `components/admin/TopicEditor.tsx`. `/admin/topics/[id]/order` reorders a learning path (reuses `OrderEditor` with `topicId`).
- Article editor: Format and Level selects and a Topics picker (concept and skill checkboxes). New links go to the end of that topic's path. Format, level and topics are only sent once topics exist, so saving keeps working before the migration is applied.
- Settings: the "Section heads" tab has the new Concepts and Skills heads; the old Skills tab is renamed "Expertise (6)".
- Editor: clean paste from Google Docs, Word and Notion (`lib/cleanPaste.ts`: unwraps the Docs wrapper, keeps bold/italic, H1→H2 and H4–6→H3, unwraps Google redirect links, strips styles, drops external images with a toast asking for re-upload) and tables (`@tiptap/extension-table`, toolbar Table, ± Row, ± Col, Delete table). The sanitizer now allows `colgroup` / `col`.

Verified: `npx tsc --noEmit` clean; `npm run build` green; local `next start` returns 200 for `/`, `/concepts`, `/skills`, `/analysis`, an article, `/admin` and the sitemap. Before the migration, topic pages return 404 and the home Concepts and Skills sections are hidden, as designed.

Migration to apply (Supabase SQL editor, Deepti's project): `0010_topics_learning_hub.sql`. Apply it **before** deploying this code.

Next: MCQ knowledge tests per topic (question bank table, no login); optional glossary hover-cards for skill terms inside articles.

### Session 14 — 2026-12-20 — UI readability pass

Scope: layout and readability only (Rose Clay palette and fonts unchanged, no stored copy changed). Checked every public page at 1280×800, 1440×900, 1536×864, 1600×900, 1920×1080 and 390px mobile on a local production build. No migrations.

- **Hero fits above the fold.** The headline was a fixed `clamp(56px, 10vw, 132px)`, so on a ~900px-tall laptop "Expert." and the bio and CTAs fell below the fold. `components/sections/Hero.tsx` now puts the bio (`.hero-lede`) and CTAs under the headline, with the pills after them; the right column is only the portrait. In `app/globals.css` the headline size also depends on viewport height (`min(9.2vw, (100vh − 480px) / 3.7)`, capped at 124px), the top padding is height-based (`clamp(28px, 4.5vh, 72px)`, which also removes the empty band under the nav), and the portrait width is capped so its 4:5 height fits under the nav. Grid is now `1.55fr 1fr`, and the hero pills are slightly tighter so they fit on one row. Eyebrow → pills now fit on 1280×800 (86px headline), 1440×900 (113px) and 1536×864 (104px). On mobile the bio and CTAs now come before the portrait, and the eyebrow no longer wraps "2025" onto its own line.
- **Article body styles no longer leak.** `.detail-body p/h2/h3/ul/li` (17px paragraphs, 22px h3, drop cap on the first `p`) were matching the author bio and the "Related reading" cards too, which gave them drop caps and made the author name small. These rules are now scoped with `:where(.detail-body > article, .topic-intro > .container)`, and the drop cap applies only to `.detail-body > article > p:first-of-type`.
- **List bullets restored** in article bodies and About prose (Tailwind preflight had set `list-style: none`).
- **Index and topic pages:** the gap between the hero and the first section on `/concepts`, `/skills`, `/analysis`, `/projects` and topic pages was about 200px (hero bottom padding plus a full section padding). It is now 40–72px. The `.topic-path` padding override never applied because `section.s` outranked it; that is fixed too.
- **Card text** (concept, skill, expertise and article cards) went from 14px to 15px. The skill-card footer now wraps cleanly instead of breaking "Renewable / Energy" mid-phrase. The skill full name under the abbreviation (e.g. *Time of Day Tariff*) no longer inherits the h1's negative letter-spacing and is at least 22px.
- **Services on mobile:** the ↗ arrow stays on the title row instead of taking its own row, and the description uses the full width (num column 40px).

Left for the user: the About page still has placeholder copy ("Add your certifications…"), which comes from `site_settings`. Section titles such as "Start with a / concept." wrap onto two lines in the 1fr heading column, which is an editorial choice I left as it is.

- **About page from LinkedIn (content only, stored in Supabase):** `about_*` settings rewritten from Deepti's LinkedIn profile: intro, experience (GPRD research intern, KPCSD SDG reports, operations associate, Siemens and THDC internships), four projects, education (Master's at IIT Gandhinagar, Dec 2023 – Dec 2025; Bachelor's in Electrical Engineering) and all certifications. The rest of the site (Noida, "M.Tech" in the author bio, consultant framing) was left unchanged at the user's request.
- **Hero tidy-up:** eyebrow is now just "Deepti Semwal" and the "Available for consultation" pill is removed. Both are set in Supabase and in `SETTING_DEFAULTS`, because `getSettings()` falls back to the default when a stored value is empty. The italic "Expert." line used to sit ~6px left of the roman lines (Instrument Serif italic overhang), so `.hero h1 em` gets `padding-left: 0.055em`.
- **Short browser windows:** in a real Chrome window on a laptop (~1440×705 viewport) the height-based formula dropped the headline to its 56px floor, so it looked small next to the portrait. The formula is now `clamp(66px, min(9.2vw, (100vh − 420px) / 3.7), 124px)`: 77px at 1440×705, 81px at 1280×720, 103px at 1280×800, 124px at 1440×900, with the buttons and pills still above the fold in each.
- **Two-line headline:** the stored `hero_headline_html` forced a break after every word (`Energy<br>Policy &<br>Regulations<br>Expert.`), so the headline was a narrow stack with half the column empty. It is now `Energy Policy&nbsp;<em>&</em><br>Regulations <em>Expert.</em>` (in Supabase and `SETTING_DEFAULTS`). The left column (`.hero-copy`) is a size container, and the headline is `clamp(56px, min(15.2cqi, (100vh − 440px) / 1.84), 132px)`, so "Regulations Expert." spans the column (≈102px at 1440 wide). The grid is now `1.8fr 1fr` and the bio is up to 54ch. On phones it still wraps to four lines (Energy / Policy & / Regulations / Expert.); the `&nbsp;` keeps "&" from wrapping onto a line by itself. If the headline copy changes length, retune `15.2cqi`.

Verified: `npx tsc --noEmit` clean, `npm run build` green.

### Session 15 — 2026-12-20 — Blank home after logo click + cache fix

- **Blank home after clicking the logo:** `components/ui/NavScroll.tsx` lives in the root layout and only observed `.reveal` blocks on first mount. The logo is a Next `<Link>` (client-side navigation), so arriving at `/` from another page left all 37 reveal blocks at opacity 0. The effect now re-runs on `usePathname()` changes.
- **Pages were rendered on every request:** `getPublishedProjects`, `getProjectBySlug`, `getPublishedPosts` and `getPostBySlug` in `lib/db.ts` used the cookie-reading Supabase client, which made `/`, every article and every project page dynamic (`cache-control: no-store`, 1.5–2s to first byte). They only read published rows, so they now use the cookie-free `anonClient()`. `/` builds as static (○) and live pages return `x-vercel-cache: HIT`. Keep public fetchers on `anonClient()`; only admin code should touch `createSupabaseServerClient()`.
- **Speed pass (mobile Lighthouse, live):** home 80 → 98–100 (LCP 1.7s → 1.2–1.4s, TBT 610ms → 50–120ms, speed index 4.6s → 2.0–2.7s, CLS 0); articles and `/concepts` 99–100.
  - The hero no longer uses `.reveal`: it paints with the HTML instead of waiting for hydration and a 0.9s fade. Keep above-the-fold content off `.reveal`.
  - sonner loads on demand: public code calls `notify()` from `lib/toast.ts` (dynamic import), and `components/LazyToaster.tsx` mounts the public `<Toaster>` after hydration. Admin keeps its eager Toaster and direct `toast` imports. First-load JS: home 113 → 104 kB, articles 113 → 103 kB.
  - Tried and rejected: `preload: false` on JetBrains Mono (the font swap caused a 0.23 CLS on the hero now that it is visible immediately), and `content-visibility: auto` on sections (no measurable gain, and `/#contact` landed about 240px off).


### Session 16 — 2026-12-20 — GPRD micro-wind report published

- Deepti's GPRD internship report blog ("Micro wind in Gujarat: what two years of wind data say", from a Claude Doc) was converted to site HTML. It covers 5 findings, 3 tables, 2 recommendation lists, credits and sources. Its 7 charts and maps were taken from the Doc's .docx export and uploaded to `portfolio-media/posts/micro-wind-gujarat/fig-*.png`. It was first inserted as a Research / Intermediate article and linked to the Renewable Energy and CUF learning paths.
- The filler project `micro-wind-turbine-cost-benefit-2025` (prototype text about a Tamil Nadu site) was rewritten as a short summary of the same report, linking to the article.
- CSS: `.detail-body figure.figure img` styles article figures that carry a real image, not the striped placeholder frame.
- Both were superseded in Session 19: the report became a project, and the filler project and the article copy were deleted.

### Session 17 — 2026-12-21 — Learning-first homepage

Scope: the homepage now teaches first and showcases expertise; consulting and personal details moved to `/about`. No migrations. New copy was written to `site_settings` (so it stays editable) and mirrored in `SETTING_DEFAULTS`.

- **Hero:** portrait removed. Copy is "Understand India's energy sector." with a learner-focused bio, pills (Free to read · Beginner to advanced · Research-backed) and CTAs "Start learning" → `/concepts` and "Browse articles" → `/analysis`. The right column is a "where to begin" panel (`.hero-panel`): the newest published article as a feature card, plus the first three concepts as numbered links.
- **Home order:** Hero → Concepts → Skills → Latest articles → Research & projects → Expertise (with an "About Deepti" link). Services, Testimonials and Contact were removed from the home page.
- **`/about`** now ends with Services ("§ Work with me"), Testimonials (still hidden while empty) and Contact ("Say hello."), and emits the Service JSON-LD. FAQs were rewritten for learners (who it's for, where to start, who writes it, is it free, advisory work).
- **Navbar CTA:** "Let's Talk" → "Start learning" (`/concepts`). The footer tagline, the site meta description, and the expertise card descriptions were reworded to be about knowledge rather than client work. All `/#contact` links now point to `/about#contact`.
- Left as is: the article author box (still mentions Noida, M.Tech and client work) and the About page body copy.

### Session 18 — 2026-12-21 — Admin forgot-password flow

- `/admin` login has a "Forgot password?" link, and "Invalid login credentials" now points to it.
- `/admin/forgot` (`ForgotPasswordForm`) calls `resetPasswordForEmail` with `redirectTo` set to `/admin/auth/callback?next=/admin/reset-password`. It shows the same message whether or not the email has an account.
- `/admin/auth/callback` (route handler) accepts either `?code=` (PKCE, the default email template) or `?token_hash=&type=`, sets the session, and forwards only to `/admin…` paths. A bad or expired link goes to `/admin/forgot?error=link`.
- `/admin/reset-password` (`ResetPasswordForm`) needs a session. It takes a new password plus confirmation (minimum 10 characters) and calls `updateUser`. The admin nav has a "Password" link to the same page for routine changes.
- Middleware lets `/admin/forgot` and `/admin/auth/*` through while signed out. It also matches `/`, but only to forward `/?code=…` to the callback, for when the callback isn't in Supabase's redirect allow-list and Supabase falls back to the Site URL. Every other home visit returns early, so the page stays cached.
- PKCE caveat: open the email link in the same browser that requested it. Supabase's built-in email sender is rate-limited to a few emails per hour.

### Session 19 — 2026-12-21 — Articles list, covers, research grid, micro-wind move

- **Article list redesign:** `/analysis` and the home "Latest articles" section now use `components/ArticleList.tsx`: the newest article as one featured card (title, 3-line excerpt, meta, and a tinted panel with the category in italic serif, or the cover image when one is set), then a list with one row per article (date · title · category / format / read time · arrow) and no excerpts. A filtered view drops the featured card. Filter chips are borderless until hovered, show counts only above 1, and become one swipeable row on phones. Home shows 5 articles (featured + 4) and "See all" appears when there are more. The old `.analysis-grid` / `.article` card styles are still used by the "Related reading" block on article pages.
- **Article cover images (content, in Supabase):** all 7 posts now have a `cover_image_url`, replacing the "[ article cover · 21:9 ]" placeholder. They are free Unsplash photos (the Unsplash License allows free use with no attribution), cropped to 1600×686 WebP and recompressed to 33–232 KB, stored at `portfolio-media/covers/<slug>.webp` with a one-year cache header. `next/image` serves them as resized AVIF/WebP. To change one, upload a new cover in the admin editor.
- **Research section grid:** `.project-grid` is now three equal columns (two on tablet, one on phone) with 3:2 thumbnails. It used to be a 7/5/12 masonry where the third card spanned the full width. On 1440×900 the heading and all three cards fit on one screen. The `/projects` index uses the same grid.
- **No more placeholder labels:** removed "[ project cover ]" from the project cards (home and `/projects`), and "[ banner image · 21:9 ]" / "[ article cover · 21:9 ]" from the detail pages and admin previews. A project with no cover photo now shows its schematic drawing (`PROJECT_THUMB_SVG`) large and centred in the detail banner, on the same gradient as its card. An article with no cover shows just the gradient.
- **GPRD micro-wind research is now a project:** the article "Micro wind in Gujarat: what two years of wind data say" was the real GPRD internship research. It is now the project `/projects/micro-wind-gujarat-two-years-wind-data`: the same text and figures, category "Project · Wind", year 2026, `display_order` 3, and no cover photo, so the wind drawing (mapped to this slug in `lib/svgMap.ts`) is its card and banner. The filler project `micro-wind-turbine-cost-benefit-2025` and the old article copy were unpublished and then, at the user's request, **permanently deleted** (along with the article's `post_topics` rows). `next.config.js` `redirects()` sends both old URLs to the new project with a permanent redirect. The article had been part of two learning paths, which now skip it.
- **Fix: home page and sitemap never refreshed.** After the Session 15 caching change, `/` and `/sitemap.xml` built as fully static pages with no `revalidate`, so Supabase edits only showed up after a redeploy. `app/page.tsx` now has `revalidate = 60` and `app/sitemap.ts` has `revalidate = 3600`. Every public page that reads Supabase needs a `revalidate` export.


### Session 20 — 2026-12-21 — Static site copy, refresh-on-save, in-app navigation

Scope: make the site fast to browse page to page. The CMS now covers content only (articles, projects, Concepts/Skills topics, messages). No migrations.

- **Static site copy:** every former `site_settings` value (86 keys: hero, ticker, section heads, expertise cards, services, testimonials, contact, About sections, FAQ, social links) was snapshotted from the live table into `lib/content/site.ts` (`SITE`). `lib/settings.ts` now just returns it: `getSettings()` is synchronous and kept so existing calls still work. Public pages never query `site_settings`; the table is left in Supabase unused. `/admin/settings` and `SettingsForm` were deleted, along with the admin nav link. **To change homepage, About or footer text, edit `lib/content/site.ts` and redeploy.**
- **Refresh-on-save:** public pages use `revalidate = 86400` (a daily safety net; it was 60s). `/about` has no data fetching and is fully static. `POST /api/revalidate` (admin session required, else 401) calls `revalidatePath("/", "layout")` plus the sitemap, feed and llms.txt. The admin calls it through `lib/refreshSite.ts` after saving in `ContentEditor` or `TopicEditor`, saving an order in `OrderEditor`, and deleting in `DeleteRowButton`. The toast reads "Saved — live site updated".
- **In-app navigation:** nav links, the nav CTA, the hero CTAs, the "Back to projects" links and the About "See research & projects" button are now `next/link` (prefetched, no full page reload). It used to be plain `<a>`, which reloaded everything on each click. `NavScroll` adds `html.no-reveal` before paint on the first route change, so `.reveal` fade-ins only run on the landing page.
- **Gotcha:** a local `.next/cache` (Next's fetch data cache) can serve stale Supabase rows to `generateStaticParams`. Run `rm -rf .next` before a local build if slugs look out of date. On Vercel, `revalidatePath` purges it.
- Verified locally: home, About, `/analysis`, `/concepts`, `/projects`, `/skills` are ○ static, detail pages are ● pre-built, and nav clicks swap pages in ~0.2s on the same document with no hidden `.reveal` blocks.

### Session 21 — 2026-12-21 — UX audit + Phase 1 tidy-up

- UX audit and 6-phase upgrade plan in `docs/ux-upgrade-plan.md`. Decisions: site text stays in code (no admin Settings page), every key term gets a definition page, and contact gets its own `/contact` page plus a contact section at the end of home.
- Phase 1 shipped:
  - **Dates in India time:** every date formatter passes `timeZone: "Asia/Kolkata"`. Articles were stored as midnight IST (18:30 UTC the day before), so the article page said "Jan 2026" while the list said "Feb 2026".
  - **Related reading:** now uses `ArticleList` rows (no excerpts) instead of the old card grid.
  - **Names:** "Skills" → "Key terms" in the nav, pages, home section and admin (URLs stay `/skills`). "Work" → "Research" in the nav. Admin "Analysis" → "Articles", and so is the RSS feed title.
  - **Label sizes:** mono labels at least 11px with tighter tracking (eyebrow 11.5px / 0.16em).
  - **Admin a11y:** editor labels are linked to their inputs.
- Phase 2 shipped (structure and home page):
  - **Menu:** Concepts · Key terms · Articles · Research (now `/projects`) · About, with a **Contact →** button (was "Start learning").
  - **`/contact`:** new page; the dark Contact section is the whole page (`Contact` takes `as="h1"`). Every old `/about#contact` link now points here, and it's in the sitemap.
  - **Home order:** Hero → Concepts → Key terms → Latest articles → Research → **About strip** (`components/sections/AboutStrip.tsx`, copy in `ABOUT_STRIP`) → **Contact**. The hero panel's "Or start with a concept" list is now three beginner paths (`START_HERE` in `lib/content/site.ts`) instead of a separate Start here section.
  - **Expertise** cards moved from home to About, replacing the "Core expertise" bullet list. The Contact section was removed from About, and its CTA links to `/contact`.
  - **Concept cards on phones (home only):** two per row, title and count only (`ConceptGrid compact`). The section went from about 3 screens to 1.
  - **Footer:** brand and tagline, Learn and Site link columns, email and social links, RSS, and back to top.
- Phase 3 shipped (learning experience). No migration: the structured content lives in the existing `topics.intro` HTML, and the page layouts give it structure.
  - **Key-term pages** (`TopicPage` → `TermBody`): a definition card with four H2 sections (What it is · Why it matters · Worked example · Where you’ll see it). Beside it are a "Part of the concept" card and related terms. `DefinedTerm` JSON-LD. The "Coming soon" block is gone: the articles list only shows when the term has articles. Key-term cards say "Definition" instead of "Coming soon".
  - **Concept pages** (`ConceptOverview`): "What you’ll learn" (three ticked bullets) and "Who it’s for", from the intro, beside a sticky box with steps, minutes, level range and a start button.
  - **Reading progress** (`components/learn/ReadingProgress.tsx`): stored in `localStorage` under `ds-read-articles`, with no login. `MarkRead` on each article page. `PathStart` shows "Start with step 1", "Continue: step N" or "Path complete", plus an "X of Y read" bar, and ticks read steps. The article path nav says "Continue: step N of M →" and ends with "Path complete ✓ · Back to {topic}".
  - **Content written to Supabase:** intros for all 8 concepts and definitions for RTM, ToD, ToU and CUF (backup of the previous null values: scratchpad `topics_intro_backup.json`). Deepti should review the facts. Edit in admin → Topics. The editor field is now "Definition" / "Overview", with an "Insert template" button and a hint.
  - **Level filter** on `/analysis`, shown only once articles span more than one level (all are Intermediate today).
- Phase 4 shipped (reading experience):
  - **Table of contents:** `lib/toc.ts` `withHeadingIds()` gives every H2 in the stored HTML an id and returns the list. `components/ArticleToc.tsx` renders a 3px accent reading-progress bar at the top of the page. For articles and projects with 3 or more H2s it also renders a sticky "In this article" list in the left margin (≥1280px, highlights the current section, fades out after the body) and a collapsible box above the body on smaller screens. `scroll-padding-top: 96px` keeps headings clear of the nav.
  - **Header:** format and level (projects: "Research" plus tags) as pills above the title, and a plain byline under the standfirst: "By Deepti Semwal · Feb 2026 · 7 min read". The uppercase meta line is gone.
  - **End of page:** path nav → share → author → related. The repeated "Published … / All of …" footer line was removed. The project back link is now "← All research" → `/projects`.
  - **Editor-made blocks** (blockquote, plain images, hr, links) are styled to match the hand-built callouts and figures.
- Phase 5 shipped (About and contact):
  - **About content is structured** in `lib/content/about.ts` (`EXPERIENCE`, `EDUCATION`, `CERTIFICATIONS`, `OTHER_PROJECTS`), taken from the former `about_*_html` copy. The page renders it as a dated timeline, two education cards, a three-up certificate grid, and "Research & projects" with the real project cards (`components/ProjectGrid.tsx`, shared with home) plus the two projects that have no page. `/about` now reads projects, so it has `revalidate = 86400`. The `about_experience/education/certifications/skills_html` keys in `site.ts` are no longer rendered.
  - About sections are all left-aligned. The CTA buttons are "Send a note" → `/contact` and "Start learning" → `/concepts`.
  - **Contact:** a "What happens next" list (inbox → reply within 48 hours → a call to scope advisory work). After a successful send, the form is replaced by a lasting confirmation ("Thanks, {first name}…") with "Send another message", instead of only a toast.
- Phase 6 shipped (admin panel):
  - **Editor keeps hand-built blocks:** existing articles have callouts, stat rows and figures with captions, which Tiptap used to drop when an article was opened and saved. `components/admin/editorBlocks.ts` adds Tiptap nodes for them (`Callout`, `StatRow`/`Stat`/`StatNum`/`StatLbl`, `Figure`/`Figcaption`). A check of all 9 published items found every callout, stat, figure, caption, image, table and H2 unchanged after a load-and-save.
  - **Toolbar:** grouped buttons with tooltips. New: Callout, Stats (a row of three key figures), and Figure: upload, then prompts for alt text and a caption. When an image is selected there is also an "Alt text" button. The toolbar stays in view while scrolling. The editor shows these blocks the way the site does.
  - **Two-column editor** (`ContentEditor`): writing on the left (large serif title, address, standfirst, content); a sticky sidebar on the right with status, "Show on the live site", Save / Publish, View live / Preview, cover, Learning (format, level, topics), and Details (category, tags, date or year, read time). On narrower screens the sidebar moves below the content.
  - **Address changes:** if the slug of a published item changes, a warning shows, and saving records the old → new address in `portfolio-media/redirects/slugs.json` (`lib/slugRedirects.ts`; no migration needed). Article and project pages check it before a 404 and send a permanent redirect (`lib/slugRedirectsServer.ts`, cached for 60s). Tested locally: 308 to the new address.
  - **Dashboard:** tiles for articles live, drafts, research live and unread messages. The Articles and Research lists (`components/admin/ContentTable.tsx`) have search, status and format filters, and rows show status, format, level, category, date and topics. A ⋯ menu offers Unpublish / Publish now and "Delete permanently…", which has a clear warning. Publishing a post this way fills in a missing publish date.
  - **Admin menu:** Dashboard · Articles · Research · Topics · Messages (unread count) · View site, with the current page highlighted. Change password and Sign out are under Account.
  - **Phones:** the menu wraps, lists stack, the editor fits the screen width.

### Session 22 — 2026-12-21 — Footnotes in the editor

- **Storage:** each footnote sits inline where it's referenced, as `<sup class="fn" data-note="…">`, holding its own text. No numbering is stored, so moving or deleting text never breaks the order. `data-note` is allowed by the sanitizer (`lib/sanitize.ts`).
- **Editor** (`Footnote` node in `components/admin/editorBlocks.ts`): the toolbar's **Footnote** button asks for the note and adds it at the cursor. With a footnote selected, the button becomes **Edit note**, and double-clicking a number also edits it (leaving the text empty removes it). Markers are numbered by a CSS counter, and a "Notes" list under the editor shows every note in order.
- **Pasting from Google Docs or Word:** `[1]`-style references and the footnote list at the bottom are turned into editor footnotes, and the pasted list and its divider are removed (`convertFootnotes` in `lib/cleanPaste.ts`). References and their back-links are told apart by direction: a reference points forward to its note. A reference pasted without its note keeps its number as plain text, and a toast asks for the note to be added.
- **Public pages** (`lib/footnotes.ts` `withFootnotes`, run before `withHeadingIds` on article, project and admin preview pages): footnotes become numbered superscript links (hover shows the note) and a "Notes" list at the end, with ↩ links back and URLs as links. "Notes" also appears in the table of contents. Styles: `.fn-ref` and `.footnotes` in `globals.css`.
- Verified locally: sanitizer keeps `data-note` and strips event handlers. Sample Docs and Word pastes convert with no stray divider. Inserting from the toolbar renumbers. The article page renders numbers, the Notes list and links. `tsc` and build pass.

### Session 23 — 2026-12-21 — Speed: Mumbai region, admin, targeted refresh

Diagnosis (measured from India): cached pages served from Vercel's Mumbai edge in 0.2–0.3s, but server code ran in Washington DC (`iad1`, Vercel's default) while Supabase is in Mumbai (`ap-south-1`). Any uncached page, and every admin click, crossed the world: about 0.25s India↔US, plus 0.2–0.25s per database query US↔Mumbai, plus cold starts. A one-query uncached render took 1–2.6s. Every admin save also purged the whole site's cache.

- **`vercel.json` → `"regions": ["bom1"]`:** server functions now run in Mumbai, next to the database and the readers. Keep this in sync if Supabase ever moves.
- **Admin:** pages moved into the route group `app/admin/(cms)/` (URLs unchanged). Its `layout.tsx` renders `AdminNav` once, so the menu stays put, and `loading.tsx` shows a skeleton on every click. `experimental.staleTimes` (dynamic 30s, static 300s) keeps visited pages in the browser, so switching back is instant; saves call `router.refresh()`, which clears it.
- **Targeted refresh:** `refreshSite({ type: "post" | "project" | "topic", slugs })`. `/api/revalidate` marks stale only the pages that change can appear on, and returns the main ones; the admin's browser then requests those once, so they rebuild before a visitor arrives.
- **One round trip per page:** `getArticlePageData()` and `getTopicPageData()` in `lib/db.ts` fetch posts, topics and post–topic links in parallel and work out paths and related reading in memory (was 3 dependent queries in a row). The old helpers `getRelatedPosts`, `getPostTopics` and `getTopicPath` are now unused.
- **Uploads:** `lib/storage.ts` shrinks JPEG/PNG/WebP/AVIF over 300 KB to at most 2000px and WebP (quality 0.82) in the browser before upload.

- **Images served directly** (follow-up commit): `images.unoptimized = true`. After the region move, live uncached renders dropped from 0.7–2.3s to 0.15–0.2s, but Vercel's image resizer still took ~1.2s on the first request for each image size. Covers and figures now load straight from Supabase Storage's CDN (WebP, cached for a year, ~0.15s). The portrait ships in `public/` as `deepti-720.webp` (About) and `deepti-400.webp` (author box, About strip), resized from the original in Storage. New uploads rely on the browser compression above, so keep it.

Verified locally: build green; article and topic pages render the same visible text as live; `/api/revalidate` without a session returns 401. Admin pages, the loading skeleton and upload compression could not be tried without Deepti's login.

### Current state — 2026-12-21

- Live: https://deepti-semwal.vercel.app. Server functions run in Mumbai (`bom1`), next to Supabase (`ap-south-1`).
- **Where to edit what:** articles, research projects, Concepts/Key terms and messages live in the admin (Supabase). Homepage, About, footer, FAQ and services text lives in code (`lib/content/site.ts`, `lib/content/about.ts`): edit and push. Admin saves refresh the live pages through `/api/revalidate`.
- **Not yet verified on the live site:** refresh-on-save after a real admin save, the forgot-password email, and a real Google Docs paste with footnotes. All wait on Deepti resetting her password and signing in.
- **Deepti to review:** the concept overviews and key-term definitions written in Session 21 (edit in admin → Topics).
- **Next ideas:** MCQ knowledge tests per topic; glossary hover-cards for key terms inside articles.

