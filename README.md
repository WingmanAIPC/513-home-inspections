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
| Spectora, ISN, Scribeware, Hive, Angi, Gmail | Not integrated. The Connections screen states this per tool and shows the paste, drop or file hand-off that works today. Spectora report notes are prepared under Documents → Spectora and copied in by hand. |
| Smart inbox, calendar file, agent list export, encrypted backup | Real. They run in the browser; the Smart inbox uses the AI when a key is set and a rule-based sorter otherwise. |
| Agreements (Documents) | Real. Templates with fill-in fields, one agreement packet per inspection, signing on the inspector's device or through a private link, a signed copy and an Ohio contract checklist. **The starter wording is not legal advice** and ships unapproved; the owners must supply or approve their own wording before anything can be sent. Link signing needs Supabase and the service role key. |
| Guided tours | Real. Each hub tab walks a new person through its main tools the first time they open it, and the question mark in the top bar replays it. What each person has seen is stored with their account (`tours:<user id>` in `hub_settings`), or in the browser in demo mode. |
| Drag and drop | Real. Leads move between stages by dragging on the board (laptop widths), and a job dragged to another day on the Schedule opens a menu to confirm the day, time, length and access notes before anything is saved. On phones the same menu opens by tapping a job. |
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

## Agreements

Hub → Documents replaces the agreement step the owners do in Spectora today.

- **Templates** (`src/lib/hub/documents.ts`) hold wording with fields such as `{{client_name}}` and `{{fee}}`. Seven starters ship in code; an edited copy is saved per account. A template cannot be used until it is marked approved, and cannot be approved while it still contains an "attorney review needed" note.
- **Documents** are created per inspection with the fields filled in and frozen. Documents for one inspection share one signing key, so the client gets a single link and signs once.
- **Signing**: on the inspector's device (works in every mode), or through `/sign/{id}#{key}` (needs Supabase). The key sits after the `#`, so it never appears in server logs. The name, drawn signature, time, device details and a SHA-256 of the wording are stored with the document.
- **Ohio checklist**: each main agreement is checked against the contents listed in Ohio Administrative Code 1301:17-1-16(D)(2). It is a convenience check, not legal advice.
- **Storage**: documents, edited templates and the inspector's signature live in the `hub_settings` table under `doc:`, `tpl:` and `signature` keys, so no database change was needed.

## Notes for Spectora

Documents → **Spectora** is the companion for the report. It does not log into Spectora (Spectora has no public way to write a report). The flow is three steps: pick an inspection already on the books, review the notes, then copy or print them and paste them into that inspection in Spectora.

People, dates and fees stay on the inspection. Leads, contacts and the calendar stay in their own tabs. A voice note or an assistant update lands in **Waiting for a yes** and is not a real record until someone adds it.

Two intake points, both closed until the token is set:

| Env var | Endpoint | Who calls it |
| --- | --- | --- |
| `PLAUD_INTAKE_TOKEN` | `POST /api/intake/plaud` | Plaud export, or any tool with the transcript |
| `ASSISTANT_INTAKE_TOKEN` | `POST /api/intake/assistant` | Grok Bot, OPBOT, or another assistant |

Send `Authorization: Bearer <token>`. With Supabase and `SUPABASE_SERVICE_ROLE_KEY` set, items show up on every signed-in device. Without Supabase they wait in a mailbox on that server and appear the next time Documents is opened there.

Plaud, JSON or plain text:

```bash
curl -X POST https://example.com/api/intake/plaud \
  -H "Authorization: Bearer $PLAUD_INTAKE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Canal View walkthrough",
    "address": "214 Canal View Ave, Hamilton",
    "transcript": "00:18:40 Main panel, breaker 12 is double tapped."
  }'
```

Assistant. One object, or `{ "items": [ ... ] }` for several. Each item needs a `kind` of `lead`, `contact`, `schedule` or `report`.

```bash
curl -X POST https://example.com/api/intake/assistant \
  -H "Authorization: Bearer $ASSISTANT_INTAKE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {
        "kind": "lead",
        "summary": "Wes Gallagher called about a pre-listing in Fairfield.",
        "lead": {
          "name": "Wes Gallagher",
          "phone": "(513) 555-0144",
          "email": "wes.gallagher@example.com",
          "source": "Phone call",
          "services": ["pre-listing"],
          "address": "18 Fairway Crossing",
          "city": "Fairfield",
          "message": "Wants a walkthrough before he lists."
        }
      },
      {
        "kind": "schedule",
        "summary": "Move Alicia Vance to 11:00.",
        "schedule": { "address": "1190 Sycamore Bend", "start": "11:00" }
      }
    ]
  }'
```

`services` must use the existing slugs (`residential-home-inspection`, `radon-testing`, and the rest in `src/lib/site/services.ts`). Unknown slugs are dropped. A schedule or report item should include `inspectionId` when the sender knows it, or `address` so a person can match it. Nothing in these payloads is written to Leads, Contacts, Schedule or the report until it is accepted in Documents.

## Brand

The brand lives in three places: the colour and motif tokens in `src/app/globals.css`, the mark and lockup in `src/components/brand.tsx`, and the brand kit shown in Hub → Settings. The lockup is a redesign of the owners' current logo and needs their sign-off; their original file is still referenced as `media.logo` in `src/lib/site/business.ts`.

## Where things are

```
content/blog/            Blog posts as Markdown (filename = URL slug)
src/app/(site)/          Public pages
src/app/hub/             Hub screens
src/app/api/             Lead form, AI, and Spectora-notes intake (`/api/intake/plaud`, `/api/intake/assistant`)
src/lib/hub/spectora.ts  Report notes, the plain-text export, and the voice-note reader
src/components/hub/spectora-tool.tsx  Documents → Spectora
src/components/site/     Website components
src/components/hub/      Hub shell, UI kit, charts
src/lib/site/            Business facts, services, cities, blog loader, schema
src/lib/hub/             Types, sample data, store, derived figures, academy lessons, connections
src/lib/hub/tours.ts     The guided tour for each tab; steps point at `data-tour` attributes
src/components/hub/tour.tsx  Tour spotlight and card; drag.tsx holds the drag-and-drop hook
src/lib/hub/documents.ts Agreement templates, fill-in fields, Ohio checklist
src/lib/hub/packets.ts   Grouping documents per inspection, creating and refreshing them
src/components/docs/     Document page view, signature pad, signing panel
src/app/sign/            The client's private signing page
src/app/api/sign/        Server side of link signing (service role, key-checked)
src/lib/ai/              OpenRouter calls and the non-AI fallbacks
src/lib/supabase/        Supabase clients (browser, server, service role)
src/proxy.ts             Access guard for /hub and /api/ai: Google sign-in with Supabase, else the passcode
supabase/schema.sql      Database tables and row-level security: run once in the Supabase SQL editor
docs/SETUP-SUPABASE.md   Step-by-step connection guide
```

URLs match the current site so rankings carry over: `/services/{slug}`, `/about`, `/service-area`, `/blog`, `/contact`, `/home-inspector-{city}-oh`, and blog posts at the site root.
