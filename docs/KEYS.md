# Provider keys

The API keys are stored as GitHub Actions environment secrets on `hanihh/adify`, environment name `production`. That environment exists and has no protection rules. This checkout cannot read the values: the GitHub token returns 403 for the secrets list, and the names are not injected into this machine.

Use these names. They match `.env.example` and `src/lib/ad-researcher/env.ts`.

| Name | Needed for |
| --- | --- |
| `APIFY_TOKEN` | Collecting from the Meta Ad Library |
| `TYPESAFE_API_KEY` | Jev labels |
| `JEV_MODEL` | Optional model, blank means `jev-latest` |
| `ANALYSIS_PROVIDER` | Optional, only `jev` |
| `APIFY_PAGE_SEARCH_ACTOR` | Optional page-search actor |
| `TRANSCRIPTION_PROVIDER` | Optional `fireworks`, `groq`, or `none` |
| `FIREWORKS_API_KEY` | Optional speech |
| `GROQ_API_KEY` | Optional speech |
| `ANTHROPIC_API_KEY` | Optional full briefs |
| `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL` | Optional other brief writer |
| `ANALYSIS_CONCURRENCY` | Optional, 1 to 6 |
| `PORT` | Optional, blank means 3777 |

Rules:

- The demo batch needs none of these.
- Code reads `process.env` under those names. A local `.env` fills the same names only when the environment did not.
- The screen learns set or missing. It never receives a value.
- Do not print a value, log one, or commit one. Do not put one in a workflow log, a Pages binding file, or a `VITE_` variable.
- Do not deploy to Cloudflare to "attach" them. A later human deploy would map these same names into the Pages project. That step is not this work.
- A GitHub Actions job that needs a provider sets `environment: production` and passes the secrets through as env vars under the names above. It still must not echo them.
