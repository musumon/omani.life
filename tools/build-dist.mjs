// Copies only what the live site needs into dist/, ready to upload: index.html, assets/, robots.txt
// and sitemap.xml. Design notes, review captures and the tools folder stay out of the published site.
//   node tools/build-dist.mjs
//
// The server tells browsers to keep scripts and styles for a week, so each one is linked with a
// short fingerprint of its contents (app.js?v=1a2b3c4d). A changed file gets a new address and
// every visitor loads it at once; an unchanged one stays cached.
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
cpSync(join(root, "assets"), join(dist, "assets"), { recursive: true });
for (const f of ["robots.txt", "sitemap.xml"]) cpSync(join(root, f), join(dist, f));

let html = readFileSync(join(root, "index.html"), "utf8");
for (const f of ["assets/css/app.css", "assets/js/oman-data.js", "assets/js/app.js"]) {
  const mark = '"' + f + '"';
  if (!html.includes(mark)) throw new Error("index.html does not link " + f);
  const print = createHash("sha256").update(readFileSync(join(root, f))).digest("hex").slice(0, 8);
  html = html.split(mark).join('"' + f + "?v=" + print + '"');
}
writeFileSync(join(dist, "index.html"), html);
console.log("dist/ is ready");
