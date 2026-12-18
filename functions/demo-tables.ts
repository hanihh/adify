/**
 * The committed Northwind tables, imported so a Function can hand them to the
 * domain. The domain itself does not read files.
 */
import ads from "../demo/db/ad_researcher_ads.json";
import labels from "../demo/db/ad_researcher_labels.json";
import runs from "../demo/db/ad_researcher_runs.json";

export const demoTables = { runs, ads, labels };
