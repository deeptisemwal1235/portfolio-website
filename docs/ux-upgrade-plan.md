# UI / UX audit and upgrade plan

*Deepti Semwal — energy policy learning hub · audited 21 Dec 2026*

**What I reviewed**
- Every public page on the live site, at 1440×900 (desktop) and 390×844 (phone): home, Concepts, a concept page, Skills, a skill page, Articles, an article, Projects, a project, About and the mobile menu.
- The admin panel, by reading its code. I couldn't open it in a browser, because signing in needs your password.

**Already in place, so not re-raised here:** the speed work, the new article list, cover photos, the three-up research grid, and Session 20's in-app navigation.

How to use this: tick, strike or edit items, answer the three questions in section 3, and we'll build it phase by phase.

---

## 1. What already works well

- **Distinct brand.** The Rose Clay palette with editorial serif headings feels like a policy journal, not a template.
- **Readable articles.** Lines are about 720px wide with 17px text and 1.65 line height. The drop cap, pull quote, author box and share row all hold up.
- **Speed.** Mobile Lighthouse scores 98–100, and moving between pages is instant.
- **Good learning-hub foundation.** Concepts, skills, numbered learning paths and the format/level labels on articles are the right building blocks.

---

## 2. Findings

Each finding has a severity:
- **High:** a reader gets confused or misled, or a page looks broken or unfinished.
- **Medium:** friction or inconsistency.
- **Low:** polish.

### A. Bugs and trust issues

| # | Finding | Severity |
|---|---|---|
| A1 | **Article dates disagree by a month.** Dates are saved as midnight India time (e.g. 1 Feb, stored as 31 Jan 18:30 UTC). The article page works the date out on the server in UTC and shows **"Jan 2026"**. The Articles list works it out in the reader's browser and shows **"Feb 2026"** for the same article. Affected code: `lib/db.ts:168`, `components/ArticleList.tsx:20`. | High |
| A2 | **Many places say "Coming soon".** All 4 skill cards on home say "Coming soon", 2 of 8 concepts do too, and every skill page (e.g. `/skills/rtm`) is a heading over an empty "Coming soon" block. A learning hub where half the doors are locked feels unfinished. | High |
| A3 | **The "Related reading" cards under each article still use the old text-heavy card style** (three excerpts side by side), so they clash with the new Articles list. | Medium |
| A4 | **Wording mismatch:** "MTech" in the article author box versus "Master's" on About. | Low |

### B. Navigation and site structure

| # | Finding | Severity |
|---|---|---|
| B1 | **No visible way to contact Deepti.** "Contact" isn't in the menu and the home page has no contact section. The only form is at the very bottom of a ~5,900px About page. For a consultant, this is the most important action on the site. | High |
| B2 | **"Skills" vs "Expertise" vs "Concepts" is confusing.** "Skills" are really key terms (RTM, ToD, CUF). "Areas of expertise" (6 cards) repeats most of the "Concepts" topics (8 cards) on the same page. A new visitor can't tell what each section is for. | High |
| B3 | **The same things have different names.** Articles are called "Articles" in the menu, "Analysis" in admin and the URL (`/analysis`), and "Latest articles" on home. Projects are called "Work" in the menu and "Research & projects" on the section heading. | Medium |
| B4 | **"Start learning" leads to the same Concepts page as the "Concepts" menu link.** Two of the seven menu items go to the same place, and there's no real "start here" path for a beginner. | Medium |
| B5 | **The footer is almost empty:** copyright, two social icons and a tagline. It has no page links, no email address, no RSS link and no "back to top". | Medium |

### C. Home page

| # | Finding | Severity |
|---|---|---|
| C1 | **Too long, especially on phones.** About 12 screens of scrolling on a phone. The 8 concept cards stack one per row and take about 3 screens by themselves. | High |
| C2 | **The section order doesn't tell a story.** Concepts → Skills (all coming soon) → Articles → Research → Expertise → footer. The repeated "Expertise" block sits last, and the page ends with no next step for the reader (no contact prompt or invitation to keep reading). | Medium |
| C3 | **The concept cards show article counts ("1 ARTICLE") but no hint of what's inside.** Showing the first article title or a level would make people click more. | Low |

### D. Learning pages (concepts and skills)

| # | Finding | Severity |
|---|---|---|
| D1 | **Concept pages are thin:** a title, one line of summary, skill chips, then the list. No intro on what you'll learn, who it's for, or where to begin. | High |
| D2 | **No sense of progress.** A learning path doesn't remember what you've read and doesn't show "next up" once you finish an article. The previous/next links exist but sit low on the page. | Medium |
| D3 | **Skill pages are empty** (see A2). A key-term page should at least show a definition card (what it is, why it matters, a worked example) even before there are articles about it. | High |
| D4 | **No way to filter by level.** Every article has a Beginner/Intermediate/Advanced level, but you can't browse or filter by it. | Low |

### E. Reading experience (articles and projects)

| # | Finding | Severity |
|---|---|---|
| E1 | **No table of contents or reading-progress bar** on long pieces (the micro-wind project is 9 minutes, with 7 figures and several H2 sections). | Medium |
| E2 | **The line of details above each article title is cramped:** 5 items in 10px spaced-out capitals ("EXPLAINER · INTERMEDIATE · JAN 2026 · 7 MIN READ · BY DEEPTI SEMWAL"). Format and level would read better as small coloured tags. | Medium |
| E3 | **Repeated navigation:** "Back to Tariff Orders" sits at the top, while "All of Tariff Orders", "Published …", and "Part of … step 1 of 1" all appear lower on the page. | Low |
| E4 | **Too much tiny text site-wide.** 36 bits of text on the phone home page are under 11px (mono labels with wide letter-spacing). They pass contrast checks but are hard to read, especially for older policy readers. | Medium |

### F. About and contact

| # | Finding | Severity |
|---|---|---|
| F1 | **About is a wall of bullet points** (~5,900px): experience, projects, education, 6 certifications, expertise, FAQ, services and contact, all as running text. | High |
| F2 | **The Projects list on About is plain text** and doesn't link to the real project pages. | Medium |
| F3 | **The contact form works but is buried** (see B1). There's also no sign of what happens after you send a message, beyond a toast. | Medium |

### G. Admin panel

| # | Finding | Severity |
|---|---|---|
| G1 | **Site text is now editable only in code.** Session 20 deliberately removed the admin Settings page for speed: the home, About and footer text now live in `lib/content/site.ts`. Deepti can no longer fix a typo in her bio herself. *Needs your decision (Q1).* | High |
| G2 | **The editor is one long form.** Title, slug, excerpt, category, tags, date, read time, format, level, topics and cover all come before the content box. On a long article, the Publish checkbox and Save button are a long scroll down. (⌘S and the "unsaved changes" label help, but there's no Save/Publish button that stays in view.) | High |
| G3 | **Missing editor tools for the styles the site already supports:** callout boxes, stat rows and figures with captions. Inserted images also never ask for alt text or a caption. | Medium |
| G4 | **The dashboard is two plain tables.** There's no search, filter or count of drafts and published items, and no unread-messages badge. Format, level and topic aren't shown. "Delete" sits right next to "Edit" and is permanent. | Medium |
| G5 | **Changing a slug silently breaks old links** (no automatic redirect, and no warning). | Medium |
| G6 | **Admin naming and navigation:** "Analysis" (admin) vs "Articles" (site). "Password" is a main menu item. There's no "New" button in the top bar. | Low |
| G7 | **Admin on phones is barely handled:** one breakpoint at 760px, and the tables overflow. | Low |
| G8 | **Accessibility:** most editor `<label>`s aren't linked to their inputs (no `htmlFor`), so clicking a label doesn't focus its field and screen readers lose context. | Low |

---

## 3. Decisions (answered 21 Dec 2026)

1. **Q1 — Site text editing:** **stays in code.** Deepti will not edit site text herself, so there's no Site text page in admin. G1 is closed as "won't do".
2. **Q2 — Key terms:** **every key term gets a definition page** (what it is, why it matters, a worked example, related terms, where to read more), whether or not it has articles yet.
3. **Q3 — Contact:** **a separate `/contact` page in the menu, plus a contact section at the end of the home page.**

---

## 4. Upgrade plan

Rough effort is given in sessions; one session is about one focused working block. Each phase ships on its own and is checked on the live site before the next starts.

### Phase 1 — Fix and tidy (½ session) · fixes A1, A3, A4, B3, E4, G8
- Show all dates in India time everywhere, so the list and the article agree.
- "Related reading" uses the new article rows (title · category · read time), max 3.
- Use the same names everywhere: **Articles** (admin included), **Research** (menu and section), **Key terms** (instead of "Skills"; URLs stay the same).
- Make labels at least 11px with tighter letter-spacing, and body-adjacent meta text at least 12px.
- Link admin labels to their inputs; make author box wording match About.

### Phase 2 — Structure and home page (1 session) · fixes B1, B2, B4, B5, C1–C3, A2 (home part)
- **Menu:** Concepts · Key terms · Articles · Research · About · **Contact** (button), replacing "Start learning".
- **New home order:**
  1. Hero
  2. **Start here:** three short beginner paths (e.g. "How electricity is priced", "How power is traded", "The energy transition") pointing at existing concept paths
  3. Concepts
  4. Latest articles
  5. Research
  6. A short about strip (photo, two lines, "More about Deepti")
  7. A **contact strip** (one line plus email and button)
- **Concept cards:** become compact (two columns on phone, title plus first article title), cutting about 2 screens on phones.
- **Remove "Areas of expertise" from home** and fold it into About, so it no longer repeats Concepts.
- **Key terms on home:** every term links to its definition page, so no more "Coming soon".
- **Real footer:** page links, email, LinkedIn/X, RSS, "Back to top".

### Phase 3 — Learning experience (1–1½ sessions) · fixes A2, D1–D4
- **Concept page header:**
  - What you'll learn (3 bullets)
  - Who it's for
  - Level range
  - Number of articles and minutes of reading
  - A clear "Start with step 1 →" button
- **Learning-path progress:** remembered in the reader's browser (no login). Read steps get a tick, and "Continue: step 2 →" appears on the concept page and at the end of each article in the path.
- **Key-term pages (decided):** definition, why it matters, a worked example, related terms, and "Read more in [concept]". Admin gets these fields in the topic editor.
- **Level filter** on Articles and on concept paths (Beginner / Intermediate / Advanced).

### Phase 4 — Reading experience (1 session) · fixes E1–E3
- **Table of contents** on articles and projects with 3 or more sections: sticky on desktop, collapsible on phone. Plus a thin reading-progress bar.
- **Details line under the title becomes:** coloured format and level tags, then "Jan 2026 · 7 min read".
- **One navigation block at the end:** "Next in this path" card, then share, then the author box, then related reading. Remove the repeated links.
- **Style figures, callouts and stat rows consistently,** so they look right when Deepti adds them in the editor (Phase 6).

### Phase 5 — About and contact (1 session) · fixes F1–F3
- **About becomes scannable:**
  - Intro and photo
  - **Experience timeline** (role, organisation, dates, one line each)
  - Education cards
  - **Certifications as a compact grid** (issuer, title, year)
  - Areas of expertise (moved from home)
  - FAQ as a collapsible list
- **Projects** listed on About link to their pages, using the same three-up cards as home.
- **Contact page (decided), `/contact`:**
  - The form, email, location and response time
  - A "what happens next" note
  - After sending, a confirmation that stays on the page (not just a toast)

### Phase 6 — Admin panel (1½–2 sessions) · fixes G2–G7 · ✅ shipped
- **Dashboard:**
  - Count tiles (published, drafts, unread messages)
  - Search box
  - Filter by status, category or format
  - Format, level and topics shown in the rows
  - "Delete" moved into a ⋯ menu with "Unpublish" offered first
- **Editor layout, two columns:**
  - **Left:** title, excerpt and the content editor, so the writing comes first.
  - **Right, a sidebar that stays in view:**
    - Status and Publish / Save buttons
    - Cover image
    - Category, tags, format, level, topics, date, read time
    - Preview link
  - Slug sits under the title, with a warning plus automatic redirect if it changes on a published item.
- **Editor tools:**
  - New blocks: callout, stat row, figure with caption, footnote.
  - Images ask for alt text and an optional caption.
  - Toolbar uses icons with tooltips.
- **Navigation:**
  - Admin menu: Dashboard · Articles · Research · Topics · Messages (with unread count) · View site.
  - Password moves to an account menu.
- **Phone layout:** tables become cards, and the editor sidebar drops below the content.

### Later (not in this plan)
- MCQ knowledge checks per concept
- Glossary hover cards inside articles
- Site search
- Newsletter

---

## 5. Suggested order

Phase 1 first: it's quick and fixes visible bugs. Then **2 → 3 → 4 → 5 → 6**. If admin pain matters more to Deepti right now, Phase 6 can move up to second; it doesn't depend on the public phases.

After each phase, I'll:
- Run the build and the type check.
- Check desktop and phone layouts on the live site.
- Run Lighthouse on mobile (target: score of 95 or more).
- Add a note to the session log in `CLAUDE.md`.
