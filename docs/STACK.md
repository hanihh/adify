# Stack

Alchemy, Effect, and Cloudflare Pages. The app is prepared for Pages. Nothing is deployed.

Checked December 2026:

| Package | Version to pin |
| --- | --- |
| `alchemy` | `2.0.0-beta.88` |
| `@alchemy.run/cloudflare` | `2.0.0-beta.88` |
| `effect` | `4.2.1` |
| `@effect/platform-node` | current release that peers with Effect 4.2 |

This machine has Node 22.24.0. Alchemy's current tutorial requires Node 24.11.1 or newer. Do not upgrade Node as a side effect, and do not run the Alchemy CLI until the runtime matches that bar. Even then, the commands in the next section stay forbidden until a person explicitly asks to deploy.

Effect's docs and training data lag the installed major. Before writing Effect code, read the `.d.ts` of the installed `effect` package for `Effect`, `Layer`, `Schema`, `Service`, and `Data.TaggedError`. Follow those types. Do not paste Effect 2 pipe examples from memory.

Cloudflare's own docs currently recommend Workers Static Assets for new full-stack apps. This project stays on Pages because that is the chosen host. Do not "helpfully" migrate it to Workers.

## Do not run

These create or mutate Cloudflare resources. `alchemy dev` and `alchemy plan` are included: the tutorial's `Cloudflare.state()` bootstraps a state-store Worker on first `dev`, `plan`, or `deploy`.

- `alchemy deploy`
- `alchemy plan`
- `alchemy dev`
- `wrangler pages deploy`
- `wrangler deploy`
- `npx wrangler pages deploy`
- any GitHub Action, Pages Git connection, or dashboard step that builds on Cloudflare

Local Vite and a local Node server are allowed. `wrangler pages dev` is allowed only against local simulated bindings (Miniflare's local D1 and R2). Never pass `--remote`, and never point a binding at a real bucket or database.

## State, when Alchemy is eventually run

`alchemy.run.ts` must use `State.localState()` from `alchemy/State`, so state stays under `.alchemy/` on disk. It must not use `Cloudflare.state()`.

The stack file is the declaration of the future project. It is committed. It is not executed by agents, CI, or `npm start`.

```ts
import * as Alchemy from "alchemy";
import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Effect from "effect/Effect";
import { localState } from "alchemy/State";

export default Alchemy.Stack(
  "Adify",
  {
    providers: Cloudflare.providers(),
    state: localState(),
  },
  Effect.gen(function* () {
    const media = yield* Cloudflare.R2.Bucket("Media");
    const db = yield* Cloudflare.D1.Database("Db");
    const project = yield* Cloudflare.Pages.Project("Site", {
      // Host is always adify: https://adify.pages.dev and https://*.adify.pages.dev
      name: "adify",
      productionBranch: "main",
      buildConfig: {
        buildCommand: "npm run build --workspace web",
        destinationDir: "web/dist",
        rootDir: ".",
      },
      deploymentConfigs: {
        production: {
          compatibilityDate: "2026-12-18",
          compatibilityFlags: ["nodejs_compat"],
          d1Databases: { DB: db.databaseId },
          r2Buckets: { MEDIA: media.bucketName },
        },
      },
    });
    return { subdomain: project.subdomain };
  }),
);
```

Confirm `D1.Database` and `localState` against the installed package before relying on those names. `Cloudflare.Pages.Project` is a direct-upload project: it is the container (name, branch, build config, bindings). It does not upload the site by itself. A future human deploy is a separate, explicit step. Do not perform it.

Commit `.alchemy/` only if it contains no account ids or tokens. Prefer gitignoring it.

## What runs locally

The reference Next app keeps port 3777.

The new app:

- `web/` — Vite and React. `vite build` writes a static `web/dist`. No `@cloudflare/vite-plugin` in `vite.config.ts`. Pages serves that directory as static assets.
- `functions/` — Pages Functions. File-system routing. Each handler is a thin adapter over a domain service.
- `domain/` — Effect. No `cloudflare:` imports, no `fs`, no `process.env` reads inside services. Ports for storage and for the outside world (Apify, Jev, speech, briefs).

Dev server for the new UI: port 3780, bound to 127.0.0.1. The demo batch loads from `demo/` with no keys.

## Pages limits that shape the design

- A Function has the Workers CPU budget. Do not analyse a whole batch inside one request. One step reads or labels a bounded slice (one creative, or a handful), writes progress, and returns. The client asks for the next step. Locally, a loop can call that same step.
- Pages Functions cannot define a Durable Object or a queue consumer inside the Pages project. Do not add one to make jobs "background".
- There is no local disk on Pages. The local adapter may use `demo/` and `data/`. The Pages adapter uses D1 for rows and R2 for frames. The domain talks to a `BatchStore` port, not to either one directly.
- A single Pages asset is at most 25 MiB. Frames and uploads over that belong in R2, not in `dist/`.
- `nodejs_compat` is the compatibility flag. Native FFmpeg does not run in a Function. Frame extraction stays a local-only adapter behind the same port, and the Pages build must still boot without it.

## Secrets

The values live in the GitHub Actions environment named `production` on `hanihh/adify`. See [KEYS.md](KEYS.md). Same names as `.env.example`: `APIFY_TOKEN`, `TYPESAFE_API_KEY`, and the optional speech and brief keys. A local `.env` is only a stand-in when this machine does not have those names injected. Never commit it, never print a value, and never copy a value into `alchemy.run.ts`, `wrangler.toml`, or a `VITE_` variable. The Pages declaration may name those bindings later. Client code never sees a key.
