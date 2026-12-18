/**
 * GET /api/runs — batches, newest first. Thin adapter over the domain.
 */
import { adsFromDemo, longevityOf, NORTHWIND_RUN_ID, parseDemoTables } from "../../../domain/src/demo";
import { demoTables } from "../../demo-tables";

type PagesContext = { request: Request };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

export async function onRequestGet(_context: PagesContext) {
  const tables = parseDemoTables(demoTables);
  const ads = adsFromDemo(tables.ads, tables.labels);
  const longevity = longevityOf(ads);
  const runs = tables.runs.map((run) => ({
    id: run.id,
    name: run.name,
    source: run.source,
    status: run.status,
    ads: tables.ads.filter((ad) => ad.run_id === run.id).length,
    old: run.id === NORTHWIND_RUN_ID ? longevity.old : 0,
  }));
  return json({ runs });
}
