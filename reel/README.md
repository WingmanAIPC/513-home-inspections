# Highlight reel

A 47-second, 1920x1080, 60 fps highlight reel of the website and the 513 Hub, with the
Operator Labs and JO logos flashing in white at the end. It is built from real captures
of this app: every hub interaction (dragging a lead, rescheduling a job, signing an
agreement, filling the call-back form) is the actual UI, recorded frame by frame.

## Running order

| Time | Beat | What is on screen |
| --- | --- | --- |
| 0:00 | Intro | The 513 mark draws on navy, the lockup opens, "A new website, and the hub behind it." |
| 0:03 | Website | Full-bleed hero pulls back into a browser window |
| 0:06 | Built to book | The home page scrolls: stats, services, the three steps |
| 0:11 | Local search | City pages flip from Fairfield to Dayton while a counter runs to 103 |
| 0:15 | On the phone | Tap "Book online", fill the call-back form, send |
| 0:19 | 513 Hub | The send button opens into the hub title card |
| 0:22 | Overview | The dashboard, then a spotlight on "Needs attention" |
| 0:26 | Leads | A lead is dragged from New to Contacted |
| 0:29 | Schedule | A job is dragged to Thursday; the menu flags the clash; it moves |
| 0:33 | Agreements | Three documents signed on an iPad |
| 0:38 | And the rest | A wall of hub screens: inspections, contacts, academy, tours, phone views |
| 0:40 | End card | "Modern inspections, old-school integrity." |
| 0:44 | Studio outro | Operator Labs, then JO, each cut in with a white flash |

The website half (hero to the send tap) and the hub half (title card to montage) are close
to an even split.

## Logos

- `stage/assets/logos/jo.png` is the white JO mark from jakeo.studio (`/jowhite.png`).
- `stage/assets/logos/operator-labs.svg` is the Operator Labs icon redrawn as a vector from
  the supplied artwork: four equal bars, with the rising slash set apart from the asterisk by
  a knockout gap so it still reads in one colour. To keep the slash red instead, delete the
  `mask` attribute and set the last `rect` to `fill="#c8102e"`.

## Rebuild

Needs ffmpeg and Playwright with Chromium. Playwright is not a dependency of the site, so
point Node at a global install: `export NODE_PATH=$(npm root -g)`.

```bash
npm run build && npx next start -p 3100          # the app, in demo mode (no Supabase)

npx tsx reel/capture/templates.ts reel/captures/templates.json
node reel/capture/site.cjs reel/captures/shots     # full website pages
node reel/capture/static.cjs reel/captures/shots   # city pages, header, hub screens
node reel/capture/leads.cjs reel/captures/seq/leads
node reel/capture/schedule.cjs reel/captures/seq/sched
node reel/capture/sign.cjs reel/captures/seq/sign
node reel/capture/mobile.cjs reel/captures/seq/mobile
reel/prepare.sh                                    # crops and JPEGs for the stage

node reel/render.cjs                               # -> reel/out/513-highlight-reel.mp4
node reel/render.cjs --stills 12.5,30              # single frames for checking
```

The capture scripts expect the app on `http://localhost:3100`. The agreement capture
loads the starter templates marked approved into the demo browser only, so the signing
screen can be shown; nothing in the app changes.

## How it works

- `stage/index.html`, `reel.css`, `reel.js`: the reel as one HTML page. `window.seek(t)`
  lays out every layer for second `t`, so any frame can be rendered on its own.
- `capture/seq.cjs`: records interactions one frame at a time. It pauses every CSS
  animation on the page and steps it by exactly 1/60 s per frame, so drops, pop-ins and
  toasts play at true speed however long each screenshot takes.
- `render.cjs`: serves the folder, seeks each frame in parallel Chromium pages and pipes
  PNGs into ffmpeg (H.264, CRF 14), then joins the parts.

All hub screens show the sample data the hub ships with in demo mode.
