// Randează câte un cadru din fiecare shot în out/stills/ (pentru verificare).
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const at = Number(process.argv[2] ?? 60);
const only = process.argv[3] ? process.argv[3].split(",").map(Number) : null;
const browserExecutable = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browser = await openBrowser("chrome", { browserExecutable, chromiumOptions: { gl: "angle" } });
const composition = await selectComposition({ serveUrl, id: "Explainer", puppeteerInstance: browser });
// the shots' starts, as src/timing.ts computes them from the voice lengths
const audio = JSON.parse(fs.readFileSync("src/audio.json", "utf8"));
const starts = [];
let from = 0;
audio.forEach((a, i) => {
  starts.push(from);
  from += Math.max(i === audio.length - 1 ? 90 : 66, a.frames + 4 + 14, a.hold ?? 0);
});
for (let i = 0; i < starts.length; i++) {
  if (only && !only.includes(i + 1)) continue;
  const out = `out/stills/s${String(i + 1).padStart(2, "0")}-${at}.jpg`;
  await renderStill({ composition, serveUrl, frame: starts[i] + at, output: out, imageFormat: "jpeg", jpegQuality: 70, scale: 0.5, puppeteerInstance: browser, chromiumOptions: { gl: "angle" } });
  console.log(out);
}
await browser.close({ silent: true });
