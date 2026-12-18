/**
 * GET /api/runs/:id — one batch, ads, labels, findings, and the 60-day count.
 * Thin adapter over the domain Findings service.
 */
import { adsFromDemo, parseDemoTables } from "../../../domain/src/demo";
import { BatchNotFound } from "../../../domain/src/errors";
import { runFindings } from "../../../domain/src/findings-service";
import { demoTables } from "../../demo-tables";

type PagesContext = { params: { id?: string | string[] } };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

export async function onRequestGet(context: PagesContext) {
  const id = Array.isArray(context.params.id) ? context.params.id[0] : context.params.id;
  const tables = parseDemoTables(demoTables);
  const run = tables.runs.find((row) => row.id === id);
  if (!run) {
    const missing = new BatchNotFound({ message: "That batch isn't there any more.", runId: id ?? "" });
    return json({ error: missing.message, _tag: missing._tag }, 404);
  }
  const ads = adsFromDemo(
    tables.ads.filter((ad) => ad.run_id === run.id),
    tables.labels,
  );
  const analysed = await runFindings(ads);
  return json({
    run: { id: run.id, name: run.name, source: run.source, status: run.status, brand: run.brand ?? null },
    ads,
    labels: tables.labels.filter((label) => ads.some((ad) => ad.id === label.ad_id)),
    findings: analysed.findings,
    longevity: analysed.longevity,
    oldDays: analysed.oldDays,
  });
}
