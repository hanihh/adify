# Cloudflare Pages, prepared and not deployed

The site Pages will eventually serve is a static Vite build plus Functions. This document is the preparation. Following it does not create a Pages project.

## Host

The host is always `adify`.

- Production: `https://adify.pages.dev`
- Previews: `https://*.adify.pages.dev`

The Pages project `name` in `wrangler.toml` and `alchemy.run.ts` is `adify`. Do not generate another project name, subdomain, or Access application hostname. Google Access, when it is attached, covers those two hostnames only: the production name with the wildcard removed, and the preview wildcard put back as its own application. The Allow identity is `hani.hawasli@gmail.com`, Google is the only login, and the session is 24 hours.

## Files to add

These are the contract. Add them in the new app, not by converting the Next app in place.

`web/vite.config.ts` builds to `web/dist`. React plugin only. No Cloudflare Vite plugin.

`web/index.html` is the shell. Client routes fall through to it. `/api/*` must not fall through to the shell.

`public/_redirects` is not required for the local Node server. If a Pages static fallback is added, it must not shadow Functions. Pages matches a Function before a redirect. Keep API paths as Functions, and only then add:

```
/api/*  /api/:splat  200
/*      /index.html  200
```

Prefer the platform default SPA handling once the build is wired, and test that `/api/runs` returns JSON rather than `index.html`.

`wrangler.toml` at the repo root, present so a later human deploy and today's local `pages dev` share one description:

```toml
name = "adify"
pages_build_output_dir = "web/dist"
compatibility_date = "2026-12-18"
compatibility_flags = ["nodejs_compat"]

[[d1_databases]]
binding = "DB"
database_name = "adify-local"
database_id = "local-only-not-a-real-database"

[[r2_buckets]]
binding = "MEDIA"
bucket_name = "adify-local-media"
```

The ids above are placeholders for local simulation. They must not be replaced with real account ids in a commit. `wrangler pages dev` without `--remote` stores D1 and R2 in local persistence and does not touch the account. If the command prompts for login, stop. Do not log in.

`alchemy.run.ts` matches [STACK.md](STACK.md). `.gitignore` includes `.alchemy/` and `.wrangler/`.

## Function shape

A Function file exports handlers Pages understands (`onRequestGet`, `onRequestPost`, or `onRequest`). The body builds an Effect layer:

- On Pages, `BatchStore` is the D1 implementation and `MediaStore` is R2, both read from `context.env.DB` and `context.env.MEDIA`.
- Locally, the same handlers run under a Node server that supplies the file implementations.

Do not branch product behavior on `typeof caches`. Branch by which Layer is provided.

Environment values the Function needs (`APIFY_TOKEN`, `TYPESAFE_API_KEY`) are read inside the adapter and passed into the service as `Redacted` or a plain "present / absent" flag. The browser receives only the flag.

## Build

`npm run build --workspace web` must succeed with no Cloudflare credentials and no network. The output is static files. Functions are not bundled into that output. Wrangler picks them up from `functions/` when someone eventually deploys. That someone is not an agent in this project until explicitly told.

## Check without deploying

1. `web` builds.
2. Opening the local bench shows the Northwind archive, graph, and patterns from `demo/`.
3. `GET` the runs route returns the Northwind id and a 60-day count.
4. A frame route returns `image/jpeg` for one known ad id.
5. `rg` over the repo finds no `alchemy deploy`, no `wrangler pages deploy`, and no `Cloudflare.state()`.

If a check needs a real Pages URL, it is out of scope. Stop and say the app is prepared, not deployed.
