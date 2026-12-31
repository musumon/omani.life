// Builds assets/js/oman-data.js from the source boundary files.
//
//   node tools/build-map.mjs <geoBoundaries-OMN-ADM2.geojson> <ne_10m_land.geojson>
//
// Sources
//   Wilayats:  geoBoundaries OMN ADM2 (2022), https://www.geoboundaries.org/api/current/gbOpen/OMN/ADM2/
//              Data owner: Ministry of Interior, Sultanate of Oman. Publisher: NCSI. Oman Open Data License.
//   Other land: Natural Earth 1:10m land (public domain), https://www.naturalearthdata.com/
//
// Changes made to the wilayat boundaries: projected to Web Mercator, simplified to
// 18% of their vertices with shared borders kept, islands under 1.2 sq km dropped,
// and three name spellings normalised (see FIX below).
//
// Needs Node 18+ and network access the first time (npx fetches mapshaper).

import { execSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const [, , adm2Path, landPath] = process.argv;
if (!adm2Path || !landPath) {
  console.error("usage: node tools/build-map.mjs <OMN-ADM2.geojson> <ne_10m_land.geojson>");
  process.exit(1);
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const work = mkdtempSync(join(tmpdir(), "oman-map-"));
const q = (p) => `"${p.replace(/\\/g, "/")}"`;
const ms = (args) => execSync(`npx -y mapshaper@0.6 ${args}`, { cwd: work, stdio: ["ignore", "pipe", "pipe"] });

const SHEET_W = 1000; // Oman's bounding box is this many units wide; everything else follows.
const R = 6378137; // Web Mercator sphere radius used by mapshaper's +proj=merc

const GOV = {
  1: ["Muscat", "مسقط"],
  2: ["Dhofar", "ظفار"],
  3: ["Musandam", "مسندم"],
  4: ["Al Buraymi", "البريمي"],
  5: ["Ad Dakhliyah", "الداخلية"],
  6: ["Al Batinah North", "شمال الباطنة"],
  7: ["Al Batinah South", "جنوب الباطنة"],
  8: ["Ash Sharqiyah South", "جنوب الشرقية"],
  9: ["Ash Sharqiyah North", "شمال الشرقية"],
  10: ["Adh Dhahirah", "الظاهرة"],
  11: ["Al Wusta", "الوسطى"],
};

// Spelling corrections to the source names.
const FIX = {
  509: { en: "Al Jabal Al Akhdar", ar: "الجبل الأخضر" },
  803: { ar: "جعلان بني بو حسن" },
};

// ---------------------------------------------------------------- geometry
ms(
  `${q(resolve(adm2Path))} -clean ` +
    `-each "id=WilayaID,gov=GovernorateID,en=Name,ar=NAMEAR,km2=Math.round(this.area/1e6)" ` +
    `-filter-fields id,gov,en,ar,km2 -proj +proj=merc ` +
    `-simplify 18% weighted keep-shapes -filter-islands min-area=1200000 -clean ` +
    `-each "cx=this.innerX,cy=this.innerY" -o wil.geojson precision=1`
);
ms(
  `wil.geojson -dissolve gov -each "cx=this.innerX,cy=this.innerY" -o gov.geojson precision=1 ` +
    `-innerlines -o govlines.geojson precision=1`
);
ms(
  `${q(resolve(landPath))} -clip bbox=41,7,72,35 -proj +proj=merc -simplify interval=600 ` +
    `-erase wil.geojson -explode -filter "this.area > 6e7" -dissolve -o land.geojson precision=1`
);

const read = (f) => JSON.parse(readFileSync(join(work, f), "utf8"));
const wil = read("wil.geojson");
const gov = read("gov.geojson");
const govlines = read("govlines.geojson");
const land = read("land.geojson");

// ---------------------------------------------------------------- sheet transform
let minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity;
const eachPoint = (c, f) => (typeof c[0] === "number" ? f(c) : c.forEach((x) => eachPoint(x, f)));
for (const ft of wil.features)
  eachPoint(ft.geometry.coordinates, ([x, y]) => {
    if (x < minx) minx = x;
    if (x > maxx) maxx = x;
    if (y < miny) miny = y;
    if (y > maxy) maxy = y;
  });
const k = SHEET_W / (maxx - minx);
const SHEET_H = Math.round((maxy - miny) * k);
const T = ([x, y]) => [Math.round((x - minx) * k * 10), Math.round((maxy - y) * k * 10)]; // tenths of a unit

const num = (t) => {
  const neg = t < 0;
  const a = Math.abs(t);
  let s = String(Math.floor(a / 10));
  const frac = a % 10;
  if (frac) s = (s === "0" ? "" : s) + "." + frac;
  return (neg ? "-" : "") + s;
};
const join2 = (a, b) => (b[0] === "-" ? a + b : a + " " + b);

function ringPath(ring, close) {
  const pts = [];
  for (const c of ring) {
    const p = T(c);
    const last = pts[pts.length - 1];
    if (!last || last[0] !== p[0] || last[1] !== p[1]) pts.push(p);
  }
  if (close && pts.length > 1 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) pts.pop();
  if (pts.length < (close ? 3 : 2)) return "";
  let d = "M" + join2(num(pts[0][0]), num(pts[0][1])) + "l";
  let first = true;
  for (let i = 1; i < pts.length; i++) {
    const dx = num(pts[i][0] - pts[i - 1][0]);
    const dy = num(pts[i][1] - pts[i - 1][1]);
    d += first ? join2(dx, dy) : (dx[0] === "-" ? "" : " ") + join2(dx, dy);
    first = false;
  }
  return d + (close ? "z" : "");
}
const polys = (geom) => (geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates);
const polyPath = (geom) => polys(geom).map((p) => p.map((r) => ringPath(r, true)).join("")).join("");
const linePath = (geom) =>
  (geom.type === "LineString" ? [geom.coordinates] : geom.coordinates).map((l) => ringPath(l, false)).join("");
const ringArea = (ring) => {
  let a = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) a += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  return Math.abs(a / 2);
};
const r1 = (v) => Math.round(v * 10) / 10;

// ---------------------------------------------------------------- records
const wils = wil.features
  .map((ft) => {
    const p = ft.properties;
    const fix = FIX[p.id] || {};
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    eachPoint(ft.geometry.coordinates, (c) => {
      const [x, y] = T(c);
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    });
    const biggest = Math.max(...polys(ft.geometry).map((poly) => ringArea(poly[0])));
    return {
      id: p.id,
      g: p.gov,
      en: fix.en || p.en,
      ar: fix.ar || p.ar.replace(/^ولاية\s+/, ""),
      km2: p.km2,
      x: r1((p.cx - minx) * k),
      y: r1((maxy - p.cy) * k),
      s: r1(Math.sqrt(biggest) * k), // side of a square as big as the largest part, in sheet units
      b: [x0, y0, x1, y1].map((v) => Math.round(v / 10)),
      d: polyPath(ft.geometry),
    };
  })
  .sort((a, b) => a.id - b.id);

const govs = Object.keys(GOV).map((key) => {
  const id = Number(key);
  const ft = gov.features.find((f) => f.properties.gov === id);
  const mine = wils.filter((w) => w.g === id);
  return {
    id,
    en: GOV[id][0],
    ar: GOV[id][1],
    n: mine.length,
    x: r1((ft.properties.cx - minx) * k),
    y: r1((maxy - ft.properties.cy) * k),
    b: [
      Math.min(...mine.map((w) => w.b[0])),
      Math.min(...mine.map((w) => w.b[1])),
      Math.max(...mine.map((w) => w.b[2])),
      Math.max(...mine.map((w) => w.b[3])),
    ],
  };
});

const landGeoms = land.type === "GeometryCollection" ? land.geometries : land.features.map((f) => f.geometry);
const data = {
  w: SHEET_W,
  h: SHEET_H,
  proj: { R, x0: Math.round(minx), y0: Math.round(maxy), k },
  land: landGeoms.filter(Boolean).map(polyPath).join(""),
  borders: (govlines.features || govlines.geometries.map((g) => ({ geometry: g })))
    .map((f) => linePath(f.geometry))
    .join(""),
  govs,
  wils,
};

if (wils.length !== 63 || govs.some((g) => !g.n)) throw new Error(`unexpected counts: ${wils.length} wilayats`);

const header =
  "/* Oman wilayat boundaries, generated by tools/build-map.mjs. Do not edit by hand.\n" +
  " * Boundaries: Ministry of Interior, Sultanate of Oman / National Centre for Statistics and\n" +
  " * Information (NCSI), via geoBoundaries (OMN ADM2, 2022), Oman Open Data License.\n" +
  " * Changed here: projected, simplified, small islands dropped, three name spellings normalised.\n" +
  " * Other land: Natural Earth (public domain). */\n";
const outFile = join(root, "assets", "js", "oman-data.js");
mkdirSync(dirname(outFile), { recursive: true });
const body = header + "window.OMAN_MAP=" + JSON.stringify(data) + ";\n";
writeFileSync(outFile, body);
console.log(
  `wrote ${outFile}: ${(body.length / 1024).toFixed(0)} KB, sheet ${SHEET_W}x${SHEET_H}, ` +
    `${wils.length} wilayats, ${govs.length} governorates`
);
