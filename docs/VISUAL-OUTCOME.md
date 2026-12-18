# Visual outcome

The user wants the result shown the way the original Ad Researcher shows it. Simplify the chrome and the words. Keep this picture.

Look at the stills in [reference](reference) before drawing anything:

- `outcome-settled.png` — the finished bench. Archive, graph, patterns, selected ad.
- `outcome-play-start.png` — Play again has just begun. The wall is quiet. One mark is on the graph.
- `outcome-play-in.png` — a creative is in flight from its tile to its mark. The trail is the only decoration.
- `outcome-patterns.png` — the pattern cards beside the graph.

A video of the same Play again pass is at `/opt/cursor/artifacts/ad-researcher-play-again.webm`. Days increase to the right. The pale field is the region at 60 days and beyond. The caption under the graph says the same thing. Do not reverse the axis.

## The archive

A contact sheet. Six across on a wide screen, fewer on a narrow one, thirty at a time, with a plain page control ("1–30 of 36").

Each tile is the creative's first frame, edge to edge. A read ad has a small check. The selected tile has a clear edge in the accent. An unread tile is faded, not hidden. The selected ad's panel sits under the sheet: picture, brand, how long it ran, the opening line, then the seven labels as short rows (name, value, confidence). Confidence is a thin bar, not a gauge.

## The graph

Title: "What ran the longest."

- One mark per creative (ads that share a family). The mark is that creative's thumbnail, a small square. A creative with no picture is a small dot, the same size order as the squares.
- Horizontal axis: days it ran. Zero at the left. The scale always includes the 60-day line. Ticks are plain numbers.
- Vertical axis: how many ads use that creative. Whole numbers. A single ad sits on the first row, not pinned to the ceiling.
- A creative at or past 60 days wears the accent edge and sits in a pale wash of that same green. Younger marks are quiet: grey edge, no wash.
- Where marks pile up, draw the ones that still read. The rest stay reachable. Do not replace a pile with a bubble chart.
- Counts above the plot: how many ran 60 days or more, how many did not. They match the marks.
- One caption, the reference's meaning: each picture is one creative; further right, it ran longer; higher up, more ads use it.
- Under the plot, a short list of the longest-running creatives, and "Compare by" format / hook / offer: the label, a thin bar, the share, the count. This list is part of the graph, not a second dashboard.

Pointer near a mark, and the arrow keys, move the selection. The archive and the selected ad follow.

## The patterns

Three cards, in this order: format, hook, offer. A card has:

- The dimension, in sentence case, the body face, not tracked capitals.
- One sentence: "{value} is the {dimension} that ran the longest."
- The share, large, as a percent of the long-running ads. Beside it, the lift against the batch, only when the batch computed one.
- Two short facts from the batch, then a row of the example creatives (their pictures), then "Try this" as one practical line already produced for that pattern.
- A way to see the rest of the examples. Opening it filters the archive. It does not navigate away.

If a dimension has nothing long-running, the card says so in one line. It does not invent a runner-up and call it a winner.

## Play again

Opening a finished batch, and pressing Play again, plays the reading:

1. The sheet is dealt. Unread tiles are quiet.
2. Tiles are read in order. The one being read is marked.
3. When a creative's first ad is read, that tile flies to its mark and lands. The flight is a single trail in the accent. It is the only motion on the page.
4. The 60-day counts and the compare bars fill as marks land.
5. Pattern cards arrive after there is something to say. Their headline can type on. The rest of the card is just there.

Play again never calls a provider. Reduced motion, or scripting off, shows the settled outcome immediately. The flight must not use `transition: all`, and must not animate `width`, `height`, `top`, or `left`. Animate `transform` and `opacity`.

## What not to add

- A second chart type (donut, radar, funnel, 3D).
- Gradient meshes, glass panels, glow, or a purple wash behind the graph.
- Marks that are colored dots when a thumbnail exists.
- A hero, a logo lockup, or four preview cards of "looks" above this outcome.
- Studio chrome on this page. The studio keeps its own stage. The research page plays in place.
