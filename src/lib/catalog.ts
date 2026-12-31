/* Content layer. Everything the storefront shows comes from src/data/*.json —
   no copy, price, category or policy string is hard-coded in a component. */
import siteJson from "@/data/site.json";
import categoriesJson from "@/data/categories.json";
import productsJson from "@/data/products.json";
import shippingJson from "@/data/shipping.json";
import pagesJson from "@/data/pages.json";
import uiJson from "@/data/ui.json";

export type Lang = "ar" | "en";
export type Loc = { ar: string; en: string };

export type Category = { id: string; slug: string; order: number; name: Loc; blurb: Loc; image: string };
export type Spec = { k: Loc; v: Loc };
export type Product = {
  id: string; slug: string; sku: string; categoryId: string; brand: string;
  name: Loc; tagline: Loc; description: Loc;
  price: number; compareAt?: number; stock: number; featured?: boolean;
  badge?: Loc; image: string; images?: string[]; video?: string;
  colors?: { id: string; name: Loc; hex: string }[]; specs: Spec[];
};
export type Gov = { id: string; name: Loc; fee: number };
export type Payment = { id: string; name: Loc; note: Loc; enabled: boolean };
export type PageBlock = { h: Loc; p: Loc };
export type InfoPage = { slug: string; title: Loc; blocks: PageBlock[] };

type Site = {
  brand: { name: Loc; legal: Loc; tagline: Loc };
  defaultLocale: Lang;
  locales: { code: Lang; label: string; short: string; dir: "rtl" | "ltr" }[];
  currency: { code: string; symbol: Loc };
  contact: { phone: string; whatsapp: string; email: string; hours: Loc };
  announcements: Loc[];
  promises: { n: string; title: Loc; body: Loc }[];
  footer: { about: Loc; columns: { title: Loc; links: (Loc & { href: string })[] }[]; rights: Loc };
};

export const site = siteJson as unknown as Site;
export const categories = categoriesJson as unknown as Category[];
export const products = productsJson as unknown as Product[];

/* data paths are written as repo paths ("assets/img/..."); in the Next app the
   same files are served from /public. Normalise once here. */
const asset = (p: string) => p.replace(/^assets\/img\//, "/img/");
products.forEach((p) => { p.image = asset(p.image); });
categories.forEach((c) => { c.image = asset(c.image); });
export const pages = pagesJson as unknown as InfoPage[];
export const ui = uiJson as unknown as Record<string, Loc>;
export const shipping = shippingJson as unknown as {
  policy: { freeOver: number; flat: number; etaDays: [number, number]; returnsDays: number; warrantyMonths: number };
  governorates: Gov[];
  payments: Payment[];
};

export const LANGS: Lang[] = ["ar", "en"];

export function isLang(v: string | undefined): v is Lang {
  return v === "ar" || v === "en";
}
export function dirOf(lang: Lang) { return lang === "ar" ? "rtl" : "ltr"; }
export function L(o: Loc | undefined, lang: Lang) { return o ? o[lang] || o.ar || "" : ""; }
export function t(key: string, lang: Lang, vars?: Record<string, string | number>) {
  const e = ui[key];
  let s = e ? e[lang] || e.ar || key : key;
  if (vars) for (const k of Object.keys(vars)) s = s.split(`{${k}}`).join(String(vars[k]));
  return s;
}
const nf = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
export function money(n: number) { return nf.format(n); }
export function cur(lang: Lang) { return site.currency.symbol[lang]; }
export function price(n: number, lang: Lang) { return `${money(n)} ${cur(lang)}`; }

export function catById(id: string) { return categories.find((c) => c.id === id); }
export function catBySlug(slug: string) { return categories.find((c) => c.slug === slug); }
export function bySlug(slug: string) { return products.find((p) => p.slug === slug); }
export function imgSmall(src: string) { return asset(src).replace(/\.jpg$/, "@760.jpg"); }
export function pageBySlug(slug: string) { return pages.find((p) => p.slug === slug); }
export function govById(id: string) { return shipping.governorates.find((g) => g.id === id); }
export function shipFee(subtotal: number, govId?: string) {
  if (subtotal >= shipping.policy.freeOver) return 0;
  const g = govId ? govById(govId) : undefined;
  return g ? g.fee : shipping.policy.flat;
}
export function href(lang: Lang, path = "") { return `/${lang}${path}`; }
export function featured(limit = 8) {
  const f = products.filter((p) => p.featured);
  return (f.length >= limit ? f : f.concat(products.filter((p) => !p.featured))).slice(0, limit);
}
