@AGENTS.md

# Project notes

Website and private business hub for 513 Home Inspections (Andy and Cheryl Waldner, Fairfield OH). Read `README.md` for the layout and the list of what is real versus demo.

- Business facts live in `src/lib/site/business.ts`; never invent prices, availability or review quotes.
- Public URLs must keep matching the current live site (SEO). Do not rename service, city or blog slugs.
- Hub data is sample data in localStorage; `src/lib/hub/store.ts` is the only storage layer.
- Keep hub features specific to home inspection work.
- After changing routes, run `npx next typegen` before `npx tsc --noEmit`.
