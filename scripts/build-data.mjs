// Bundles the JSON content in /data into one script so the storefront
// opens straight from the filesystem (no server, no fetch).
// Run: node scripts/build-data.mjs
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, "data", f), "utf8"));

const bundle = {
  site: read("site.json"),
  categories: read("categories.json"),
  products: read("products.json"),
  shipping: read("shipping.json"),
  pages: read("pages.json"),
  ui: read("ui.json"),
};

fs.writeFileSync(
  path.join(root, "assets", "js", "catalog.data.js"),
  "/* generated from /data by scripts/build-data.mjs - do not edit by hand */\n" +
    "window.KASB_DATA = " + JSON.stringify(bundle, null, 1) + ";\n"
);

const counts = Object.entries(bundle).map(([k, v]) => `${k}:${Array.isArray(v) ? v.length : Object.keys(v).length}`);
console.log("bundled", counts.join(" "));
