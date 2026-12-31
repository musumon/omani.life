// Writes the site's public address into index.html, once the domain is known.
//
//   node tools/set-domain.mjs myoman.example
//
// It sets the address printed on the saved image, the page's canonical address, and the full
// addresses that link previews need (og:url, og:image). Run it again if the domain changes.
// It does not touch the other places that carry the address: the hreflang links and the JSON-LD
// block in index.html, robots.txt and sitemap.xml. Change those by hand if the domain changes.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const arg = (process.argv[2] || "").trim();
const host = arg.replace(/^https?:\/\//, "").replace(/\/+$/, "");
if (!/^[a-z0-9.-]+\.[a-z]{2,}(\/[\w\-./]*)?$/i.test(host)) {
  console.error("Usage: node tools/set-domain.mjs <domain>   for example: node tools/set-domain.mjs myoman.example");
  process.exit(1);
}
const base = "https://" + host + "/";
const file = fileURLToPath(new URL("../index.html", import.meta.url));
let html = readFileSync(file, "utf8");

const setAttr = (pattern, value, what) => {
  if (!pattern.test(html)) throw new Error("index.html has no " + what + " tag");
  html = html.replace(pattern, (m, before, after) => before + value + after);
};
setAttr(/(<meta name="site-address" content=")[^"]*(")/, host.replace(/^www\./, ""), "site-address");
setAttr(/(<meta property="og:image" content=")[^"]*(")/, base + "assets/img/share.png", "og:image");

const extra = `  <link rel="canonical" href="${base}">\n  <meta property="og:url" content="${base}">\n`;
html = html.replace(/  <link rel="canonical"[^\n]*\n/, "").replace(/  <meta property="og:url"[^\n]*\n/, "");
html = html.replace(/(  <meta property="og:type"[^\n]*\n)/, "$1" + extra);

writeFileSync(file, html);
console.log("index.html now points at " + base);
