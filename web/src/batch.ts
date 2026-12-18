/**
 * The bench's arithmetic, ported from the reference (core.ts, findings.ts, graph.ts).
 * Every count on screen comes from the ads handed in. OLD_DAYS is 60.
 */
import adsJson from "../../demo/db/ad_researcher_ads.json";
import labelsJson from "../../demo/db/ad_researcher_labels.json";
import runsJson from "../../demo/db/ad_researcher_runs.json";

export const OLD_DAYS = 60;
export const PAGE_SIZE = 30;
export const DEMO_RUN = "6698e3fb-3e5b-48d9-8c1b-a2fda1a8775b";

const DIMENSIONS = ["format", "hook", "angle", "offer", "proof", "objection", "cta"] as const;
export type Dimension = (typeof DIMENSIONS)[number];

export const title = (s: unknown) =>
  String(s || "unknown")
    .replaceAll("_", " ")
    .replace(/^./, (c) => c.toUpperCase());

export const dimName = (key: string) => (key === "cta" ? "CTA" : title(key));

type RawAd = {
  id: string;
  position: number;
  brand: string;
  copy: string | null;
  headline: string | null;
  transcript: string | null;
  start_date: string | null;
  end_date: string | null;
  collected_at: string | null;
  active: boolean | null;
  family: string | null;
  status: string;
  url: string | null;
};

type RawLabel = { ad_id: string; dimension: string; value: string; confidence: number };

export type Ad = {
  id: string;
  position: number;
  brand: string;
  text: string;
  headline: string;
  transcript: string;
  startDate: string | null;
  endDate: string | null;
  collectedAt: string | null;
  active: boolean | null;
  family: string;
  status: string;
  url: string | null;
  frame: string;
  labels: Record<string, { value: string; confidence: number }>;
};

export type Tense = "running" | "ran";

const median = (values: number[]) => {
  const a = values.filter((x) => Number.isFinite(x)).sort((x, y) => x - y);
  return a.length ? (a[Math.floor((a.length - 1) / 2)] + a[Math.ceil((a.length - 1) / 2)]) / 2 : null;
};

export function ageDays(ad: Pick<Ad, "startDate" | "endDate" | "collectedAt" | "active">): number | null {
  const until = ad.active === false ? ad.endDate : ad.collectedAt;
  if (!ad.startDate || !until) return null;
  const n = (Date.parse(until) - Date.parse(ad.startDate)) / 864e5;
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
}

export const ranDays = (ad: Pick<Ad, "startDate" | "endDate" | "collectedAt" | "active">) =>
  ad.active === true || ad.active === false ? ageDays(ad) : null;

export const tenseOf = (ads: Ad[]): Tense => (ads.some((a) => a.active === false && ageDays(a) !== null) ? "ran" : "running");

export const labelOf = (ad: Ad, key: string) => ad.labels[key]?.value || "unknown";

export type PatternRow = {
  key: string;
  n: number;
  families: number;
  dated: number;
  live: number;
  old: number;
  share: number | null;
  medianAge: number | null;
};

export function summarize(ads: Ad[], dimension: string): PatternRow[] {
  const map = new Map<string, Ad[]>();
  for (const ad of ads) {
    if (ad.status !== "complete") continue;
    const key = labelOf(ad, dimension);
    const rows = map.get(key);
    if (rows) rows.push(ad);
    else map.set(key, [ad]);
  }
  return [...map]
    .map(([key, rows]) => {
      const dated = rows.filter((ad) => ranDays(ad) !== null);
      const old = dated.filter((ad) => ranDays(ad)! >= OLD_DAYS).length;
      return {
        key,
        n: rows.length,
        families: new Set(rows.map((ad) => ad.family)).size,
        dated: dated.length,
        live: dated.filter((ad) => ad.active === true).length,
        old,
        share: dated.length ? old / dated.length : null,
        medianAge: median(dated.map((ad) => ranDays(ad)!)),
      };
    })
    .sort((a, b) => (b.share ?? -1) - (a.share ?? -1) || b.n - a.n);
}

export type Family = { ad: Ad; n: number; age: number | null; key: string };

export function families(ads: Ad[]): Family[] {
  const map = new Map<string, Ad[]>();
  for (const ad of ads) {
    if (ad.status !== "complete") continue;
    const key = ad.family || ad.id;
    const rows = map.get(key);
    if (rows) rows.push(ad);
    else map.set(key, [ad]);
  }
  return [...map.entries()].map(([key, rows]) => {
    const dated = rows
      .map((ad) => ({ ad, age: ranDays(ad) }))
      .filter((row): row is { ad: Ad; age: number } => row.age !== null)
      .sort((a, b) => a.age - b.age);
    const middle = dated[Math.floor((dated.length - 1) / 2)];
    return { key, ad: middle?.ad ?? rows[0], n: rows.length, age: middle?.age ?? null };
  });
}

const TESTS: Record<string, string> = {
  talking_head: "Open with one specific business problem, teach one actionable step and end with a relevant next step.",
  free_resource: "Offer one useful framework or guide for a clearly named problem. State what people receive and how to get it.",
  workshop: "Name who the event is for, the skill they will practice and the actual registration step.",
  course: "Explain the skill and audience clearly. Use supported course details and a clear next step.",
  creator_demo: "Show the product solving one frustrating step in the first shot. Explain it after the demonstration.",
  comparison: "Put two routines side by side. Compare one useful difference, then make the choice easy.",
  testimonial: "Start with a specific customer situation. Use a real, supported quote and show the routine behind it.",
  founder: "Explain the problem that made you build the product. Show one choice you made differently.",
  graphic: "Make one benefit readable at a glance. Keep the product and next step in the same frame.",
  product: "Show the product in context. Answer one objection instead of listing every feature.",
  frustration: "Open on a problem your customer already recognizes, then show the step that changes it.",
  curiosity: "Ask a specific unanswered question, then show the answer in the creative.",
  contradiction: "Challenge one familiar assumption and demonstrate the alternative.",
  result: "Name a specific outcome you can support and show what the product actually does.",
  direct: "Introduce the product and the use case clearly, then show it in action.",
  offer: "State the actual deal early and keep the conditions readable.",
  bundle: "Explain why the items belong together. Test the routine as the offer, not just the discount.",
  discount: "Test the deal against a version led by the customer problem, using the same product and audience.",
  none: "Test a product demonstration without a promotional lead. Keep a clear next step.",
  trial: "Lead with a low-commitment way to try the product. State the actual sample price and conditions clearly.",
  subscription: "Explain what arrives, how often and how to cancel. Test convenience against a price-led version.",
  guarantee: "Show the exact guarantee and its conditions. Test whether addressing the objection helps your own campaign.",
};

export type Finding = PatternRow & {
  dimension: "format" | "hook" | "offer";
  heading: string;
  observation: string;
  comparisonLine: string;
  facetLine: string;
  nextTest: string;
  lift: number | null;
  exampleIds: string[];
  exampleCount: number;
  minimumGroupSize: number;
};

function patternExamples(ads: Ad[], dimension: string, key: string) {
  const rows = ads.filter((ad) => ad.status === "complete" && labelOf(ad, dimension) === key);
  rows.sort((a, b) => (ranDays(b) ?? -1) - (ranDays(a) ?? -1) || a.id.localeCompare(b.id));
  const seen = new Set<string>();
  const first: Ad[] = [];
  const repeats: Ad[] = [];
  for (const ad of rows) {
    if (seen.has(ad.family)) repeats.push(ad);
    else {
      seen.add(ad.family);
      first.push(ad);
    }
  }
  return [...first, ...repeats];
}

export function researchFindings(ads: Ad[], tense: Tense = tenseOf(ads)): Finding[] {
  const dated = ads.filter((ad) => ad.status === "complete" && ranDays(ad) !== null);
  const baseline = dated.length ? dated.filter((ad) => ranDays(ad)! >= OLD_DAYS).length / dated.length : null;
  const minimumGroupSize = Math.max(5, Math.ceil(dated.length * 0.02));
  return (["format", "hook", "offer"] as const).flatMap((dimension) => {
    const ranked = summarize(ads, dimension);
    const row = ranked.find((item) => item.dated >= minimumGroupSize && item.key !== "unknown");
    if (!row) return [];
    const examples = patternExamples(ads, dimension, row.key);
    const older = examples.filter((ad) => (ranDays(ad) ?? -1) >= OLD_DAYS);
    const facets = (dimension === "format" ? ["hook", "offer"] : ["format", "proof"])
      .map((key) => {
        const counts = new Map<string, number>();
        for (const ad of older) {
          const value = labelOf(ad, key);
          if (value !== "unknown") counts.set(value, (counts.get(value) ?? 0) + 1);
        }
        const top = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
        return top ? { key, value: top[0], n: top[1], total: older.length } : null;
      })
      .filter((facet): facet is NonNullable<typeof facet> => Boolean(facet));
    const comparison =
      ranked
        .filter((item) => item.key !== row.key && item.key !== "unknown" && item.dated >= minimumGroupSize)
        .sort((a, b) => b.n - a.n)[0] ?? null;
    const still =
      tense === "ran" && row.live
        ? ` (${row.live.toLocaleString("en-US")} of the ${row.dated.toLocaleString("en-US")} are still running)`
        : "";
    const observation =
      tense === "ran"
        ? `${row.old.toLocaleString("en-US")} of its ${row.dated.toLocaleString("en-US")} dated ads ran 60 days or more${still}. The typical one ran ${Math.round(row.medianAge ?? 0)} days.`
        : `${row.old.toLocaleString("en-US")} of its ${row.dated.toLocaleString("en-US")} running ads started 60 or more days ago. The typical one has run ${Math.round(row.medianAge ?? 0)} days.`;
    const facetLine = facets.length
      ? `Most of its long-running ads use ${facets
          .map((facet) => `${title(facet.value)} as the ${facet.key} (${facet.n} of ${facet.total})`)
          .join(" and ")}.`
      : "";
    const comparisonLine =
      comparison && comparison.share !== null ? `For ${title(comparison.key)}, it's ${Math.round(comparison.share * 100)}%.` : "";
    return [
      {
        ...row,
        dimension,
        heading:
          tense === "ran"
            ? `${title(row.key)} is the ${dimension} that ran the longest`
            : `${title(row.key)} is the ${dimension} that stays live the longest`,
        observation,
        comparisonLine,
        facetLine,
        nextTest: TESTS[row.key] || `Test an original ${title(row.key).toLowerCase()} approach using your product facts and compare it with your current creative.`,
        lift: baseline && row.share !== null ? row.share / baseline : null,
        exampleIds: examples.slice(0, 4).map((ad) => ad.id),
        exampleCount: examples.length,
        minimumGroupSize,
      },
    ];
  });
}

export type Axis = { max: number; step: number; ticks: number[] };
const DAY_STEPS = [15, 30, 60, 90, 120, 180, 360, 720];

function roundStep(max: number, most: number) {
  const raw = Math.max(1, max) / most;
  const power = Math.pow(10, Math.floor(Math.log10(raw)));
  return [1, 2, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? 10 * power;
}

export function daysAxis(maxDays: number, most = 6): Axis {
  const top = Math.max(2 * OLD_DAYS, maxDays);
  const step = DAY_STEPS.find((s) => Math.ceil(top / s) <= most) ?? roundStep(top, most);
  const max = Math.ceil(top / step) * step;
  return { max, step, ticks: Array.from({ length: max / step + 1 }, (_, i) => i * step) };
}

export function adsAxis(maxAds: number, most = 5): Axis {
  const top = Math.max(4, maxAds);
  const step = Math.max(1, Math.round(roundStep(top, most)));
  const max = Math.ceil(top / step) * step;
  return { max, step, ticks: Array.from({ length: max / step + 1 }, (_, i) => i * step) };
}

export type Plot = { left: number; top: number; width: number; height: number };
export type Point = { key: string; family: Family; days: number; ads: number; old: boolean; x: number; y: number };

export function graphLayout(groups: Family[], bounds: Family[], size: { width: number; height: number }) {
  const plot: Plot = {
    left: 36,
    top: 22,
    width: Math.max(80, size.width - 36 - 12),
    height: Math.max(80, size.height - 22 - 28),
  };
  let maxDays = 0;
  let maxAds = 0;
  for (const group of bounds) {
    if (group.age === null) continue;
    maxDays = Math.max(maxDays, group.age);
    maxAds = Math.max(maxAds, group.n);
  }
  const xAxis = daysAxis(maxDays, plot.width < 360 ? 4 : 6);
  const yAxis = adsAxis(maxAds);
  const xOf = (days: number) => plot.left + (Math.min(days, xAxis.max) / xAxis.max) * plot.width;
  const yOf = (ads: number) => plot.top + plot.height - (Math.min(ads, yAxis.max) / yAxis.max) * plot.height;
  const seen = new Map<string, number>();
  const points: Point[] = [];
  for (const family of groups) {
    if (family.age === null) continue;
    const spot = `${family.age}:${family.n}`;
    const i = seen.get(spot) ?? 0;
    seen.set(spot, i + 1);
    const radius = Math.min(6, 2.2 * Math.sqrt(i));
    const angle = i * 2.39996;
    points.push({
      key: family.key,
      family,
      days: family.age,
      ads: family.n,
      old: family.age >= OLD_DAYS,
      x: xOf(family.age) + radius * Math.cos(angle),
      y: yOf(family.n) + radius * Math.sin(angle),
    });
  }
  return { plot, xAxis, yAxis, xOf, points };
}

export function marksShown(points: Point[], picture: number) {
  const CELL = 2;
  const taken = new Set<number>();
  const cells = (point: Point, size: number) => {
    const across = Math.max(1, Math.ceil(size / CELL));
    const left = Math.round((point.x - size / 2) / CELL);
    const top = Math.round((point.y - size / 2) / CELL);
    const out: number[] = [];
    for (let dx = 0; dx < across; dx++) for (let dy = 0; dy < across; dy++) out.push((left + dx) * 100_000 + (top + dy));
    return out;
  };
  const topFirst = [...points].sort((a, b) => Number(b.old) - Number(a.old) || b.ads - a.ads || b.days - a.days || a.key.localeCompare(b.key));
  const shown: Point[] = [];
  const under: Point[] = [];
  for (const point of topFirst) {
    const mine = cells(point, picture);
    if (mine.filter((cell) => !taken.has(cell)).length / mine.length < 0.5) {
      under.push(point);
      continue;
    }
    for (const cell of mine) taken.add(cell);
    shown.push(point);
  }
  return { shown: shown.reverse(), under };
}

export function readingOrder(points: Point[]) {
  return [...points].sort((a, b) => a.days - b.days || a.ads - b.ads || a.key.localeCompare(b.key));
}

export function nearestPoint(points: Point[], px: number, py: number, reach = 28) {
  let best: Point | null = null;
  let bestDistance = reach * reach;
  for (const point of points) {
    const d = (point.x - px) ** 2 + (point.y - py) ** 2;
    if (d <= bestDistance) {
      best = point;
      bestDistance = d;
    }
  }
  return best;
}

export function openingOf(ad: Ad) {
  const text = (ad.transcript || ad.text || "").trim();
  if (!text) return ad.headline || "";
  const boundary = /[!?](?=\s|$)|\.(?=\s+[A-Z]|$)|\n\s*\n/.exec(text);
  const end = boundary ? boundary.index + boundary[0].length : Math.min(text.length, 180);
  return text.slice(0, end).trim();
}

export function ranLabel(ad: Ad) {
  const age = ageDays(ad);
  if (age === null) return "No dates";
  const days = `${age} ${age === 1 ? "day" : "days"}`;
  return ad.active === false ? `Ran ${days}` : `Running ${days}`;
}

export type Batch = {
  id: string;
  name: string;
  ads: Ad[];
  tense: Tense;
  findings: Finding[];
};

export function loadDemo(): Batch {
  const labels = new Map<string, Ad["labels"]>();
  for (const row of labelsJson as RawLabel[]) {
    const bag = labels.get(row.ad_id) ?? {};
    bag[row.dimension] = { value: row.value, confidence: row.confidence };
    labels.set(row.ad_id, bag);
  }
  const ads = (adsJson as RawAd[])
    .filter((row) => row.status === "complete")
    .map((row) => ({
      id: row.id,
      position: row.position,
      brand: row.brand,
      text: row.copy ?? "",
      headline: row.headline ?? "",
      transcript: row.transcript ?? "",
      startDate: row.start_date,
      endDate: row.end_date,
      collectedAt: row.collected_at,
      active: row.active,
      family: row.family || row.id,
      status: row.status,
      url: row.url,
      frame: `/frames/${row.id}.jpg`,
      labels: labels.get(row.id) ?? {},
    }))
    .sort((a, b) => a.position - b.position);
  const run = (runsJson as { id: string; name: string }[]).find((row) => row.id === DEMO_RUN);
  const tense = tenseOf(ads);
  return {
    id: DEMO_RUN,
    name: run?.name ?? "Northwind Coaching (demo brand)",
    ads,
    tense,
    findings: researchFindings(ads, tense),
  };
}

export const LABEL_ORDER = DIMENSIONS;
