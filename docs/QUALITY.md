# Quality bar

An iteration is done when every line below is true. If one is false, it is not done, including when the typecheck is green.

## Outcome

- The Northwind demo shows a contact sheet of its own frames, a graph whose marks are those frames, and three pattern cards.
- Further right on the graph means the creative ran longer. The pale field starts at 60 days. The caption agrees.
- The count of creatives at or past 60 days equals a count from the demo files, not a hardcoded 5 painted on to look right.
- Play again flies tiles to marks and spends nothing. Reduced motion shows the settled page.
- Selecting a mark selects the ad in the archive, and the reverse.
- The page does not open with a tour, four looks, or a key lecture.

## Craft

- Colors and fonts come from the tokens in DESIGN.md. Lime is the edge, the trail, and the primary button. Small text on lime uses `--lime-deep` as the ground, or ink on paper.
- No purple gradient, glass, glow, emoji icon, tracked-capital label, or extra chart.
- At 1440 and at 390 nothing overlaps, nothing clips a thumbnail into unreadability, and the page does not scroll sideways.
- Keyboard focus is visible. The graph can be walked with the arrow keys.
- The reference `npm test` still passes, and the new pure tests for the graph and the findings pass.

## Stack

- New UI is Vite + React. New server code is Effect behind Pages Functions.
- `alchemy.run.ts` uses local state and is not executed.
- No deploy command has been run. No real Cloudflare id is committed.
- Secrets are not in git and not in the client bundle.

## Feedback

- The iteration's desktop still, phone still, and Play again video are in `/opt/cursor/artifacts/iterations/`.
- Those pictures were looked at. Known visual bugs are listed, not waved through.
