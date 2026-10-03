# 513 Home Inspections: website and business hub

One Next.js app with two halves:

- **Public website** (`/`): the marketing site for 513 Home Inspections, LLC in Fairfield, Ohio.
- **513 Hub** (`/hub`): a private dashboard for Andy and Cheryl Waldner to run leads, inspections, scheduling, contacts, tool hand-offs and AI training.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000 for the site and http://localhost:3000/hub for the hub.

Optional settings live in `.env.local` (see `.env.example`).

## What is real and what is a demo

| Piece | State |
| --- | --- |
| Website pages, copy, SEO metadata, structured data, sitemap | Real. Copy was written fresh from the facts on the current site and needs the owners' review. |
| "Book" buttons | Real. They open the existing Spectora scheduler. |
| Call-back request form | Real once Supabase is connected: each request is saved into the hub's Lead inbox. `LEAD_WEBHOOK_URL` is an optional second delivery. With neither set it is a demo and tells the visitor so. |
| Hub data (leads, inspections, contacts) | Two modes. **With Supabase:** stored in your database, synced live between devices, starts empty. **Without:** sample data from `src/lib/hub/seed.ts` in the browser's localStorage. |
| Hub login | **With Supabase:** Google sign-in, limited to the emails in the `hub_members` table and enforced by row-level security. **Without:** an optional shared passcode (`HUB_PASSCODE`), or open. |
| AI note reader and message drafts | Real with `OPENROUTER_API_KEY` (model set by `OPENROUTER_MODEL`, default `anthropic/claude-opus-5.5`); otherwise a pattern-matching reader and templates, labelled as such in the UI. |
| Spectora, ISN, Scribeware, Hive, Angi, Gmail | Not integrated. The Connections screen states this per tool and shows the paste, drop or file hand-off that works today. |
| Smart inbox, calendar file, agent list export, encrypted backup | Real. They run in the browser; the Smart inbox uses the AI when a key is set and a rule-based sorter otherwise. |
| Agents (buyer's and listing) | Real fields on every inspection, with a relationship view under Contacts. The agent data itself is sample data. |

## Before this replaces the live site

1. **Migrate the blog.** The current site has 60+ posts that drive search traffic. Each one needs a Markdown file in `content/blog/` named with its existing URL slug. Only one post exists here so far.
2. **Review the city pages.** All 103 `/home-inspector-{city}-oh` URLs are generated from `src/lib/site/cities.ts` with templated copy. Compare against the current pages and confirm the county assignments.
3. **Host the images.** Photos and the logo still load from the current site (`media` in `src/lib/site/business.ts`). Copy them into `public/media` and change `BASE`.
4. **Add the remaining Google reviews.** The home page shows the 5.0 rating and one short excerpt. Add more with the owners' permission or embed a Google reviews widget.
5. **Connect Supabase** (database, Google sign-in, live sync) by following [`docs/SETUP-SUPABASE.md`](docs/SETUP-SUPABASE.md) before Andy and Cheryl put real client data in it. `src/lib/hub/store.ts` is the only file that touches storage.
6. **Booking requests** are delivered into the Lead inbox as soon as Supabase is connected; nothing else to do.
7. **Set real prices** in Hub → Settings. The seeded fees are placeholders.
8. Confirm business facts in `src/lib/site/business.ts`, and the page titles for the WDI, warranty, mold and pool service pages (the other titles match the live site).

## Brand

The brand lives in three places: the colour and motif tokens in `src/app/globals.css`, the mark and lockup in `src/components/brand.tsx`, and the brand kit shown in Hub → Settings. The lockup is a redesign of the owners' current logo and needs their sign-off; their original file is still referenced as `media.logo` in `src/lib/site/business.ts`.

## Where things are

```
content/blog/            Blog posts as Markdown (filename = URL slug)
src/app/(site)/          Public pages
src/app/hub/             Hub screens
src/app/api/             Lead form endpoint and AI endpoints
src/components/site/     Website components
src/components/hub/      Hub shell, UI kit, charts
src/lib/site/            Business facts, services, cities, blog loader, schema
src/lib/hub/             Types, sample data, store, derived figures, academy lessons, connections
src/lib/ai/              OpenRouter calls and the non-AI fallbacks
src/lib/supabase/        Supabase clients (browser, server, service role)
src/proxy.ts             Access guard for /hub and /api/ai: Google sign-in with Supabase, else the passcode
supabase/schema.sql      Database tables and row-level security: run once in the Supabase SQL editor
docs/SETUP-SUPABASE.md   Step-by-step connection guide
```

URLs match the current site so rankings carry over: `/services/{slug}`, `/about`, `/service-area`, `/blog`, `/contact`, `/home-inspector-{city}-oh`, and blog posts at the site root.
