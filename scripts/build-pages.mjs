/* Build the static export for GitHub Pages (served from /kasb-store/).
   Steps: next build with the base path, copy out/ to docs/, rewrite absolute
   asset paths that Next leaves un-prefixed for files in public/, then write the
   root redirect and .nojekyll. Run from the repo root: `node scripts/build-pages.mjs`. */
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BASE = "/kasb-store";
const ROOT = process.cwd();
const OUT = path.join(ROOT, "out");
const DOCS = path.join(ROOT, "docs");

execSync("npx next build", { stdio: "inherit", env: { ...process.env, PAGES_BASE: BASE } });

fs.rmSync(DOCS, { recursive: true, force: true });
fs.cpSync(OUT, DOCS, { recursive: true });

const exts = new Set([".html", ".css", ".js", ".txt", ".json", ".xml"]);
const pairs = [
  ['"/img/', `"${BASE}/img/`],
  ['"/brand/', `"${BASE}/brand/`],
  ['"/fonts/', `"${BASE}/fonts/`],
  ['"/illus/', `"${BASE}/illus/`],
  ["url(/fonts/", `url(${BASE}/fonts/`],
  ["url('/fonts/", `url('${BASE}/fonts/`],
  ['url("/fonts/', `url("${BASE}/fonts/`],
  ["url(/brand/", `url(${BASE}/brand/`],
  ["url('/brand/", `url('${BASE}/brand/`],
  ['url("/brand/', `url("${BASE}/brand/`],
  ["url(/illus/", `url(${BASE}/illus/`],
  ["url(/img/", `url(${BASE}/img/`],
];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) { walk(p); continue; }
    if (!exts.has(path.extname(entry.name))) continue;
    const src = fs.readFileSync(p, "utf8");
    let out = src;
    for (const [from, to] of pairs) out = out.split(from).join(to);
    if (out !== src) fs.writeFileSync(p, out);
  }
}
walk(DOCS);

fs.writeFileSync(path.join(DOCS, ".nojekyll"), "");
fs.writeFileSync(path.join(DOCS, "index.html"), `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<title>كسب</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="https://kasbstore.github.io${BASE}/ar/">
<meta http-equiv="refresh" content="0; url=${BASE}/ar/">
<script>location.replace('${BASE}/ar/');</script>
</head>
<body><a href="${BASE}/ar/">كسب</a></body>
</html>
`);
console.log("docs/ written from out/ with the " + BASE + " base path");
