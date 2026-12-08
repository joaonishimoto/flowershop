// The delivery map (MapLibre) runs its tile work in a web worker. The worker
// file is served from /public so the browser can load it, at the same version
// as the library installed.
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const dist = path.dirname(require.resolve("maplibre-gl/package.json"));
mkdirSync("public", { recursive: true });
copyFileSync(path.join(dist, "dist/maplibre-gl-worker.mjs"), "public/maplibre-gl-worker.mjs");
