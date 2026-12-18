import { Context, Effect, Layer } from "effect";
import type { LabAd } from "./core";
import { analyseAds } from "./demo";

export class Findings extends Context.Service<
  Findings,
  {
    readonly analyse: (ads: readonly LabAd[]) => Effect.Effect<ReturnType<typeof analyseAds>>;
  }
>()("adify/domain/Findings") {
  static readonly layer = Layer.succeed(Findings, {
    analyse: (ads) => Effect.succeed(analyseAds(ads)),
  });
}

/** Run Findings for one batch. Adapters call this; they do not rebuild the layer. */
export function runFindings(ads: readonly LabAd[]) {
  return Effect.runPromise(
    Effect.provide(
      Effect.gen(function* () {
        const findings = yield* Findings;
        return yield* findings.analyse(ads);
      }),
      Findings.layer,
    ),
  );
}
