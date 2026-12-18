/**
 * Pages, D1, and R2 for Adify.
 *
 * Declaration only. Do not run `alchemy deploy`, `alchemy plan`, or `alchemy dev`.
 * State is local on purpose: `Cloudflare.state()` would create a Worker on first use.
 * Confirm `localState`, `D1.Database`, and `R2.Bucket` against the installed
 * alchemy packages before this file is ever executed. See docs/STACK.md.
 */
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
