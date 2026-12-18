import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const runId = "6698e3fb-3e5b-48d9-8c1b-a2fda1a8775b";
const framesRoot = path.join(repo, "demo/storage/ad-researcher/local", runId, "frames");
const fontsRoot = path.join(repo, "src/app/fonts");

/** Whether a key is present in .env. The value is never read out of this function. */
function keySet(name: string) {
  let text = "";
  try {
    text = fs.readFileSync(path.join(repo, ".env"), "utf8");
  } catch {
    return false;
  }
  const line = text.split("\n").find((row) => row.startsWith(name + "="));
  if (!line) return false;
  const value = line.slice(name.length + 1).trim();
  return value.length > 0 && !value.startsWith("#");
}

function demoAssets(): Plugin {
  return {
    name: "adify-demo-assets",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = (req.url ?? "").split("?")[0];
        const frame = /^\/frames\/([0-9a-f-]{36})\.jpg$/.exec(url);
        if (frame) {
          const file = path.join(framesRoot, frame[1], "0.jpg");
          if (!file.startsWith(framesRoot) || !fs.existsSync(file)) {
            res.statusCode = 404;
            res.end();
            return;
          }
          res.setHeader("Content-Type", "image/jpeg");
          res.setHeader("Cache-Control", "public, max-age=3600");
          fs.createReadStream(file).pipe(res);
          return;
        }
        const font = /^\/fonts\/(Inter-(?:400|500|600))\.woff2$/.exec(url);
        if (font) {
          const file = path.join(fontsRoot, `${font[1]}.woff2`);
          if (!fs.existsSync(file)) {
            res.statusCode = 404;
            res.end();
            return;
          }
          res.setHeader("Content-Type", "font/woff2");
          res.setHeader("Cache-Control", "public, max-age=86400");
          fs.createReadStream(file).pipe(res);
          return;
        }
        if (url === "/api/setup") {
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ apify: keySet("APIFY_TOKEN"), jev: keySet("TYPESAFE_API_KEY") }));
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), demoAssets()],
  server: {
    host: "127.0.0.1",
    port: 3780,
    strictPort: true,
    fs: { allow: [repo] },
  },
});
