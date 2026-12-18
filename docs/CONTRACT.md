# Behavior the rebuild keeps

Source: the reference app on port 3777, mapped 18 Dec 2026. The Next.js DOM hooks (`data-ad-*`) belong to that app's tests. The new bench does not have to copy those attribute names. It does have to keep the behavior below. Reference tests stay green because `src/` stays untouched.

## Batches

- Northwind demo `6698e3fb-3e5b-48d9-8c1b-a2fda1a8775b` is fictional, read-only, and the page opens on it when the user has no batch.
- Hormozi example `4c798557-87bf-4a23-8fe5-394f4075ce03` is real public ads, labeled as an example, also read-only. It is not an endorsement.
- A built-in batch refuses edits with a sentence that it steps aside once the user collects or uploads their own.
- Landing skips a failed collection and skips examples when a real batch exists.
- Demo copy uses the past tense ("ran", "What ran the longest") because those ads are a finished fictional set. A batch of ads still running uses the present ("stays live", "still running").

## Jobs

Status the screen can show: collecting, analysing, writing briefs, getting fresh links, partial, collection failed, complete. While a job is set, the client refreshes about every 2 seconds. Stop clears the job. Delete only when the batch is idle.

Collection, analysis, link refresh, and briefs are steps. One request does a bounded slice. The same rules as the reference apply to keys and inputs:

- Collect needs `APIFY_TOKEN`. Upload accepts PNG, JPEG, WebP, MP4, MOV, 1 to 50 files, up to 60 MB each.
- Analyse needs `TYPESAFE_API_KEY` and the Jev provider. It never spends twice on the same evidence.
- Page search is its own request, body `{ q }` of 2 to 80 characters.
- Briefs need at least one read ad, and the product fields name, audience, facts, offer.
- Export is JSON, `schemaVersion` 1, without local file paths or key material.
- Frames are JPEG. Index 0 is the thumbnail the graph uses. A missing frame is a dot, not a broken layout.
- The UI learns whether a key is set. It never receives the value. A missing key is named, with `.env` as the place to put it.

Errors the person can act on stay in plain sentences, including "That batch isn't there any more.", "This batch is busy.", and the built-in read-only refusal.

## On the bench

Seven labels, always in this order when the selected ad shows them: format, hook, angle, offer, proof, objection, CTA. Each has a value and a confidence.

Play again, speed (0.5, 1, 2, 4), Space to pause, and R to replay. None of those call a provider.

Studio and variations stay read-only playback of saved frames. They are secondary. They do not lead the bench. Their query knobs (length, speed, clean view) can wait until the bench matches the outcome.

Clean view hides chrome so a recording can be made. C toggles it. The outcome itself stays.
