-- Learning hub: Concepts + Skills (topics), article ↔ topic links with a
-- learning-path position, and article format / level.
-- Run once in the Supabase SQL editor. Safe to re-run (idempotent).

-- 1. Topics ----------------------------------------------------------------
create table if not exists topics (
  id            uuid primary key default gen_random_uuid(),
  kind          text not null check (kind in ('concept', 'skill')),
  slug          text unique not null,
  name          text not null,            -- "Tariff Orders" / "Real Time Market"
  short_name    text,                     -- "RTM" (skills); optional for concepts
  summary       text,                     -- one line for cards
  intro         text,                     -- HTML intro on the topic page
  parent_id     uuid references topics(id) on delete set null,  -- skill → its concept
  display_order int,
  published     boolean not null default true,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

drop trigger if exists trg_topics_updated on topics;
create trigger trg_topics_updated before update on topics
  for each row execute function set_updated_at();

-- 2. Article ↔ topic links (many-to-many) with ladder position ------------
create table if not exists post_topics (
  post_id  uuid not null references posts(id)  on delete cascade,
  topic_id uuid not null references topics(id) on delete cascade,
  position int,                            -- step in that topic's learning path
  primary key (post_id, topic_id)
);
create index if not exists post_topics_topic_idx on post_topics (topic_id, position);

-- 3. Article format + level ---------------------------------------------
alter table posts add column if not exists format text;   -- explainer | how-to-read | how-to-prepare | insight | research
alter table posts add column if not exists level  text;   -- beginner | intermediate | advanced

-- 4. RLS ---------------------------------------------------------------
alter table topics      enable row level security;
alter table post_topics enable row level security;

drop policy if exists "topics public read" on topics;
create policy "topics public read" on topics for select using (published = true);
drop policy if exists "topics auth all" on topics;
create policy "topics auth all" on topics for all to authenticated using (true) with check (true);

drop policy if exists "post_topics public read" on post_topics;
create policy "post_topics public read" on post_topics for select using (true);
drop policy if exists "post_topics auth all" on post_topics;
create policy "post_topics auth all" on post_topics for all to authenticated using (true) with check (true);

-- 5. Seed concepts -------------------------------------------------------
insert into topics (kind, slug, name, short_name, summary, display_order) values
  ('concept', 'tariff-orders',    'Tariff Orders',            null,  'How regulators set what electricity costs — and how to read and prepare an order.', 1),
  ('concept', 'arr',              'Annual Revenue Requirement','ARR', 'What a utility is allowed to recover, how ARR petitions are built, and how true-ups work.', 2),
  ('concept', 'energy-markets',   'Energy Markets',           null,  'Power exchanges, market segments, price formation and trading instruments in India.', 3),
  ('concept', 'policies',         'Policies',                 null,  'National and state energy policy — schemes, missions, and what they mean in practice.', 4),
  ('concept', 'regulations',      'Regulations',              null,  'CERC/SERC regulations, licensing, grid codes and compliance.', 5),
  ('concept', 'renewable-energy', 'Renewable Energy',         null,  'Solar, wind, hybrids and storage — economics, tenders and grid integration.', 6),
  ('concept', 'new-energies',     'New Energies',             null,  'Green hydrogen, compressed bio-gas and other emerging fuels.', 7),
  ('concept', 'ai-tech-policy',   'AI & Tech Policy',         null,  'How AI and digital technology are reshaping energy systems and their regulation.', 8)
on conflict (slug) do nothing;

-- 6. Seed skills (each under a parent concept) -----------------------------
insert into topics (kind, slug, name, short_name, summary, parent_id, display_order)
select v.kind, v.slug, v.name, v.short_name, v.summary, p.id, v.ord
from (values
  ('skill', 'rtm', 'Real Time Market',             'RTM', 'Half-hourly power trading on the exchanges, close to delivery.',            'energy-markets',   1),
  ('skill', 'tod', 'Time of Day Tariff',           'ToD', 'Tariffs that change by the hour to shift demand away from peaks.',         'tariff-orders',    2),
  ('skill', 'tou', 'Time of Use',                  'ToU', 'Pricing and metering based on when electricity is consumed.',              'tariff-orders',    3),
  ('skill', 'cuf', 'Capacity Utilisation Factor',  'CUF', 'How much energy a plant actually generates versus its rated capacity.',   'renewable-energy', 4)
) as v(kind, slug, name, short_name, summary, parent_slug, ord)
join topics p on p.slug = v.parent_slug
on conflict (slug) do nothing;

-- 7. Sort the existing articles into topics --------------------------------
insert into post_topics (post_id, topic_id, position)
select po.id, t.id, v.pos
from (values
  ('cbg-satat-2-0-bankable',        'new-energies',     1),
  ('green-h2-seci-tender',          'new-energies',     2),
  ('cbam-india-readiness',          'policies',         1),
  ('pm-surya-ghar-rooftop',         'policies',         2),
  ('pm-surya-ghar-rooftop',         'renewable-energy', 1),
  ('discom-true-up-explained',      'arr',              1),
  ('discom-true-up-explained',      'tariff-orders',    1),
  ('electricity-derivatives-india', 'energy-markets',   1)
) as v(post_slug, topic_slug, pos)
join posts  po on po.slug = v.post_slug
join topics t  on t.slug  = v.topic_slug
on conflict (post_id, topic_id) do nothing;

update posts set format = 'explainer', level = 'intermediate'
  where slug = 'discom-true-up-explained' and format is null;
update posts set format = 'insight', level = 'intermediate'
  where slug in ('cbg-satat-2-0-bankable', 'green-h2-seci-tender', 'cbam-india-readiness',
                 'pm-surya-ghar-rooftop', 'electricity-derivatives-india')
    and format is null;

-- 8. Home page: new section heads + re-number the old ones -----------------
-- New keys (kept if you've already saved them).
insert into site_settings (key, value) values
  ('section_concepts_eyebrow',   '§ 01 — Learn'),
  ('section_concepts_title_html','Start with a <em>concept.</em>'),
  ('section_concepts_lede',      'Pick a topic and follow its learning path — from the basics, to reading the real documents, to preparing them yourself.'),
  ('section_terms_eyebrow',      '§ 02 — Skills'),
  ('section_terms_title_html',   'Key <em>skills.</em>'),
  ('section_terms_lede',         'The terms that come up in every tariff order, market report and interview — each with its own set of articles.')
on conflict (key) do nothing;

-- Old keys: only change values that are still the shipped defaults, so any
-- copy Deepti has edited is left alone.
update site_settings set value = '§ 03 — Writing'      where key = 'section_analysis_eyebrow' and value = '§ 04 — Writing';
update site_settings set value = 'Latest <em>articles.</em>' where key = 'section_analysis_title_html' and value = 'My <em>analysis.</em>';
update site_settings set value = '§ 04 — Expertise'    where key = 'section_skills_eyebrow'   and value = '§ 01 — Capabilities';
update site_settings set value = '§ 05 — Engagement'   where key = 'section_services_eyebrow' and value = '§ 02 — Engagement';
update site_settings set value = '§ 06 — Selected Work' where key = 'section_projects_eyebrow' and value = '§ 03 — Selected Work';
update site_settings set value = '§ 07 — Get in touch' where key = 'section_contact_eyebrow'  and value = '§ 05 — Get in touch';
update site_settings set value = 'Start learning ↗'    where key = 'hero_cta_primary_label'   and value = 'View work ↗';
update site_settings set value = '/concepts'           where key = 'hero_cta_primary_href'    and value = '#projects';
