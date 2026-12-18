# Architecture

The reference implementation under `src/` is the behavior to port. The new code does not grow inside `src/app`. Root `tsconfig.json` keeps typechecking the Next app. `web/`, `functions/`, `domain/`, and `alchemy.run.ts` are outside that program and have their own typecheck.

## Layout

```
demo/                  Northwind batch. Already committed. Read it, do not regenerate it to build UI.
src/                   Reference Next app. Port from here. Do not restyle it as the destination.
domain/                Effect services and schemas. Pure of Cloudflare and of React.
functions/             Pages Functions, one adapter per route.
web/                   Vite + React. The bench.
alchemy.run.ts         Pages, D1, and R2 declaration. Not executed.
docs/                  These briefs.
```

## Domain

Services, each a Layer:

- `BatchStore` — runs, ads, labels, briefs. Local files now. D1 later. Same method names.
- `MediaStore` — first frame for an ad. Local path now. R2 object later.
- `Collector` — Meta via Apify. Stubbed in demo.
- `Reader` — Jev labels. Stubbed in demo. The demo labels are already in `demo/db`.
- `Findings` — pure. Port `src/lib/ad-researcher/findings.ts` and `graph.ts` without rewriting the arithmetic. `OLD_DAYS` is 60. Tests move with the functions.
- `Playback` — given a batch and a clock, which tiles are read and which marks have landed. Port the meaning of `src/lib/ad-researcher/live.ts`. The web client renders it. The arithmetic does not live in React state scattered through components.

Errors are tagged (`MissingKey`, `BatchNotFound`, `ProviderFailed`) with a sentence a person can read. No thrown bare strings across a boundary. Schema parses the demo JSON at the edge, once.

Demo records, as stored today:

- `demo/db/ad_researcher_runs.json` — list. The Northwind run id is `6698e3fb-3e5b-48d9-8c1b-a2fda1a8775b`. Brand lives on `brand.name`.
- `demo/db/ad_researcher_ads.json` — list, 36 ads. `family` groups a creative. `start_date`, `end_date`, `active`, `headline`, `copy`.
- `demo/db/ad_researcher_labels.json` — list of `{ ad_id, dimension, value, confidence }`. Seven dimensions, one row each.
- Frames: `demo/storage/ad-researcher/local/<runId>/frames/<adId>/0.jpg` is the thumbnail. `image_url` on the ad row is null for this demo. The store resolves the frame file.

## HTTP

Pages Functions, under `functions/api/`:

| Route | Role |
| --- | --- |
| `GET /api/runs` | batches, newest first |
| `GET /api/runs/:id` | one batch, ads, labels, findings |
| `GET /api/runs/:id/frame/:adId` | first frame bytes |
| `POST /api/runs/:id/step` | process one bounded slice, return progress |
| `POST /api/upload` | accept files into the media store |
| `GET /api/runs/:id/export` | the batch as JSON |

The demo page can also be built from a static snapshot generated at dev time from those same functions, so the bench renders with the dev server alone. Do not fork a second findings formula for that snapshot.

## Web

React, no Next. Routes:

- `/` the bench for the selected batch. This is the visual outcome.
- `/studio` and `/variations` only after the bench matches the reference outcome. Until then they are links that explain they are not in this iteration. Do not block the bench on them.

The bench is a client of `GET /api/runs/:id`. It does not import `domain/` source into the browser if that pulls Node. Share types through a small `domain/schema` module that is safe on both sides, or duplicate the response type in `web/` from a checked fixture.

Components, named for the regions:

- `Archive` — the sheet and the selected ad
- `Longevity` — the graph, the counts, the compare list
- `Patterns` — the three cards
- `Playback` — Play again, owning the flight
- `BringAds` — the one sheet

Data on screen is the batch. Filters (format, hook) narrow the sheet and the graph together.

## Local run

1. Reference, untouched: `npm run demo` on 3777.
2. New UI, once `web/` exists: Vite on 127.0.0.1:3780, with the demo API beside it.
3. Pages-shaped check, once `functions/` exists: build `web/dist`, then `wrangler pages dev web/dist --port 3780` with local D1 and R2 only. Skip this if Wrangler would try to log in or reach the network for account state. Say so, and keep using the local Node adapter.

## Tests

Port the pure tests for findings, graph axes, and playback. A fixture assert: Northwind's format finding names a real label value from the demo file, and the 60-day count matches a hand count of `family` groups whose longest ad ran at least 60 days. Do not snapshot the whole HTML.

The reference `npm test` at the repo root must still pass. New tests run from `domain/` with its own script.
