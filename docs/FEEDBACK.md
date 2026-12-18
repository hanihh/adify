# Feedback between iterations

Every iteration that changes what a person sees ends with pictures, before the next iteration starts. A description of the code is not feedback.

## Capture

Desktop is 1440×900. Phone is 390×844.

1. A still of the settled bench: archive, graph, and patterns in one frame if they fit, otherwise the graph with the archive and a second still of the patterns.
2. A still at phone width of the graph, with marks still recognizable as pictures.
3. A video of Play again, from the click until marks have landed and the 60-day count has moved. Cut the recording before setup, install, and terminal. Ten to twenty seconds is enough. The flight has to be visible.
4. If the iteration changed Bring ads in, the empty state, or a failure, one still of that state too.

Save copies under `/opt/cursor/artifacts/iterations/` with the iteration number in the name, for example `03-settled-desktop.png` and `03-play-again.webm`. Also keep the latest stills in `docs/reference/` only when they are the agreed reference. Do not commit a video. The 14 MB reference video already lives in the artifacts folder, not in git.

## What the note says

A short note next to the pictures, in the reply to the user:

- Which iteration, and what changed.
- Whether the flight, the 60-day field, and the thumbnail marks are intact.
- What is still wrong, in plain sight (overlap, unreadable lime text, a card that wraps, a number that disagrees with the batch).

Then a Claude Opus pass reviews the stills against [VISUAL-OUTCOME.md](VISUAL-OUTCOME.md) and [DESIGN.md](DESIGN.md). Fix what that review can show in the picture. Do not argue a screenshot back into being acceptable.

## The reference pass

Iteration 0 is the original app, captured so later passes have something to sit beside:

- Settled: `docs/reference/outcome-settled.png`
- Play again, just started: `docs/reference/outcome-play-start.png`
- In flight: `docs/reference/outcome-play-in.png`
- Patterns: `docs/reference/outcome-patterns.png`
- Video: `/opt/cursor/artifacts/ad-researcher-play-again.webm`

The original also auto-plays this outcome when the batch opens. The rebuild does the same for a finished batch, with Play again as the way to see it from the start.
