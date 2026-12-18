// Northwind fixture: the format finding names a real demo label, and the
// 60-day count is computed from demo/db rather than painted on.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { families, ranDays } from "../src/core";
import { adsFromDemo, analyseAds, NORTHWIND_RUN_ID, parseDemoTables } from "../src/demo";
import { OLD_DAYS } from "../src/graph";

const repo = join(dirname(fileURLToPath(import.meta.url)), "../..");
const read = (name: string) => JSON.parse(readFileSync(join(repo, "demo/db", name), "utf8"));

describe("Northwind demo", () => {
  const tables = parseDemoTables({
    runs: read("ad_researcher_runs.json"),
    ads: read("ad_researcher_ads.json"),
    labels: read("ad_researcher_labels.json"),
  });
  const ads = adsFromDemo(tables.ads, tables.labels);
  const analysed = analyseAds(ads);

  it("opens the committed Northwind run", () => {
    expect(tables.runs[0]?.id).toBe(NORTHWIND_RUN_ID);
    expect(ads).toHaveLength(tables.ads.length);
    expect(tables.ads.length).toBeGreaterThan(0);
  });

  it("names a format finding from a real label value in the demo file", () => {
    const format = analysed.findings.find((f) => f.dimension === "format");
    const values = new Set(tables.labels.filter((row) => row.dimension === "format").map((row) => row.value));
    expect(format).toBeTruthy();
    expect(values.has(format!.key)).toBe(true);
  });

  it("counts creatives at or past 60 days from the demo files", () => {
    const groups = families(ads);
    const fromDemo = groups.filter((group) => group.age !== null && group.age >= OLD_DAYS).length;
    // Independent of graphLayout: same family middle-age rule, counted from the demo rows.
    const hand = (() => {
      const byFamily = new Map<string, typeof ads>();
      for (const ad of ads) {
        if (ad.status !== "complete") continue;
        const key = ad.family || ad.id;
        const list = byFamily.get(key) ?? [];
        list.push(ad);
        byFamily.set(key, list);
      }
      let n = 0;
      for (const rows of byFamily.values()) {
        const dated = rows
          .map((ad) => ranDays(ad))
          .filter((age): age is number => age !== null)
          .sort((a, b) => a - b);
        const middle = dated[Math.floor((dated.length - 1) / 2)];
        if (middle !== undefined && middle >= OLD_DAYS) n++;
      }
      return n;
    })();
    expect(fromDemo).toBe(hand);
    expect(analysed.longevity.old).toBe(hand);
    expect(analysed.longevity.old + analysed.longevity.young).toBe(analysed.longevity.creatives - analysed.longevity.undated);
    expect(hand).toBeGreaterThan(0);
  });
});
