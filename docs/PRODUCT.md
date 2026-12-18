# Product

Adify collects a brand's public ads, labels each one, and shows which creatives stayed live. The person using it is a media buyer or a founder reading their own category. They already know what an ad is. The screen's job is to make the long-running creatives obvious, and to make the next action obvious.

The reference app does this on one computer, with batches in a data folder and keys in `.env`. The Vite app is the customer door. Sign in, then one step for the brand, then one step for the product. Generate plays a short status, then the reading stacks downward: archive, longevity graph, patterns. The pictures are still the Northwind sample until a live collection is attached. The reference Next app on port 3777 is unchanged.

## The screen's job

When a batch is finished, the page is the result. Three regions, in this order of importance:

1. The archive, a contact sheet of the ads.
2. The longevity graph, one mark per creative. The mark is that creative's picture. Further right means it ran longer. The field at 60 days and beyond is the thing the eye should find.
3. The patterns: format, hook, and offer, each with its share of the long-running ads, the ads behind it, and one concrete thing to try.

A selected ad sits with the archive. It shows the picture, how long it ran, the line of copy, and the seven labels. It does not become an essay.

## Workflow

Three states, spoken as the batch's own progress. They are status, not a tutorial.

1. **In.** Ads arrived by collection or upload.
2. **Read.** Each ad has labels, or a stated reason it could not be read.
3. **Patterns.** The graph and the three findings are on screen.

On a finished demo batch, all three are done and the outcome is the page. "Play again" replays the reading. It does not collect, label, or spend.

Bringing ads in is one control. It opens a single sheet with two ways: collect from Meta, or upload files. The sheet says which key is missing, in one sentence, and how to add it. It does not lecture.

## What stays

- Northwind Coaching demo batch, clearly a fictional demo, free, read-only, and the thing the app opens on when there is no batch of your own.
- The Alex Hormozi public-ad example, labeled as an example, not an endorsement.
- Collect from the Meta Ad Library, upload images and video, analyse, export JSON, briefs, the recording studio, and variations. Studio and variations are secondary pages. They are not the front door.
- Seven label dimensions: format, hook, angle, offer, proof, objection, CTA.
- The 60-day line. It describes how long ads ran. It is not profitability and not a prediction. Say that in the graph's own caption, once.
- Costs the providers report, shown as the batch's own cost. Never a made-up total.
- Local data. A missing key is named. A present key is never shown.

## What goes

The reference front door is a document. The rebuild removes it from the working page:

- The four look essays (Light, Control room, Creative stream, Under the lens) do not lead the page. One look, described in DESIGN.md. The other looks can return later inside the studio, not above the result.
- The introductory paragraphs, the key shopping list, and the "how this works" copy under the graph. One caption under the graph is enough.
- Filters and secondary controls stay available, quiet, and out of the way until needed. They do not compete with the graph.

## Words

Write the way the reference findings already speak: "Talking head is the format that ran the longest." Not "Unlock creative intelligence." Not "AI-powered insights." Not "Welcome back."

Demo copy stays marked fictional. Do not add a testimonial, a logo wall, a customer count, or a performance claim the batch did not compute.

## Empty, working, and failed

- No batch yet: the outcome regions are empty, and the only action is "Bring ads in." One sentence of what will appear. No feature tour.
- A job in progress: the archive fills, and creatives land on the graph as they are read. Counts move because ads finished, not because a spinner says so.
- An ad that could not be read: it stays in the archive, visibly unfinished, and the selected-ad panel says why.
- A missing key: name the key and the file. Do not hide the demo behind the missing key.
