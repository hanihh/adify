# Adify

Adify is the rebuilt Ad Researcher. It lives in this repository. Every commit goes on `main`. Do not open a feature branch, do not push any other branch, and do not commit from a worktree that is not `main`.

The imported Next.js app at the repository root is the reference. It stays runnable on port 3777 (`npm run demo`) until the new app shows the same Northwind demo outcome. Do not delete it, and do not treat a restyle of it as the product.

## Read these before writing code

1. [docs/PRODUCT.md](docs/PRODUCT.md) — who it is for, the job of the screen, what stays and what goes.
   [docs/CONTRACT.md](docs/CONTRACT.md) — demo and Hormozi batches, jobs, keys, and the words the screen must keep.
   [docs/KEYS.md](docs/KEYS.md) — where the provider keys live.
2. [docs/VISUAL-OUTCOME.md](docs/VISUAL-OUTCOME.md) — the picture the user wants kept. Look at the screenshots in [docs/reference](docs/reference).
3. [docs/DESIGN.md](docs/DESIGN.md) — the locked direction and the anti-slop rules.
4. [docs/STACK.md](docs/STACK.md) — Alchemy, Effect, Cloudflare Pages, and the commands that must not be run.
5. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — folders, services, and how a batch moves.
6. [docs/CLOUDFLARE-PAGES.md](docs/CLOUDFLARE-PAGES.md) — how the app is prepared for Pages without deploying.
7. [docs/FEEDBACK.md](docs/FEEDBACK.md) — screenshots and a video between iterations.
8. [docs/QUALITY.md](docs/QUALITY.md) — the bar before anything is called done.

The original product manual is [docs/ad-researcher.md](docs/ad-researcher.md). Behavior that manual describes still holds unless PRODUCT.md says it was cut.

## Hard rules

- The public host is always `adify`: `https://adify.pages.dev` and preview `https://*.adify.pages.dev`. Do not invent another Pages project name.
- Do not deploy, plan, or dev against Cloudflare. No `alchemy deploy`, `alchemy plan`, `alchemy dev`, `wrangler pages deploy`, `wrangler deploy`, or a Git integration that builds on Cloudflare. Preparing the project is allowed. Creating cloud resources is not.
- Do not commit `.env`, and do not print secret values. Provider keys live in the GitHub environment `production` ([docs/KEYS.md](docs/KEYS.md)). The app may say whether a key is set.
- Do not invent a metric, a quote, a cost, or a brand. Every number on screen comes from the batch.
- The visual outcome in VISUAL-OUTCOME.md is the product. A generic dashboard, a card grid of "insights", or a marketing page is a failed build.
- Between iterations, capture the screenshots and the short video FEEDBACK.md requires, and put them where that file says.

## Design skills on this machine

Read the skill, then the docs above. The docs win when they are more specific.

- `/home/ubuntu/.cursor/skills/unslop/SKILL.md`
- `/home/ubuntu/.cursor/skills/ui-ux-pro-max/SKILL.md`
- `/home/ubuntu/.cursor/skills/hallmark/SKILL.md` — this is an app screen, not a marketing page. Use the Hallmark floor (tokens, focus, reduced motion, no slop chrome). Do not run a marketing-site build.

`ui-ux-pro-max` design-system output, if generated, goes in `design-system/` and must not contradict DESIGN.md. Do not pass `--force` over an existing master.
