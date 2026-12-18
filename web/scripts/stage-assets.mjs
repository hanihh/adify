// Copies the demo frames and the UI fonts into Vite's public folder
// so a Pages build serves the same pictures the local bench shows.
import { cpSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repo = path.resolve(web, "..");
const runId = "6698e3fb-3e5b-48d9-8c1b-a2fda1a8775b";
const frames = path.join(repo, "demo/storage/ad-researcher/local", runId, "frames");
const outFrames = path.join(web, "public/frames");
const outFonts = path.join(web, "public/fonts");

mkdirSync(outFrames, { recursive: true });
mkdirSync(outFonts, { recursive: true });

for (const id of readdirSync(frames)) {
  const file = path.join(frames, id, "0.jpg");
  cpSync(file, path.join(outFrames, `${id}.jpg`));
}

for (const name of ["Inter-400.woff2", "Inter-500.woff2", "Inter-600.woff2"]) {
  cpSync(path.join(repo, "src/app/fonts", name), path.join(outFonts, name));
}
