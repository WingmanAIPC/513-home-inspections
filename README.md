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
| Call-back request form | **Demo until `LEAD_WEBHOOK_URL` or a database is set.** It tells the visitor so. |
| Hub data (leads, inspections, contacts) | **Sample data**, generated in `src/lib/hub/seed.ts` and stored in the browser's localStorage. |
| Hub login | **None yet.** `/hub` is open to anyone with the link and is excluded from search engines. |
| AI note reader and message drafts | Real with `ANTHROPIC_API_KEY`; otherwise a pattern-matching reader and templates, labelled as such in the UI. |
| Spectora, ISN, Scribeware, Hive, Angi, Gmail, Calendar | Not integrated. The Connections screen states this per tool. |

## Before this replaces the live site

1. **Migrate the blog.** The current site has 60+ posts that drive search traffic. Each one needs a Markdown file in `content/blog/` named with its existing URL slug. Only one post exists here so far.
2. **Review the city pages.** All 103 `/home-inspector-{city}-oh` URLs are generated from `src/lib/site/cities.ts` with templated copy. Compare against the current pages and confirm the county assignments.
3. **Host the images.** Photos and the logo still load from the current site (`media` in `src/lib/site/business.ts`). Copy them into `public/media` and change `BASE`.
4. **Add the remaining Google reviews.** The home page shows the 5.0 rating and one short excerpt. Add more with the owners' permission or embed a Google reviews widget.
5. **Give the hub a database and a login** before Andy and Cheryl put real client data in it. `src/lib/hub/store.ts` is the only file that touches storage.
6. **Deliver booking requests** by setting `LEAD_WEBHOOK_URL` or writing them to the database.
7. **Set real prices** in Hub → Settings. The seeded fees are placeholders.
8. Confirm business facts in `src/lib/site/business.ts`, and the page titles for the WDI, warranty, mold and pool service pages (the other titles match the live site).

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
src/lib/ai/              Claude calls and the non-AI fallbacks
```

URLs match the current site so rankings carry over: `/services/{slug}`, `/about`, `/service-area`, `/blog`, `/contact`, `/home-inspector-{city}-oh`, and blog posts at the site root.
