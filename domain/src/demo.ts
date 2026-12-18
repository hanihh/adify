/**
 * Parse the committed Northwind demo JSON and turn it into the ads the
 * findings and the graph read. No fs: the adapter hands the already-loaded
 * records in.
 */
import { Schema } from "effect";
import { families, type LabAd } from "./core";
import { researchFindings } from "./findings";
import { graphLayout, OLD_DAYS } from "./graph";
import { DIMENSIONS, type Dimension, type Labels } from "./schema";
import { DemoUnreadable } from "./errors";

export const NORTHWIND_RUN_ID = "6698e3fb-3e5b-48d9-8c1b-a2fda1a8775b";

const RunRow = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  source: Schema.String,
  status: Schema.String,
  brand: Schema.optionalKey(Schema.Unknown),
});

const AdRow = Schema.Struct({
  id: Schema.String,
  run_id: Schema.String,
  brand: Schema.String,
  copy: Schema.String,
  headline: Schema.optionalKey(Schema.NullOr(Schema.String)),
  transcript: Schema.optionalKey(Schema.String),
  start_date: Schema.NullOr(Schema.String),
  end_date: Schema.optionalKey(Schema.NullOr(Schema.String)),
  collected_at: Schema.NullOr(Schema.String),
  active: Schema.NullOr(Schema.Boolean),
  url: Schema.optionalKey(Schema.NullOr(Schema.String)),
  image_url: Schema.optionalKey(Schema.NullOr(Schema.String)),
  kind: Schema.String,
  family: Schema.String,
  source: Schema.String,
  status: Schema.String,
  frames: Schema.optionalKey(Schema.Unknown),
});

const LabelRow = Schema.Struct({
  ad_id: Schema.String,
  dimension: Schema.String,
  value: Schema.String,
  confidence: Schema.Number,
});

export type DemoRun = typeof RunRow.Type;
export type DemoAdRow = typeof AdRow.Type;
export type DemoLabelRow = typeof LabelRow.Type;

const decodeRuns = Schema.decodeUnknownSync(Schema.Array(RunRow));
const decodeAds = Schema.decodeUnknownSync(Schema.Array(AdRow));
const decodeLabels = Schema.decodeUnknownSync(Schema.Array(LabelRow));

export function parseDemoTables(input: { runs: unknown; ads: unknown; labels: unknown }) {
  try {
    return {
      runs: decodeRuns(input.runs),
      ads: decodeAds(input.ads),
      labels: decodeLabels(input.labels),
    };
  } catch {
    throw new DemoUnreadable({ message: "The demo batch could not be read." });
  }
}

const asKind = (kind: string): LabAd["kind"] => (kind === "video" || kind === "image" || kind === "text" ? kind : "image");
const asStatus = (status: string): LabAd["status"] =>
  status === "pending" || status === "processing" || status === "complete" || status === "failed" ? status : "complete";

function labelsOf(rows: readonly DemoLabelRow[]): Labels | null {
  if (!rows.length) return null;
  const labels: Labels = {};
  for (const row of rows) {
    if ((DIMENSIONS as readonly string[]).includes(row.dimension))
      labels[row.dimension as Dimension] = { value: row.value, confidence: row.confidence };
  }
  return labels;
}

/** Demo rows as the bench reads them. Frame URLs point at the Pages frame route. */
export function adsFromDemo(ads: readonly DemoAdRow[], labels: readonly DemoLabelRow[]): LabAd[] {
  const byAd = new Map<string, DemoLabelRow[]>();
  for (const row of labels) {
    const list = byAd.get(row.ad_id) ?? [];
    list.push(row);
    byAd.set(row.ad_id, list);
  }
  return ads.map((row) => ({
    id: row.id,
    brand: row.brand,
    text: row.copy,
    headline: row.headline ?? undefined,
    transcript: row.transcript,
    startDate: row.start_date,
    endDate: row.end_date ?? null,
    collectedAt: row.collected_at,
    active: row.active,
    url: row.url ?? null,
    imageUrl: `/api/runs/${row.run_id}/frame/${row.id}`,
    kind: asKind(row.kind),
    family: row.family,
    source: row.source,
    status: asStatus(row.status),
    labels: row.status === "complete" ? labelsOf(byAd.get(row.id) ?? []) : null,
  }));
}

export type Longevity = {
  creatives: number;
  old: number;
  young: number;
  undated: number;
};

/**
 * How many creatives sit at or past OLD_DAYS on the graph. A creative's days
 * are its middle dated ad's, the same figure the graph plots.
 */
export function longevityOf(ads: readonly LabAd[]): Longevity {
  const groups = families([...ads]);
  const layout = graphLayout(groups, groups, { width: 560, height: 320 });
  return {
    creatives: groups.length,
    old: layout.old,
    young: layout.points.length - layout.old,
    undated: layout.undated,
  };
}

export function analyseAds(ads: readonly LabAd[]) {
  const longevity = longevityOf(ads);
  return {
    findings: researchFindings([...ads]),
    longevity,
    oldDays: OLD_DAYS,
  };
}
