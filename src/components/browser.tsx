"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/product";
import { catById, L, products as allProducts, t, type Lang, type Product } from "@/lib/catalog";

const SORTS = ["recommended", "priceAsc", "priceDesc", "name"] as const;

export function CategoryBrowser({ lang, list, base }: { lang: Lang; list: Product[]; base: string }) {
  const [brand, setBrand] = useState("all");
  const [sort, setSort] = useState<(typeof SORTS)[number]>("recommended");
  const brands = useMemo(() => Array.from(new Set(list.map((p) => p.brand))), [list]);
  const shown = useMemo(() => {
    const f = list.filter((p) => brand === "all" || p.brand === brand);
    return f.sort((a, b) => {
      if (sort === "priceAsc") return a.price - b.price;
      if (sort === "priceDesc") return b.price - a.price;
      if (sort === "name") return L(a.name, lang).localeCompare(L(b.name, lang), lang);
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || a.price - b.price;
    });
  }, [list, brand, sort, lang]);

  return (
    <>
      <div className="toolbar">
        <div className="chips">
          <span className="tech tech--plain" style={{ marginInlineEnd: 6 }}>{t("filter.brand", lang)}</span>
          <button className={`chip ${brand === "all" ? "is-on" : ""}`} onClick={() => setBrand("all")}>{t("filter.all", lang)}</button>
          {brands.map((b) => (
            <button key={b} className={`chip ${brand === b ? "is-on" : ""}`} onClick={() => setBrand(b)}>{b}</button>
          ))}
        </div>
        <div className="toolbar__right">
          <span className="count">{t("cat.count", lang, { n: shown.length })}</span>
          <label className="sortsel">
            <span className="sr-only">{t("cat.sort", lang)}</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as (typeof SORTS)[number])}>
              {SORTS.map((s) => <option key={s} value={s}>{t(`sort.${s}`, lang)}</option>)}
            </select>
          </label>
        </div>
      </div>
      {shown.length ? (
        <div className="pgrid">{shown.map((p, i) => <ProductCard key={p.id} p={p} lang={lang} i={i} />)}</div>
      ) : (
        <div className="empty">
          <h2>{t("cat.empty.title", lang)}</h2>
          <p>{t("cat.empty.body", lang)}</p>
          <button className="btn" onClick={() => setBrand("all")}>{t("filter.clear", lang)}</button>
        </div>
      )}
    </>
  );
}

export function SearchResults({ lang }: { lang: Lang }) {
  const sp = useSearchParams();
  const q = (sp?.get("q") || "").trim();
  const needle = q.toLowerCase();
  const list = useMemo(() => {
    if (!needle) return [];
    return allProducts.filter((p) => {
      const cat = catById(p.categoryId);
      const hay = [L(p.name, lang), p.name.ar, p.name.en, p.brand, p.sku, L(p.tagline, lang), L(p.description, lang), cat ? L(cat.name, lang) : ""]
        .join(" ").toLowerCase();
      return hay.includes(needle);
    });
  }, [needle, lang]);

  return (
    <>
      <div className="phead">
        <div className="wrap">
          <span className="tech">{t("search.title", lang)}</span>
          <h1>{q ? <>&laquo;{q}&raquo;</> : t("search.placeholder", lang)}</h1>
          <p>{needle ? `${list.length} ${t("search.count", lang)}` : t("search.placeholder", lang)}</p>
        </div>
      </div>
      <section className="wrap searchres listing">
        {list.length ? (
          <div className="pgrid">{list.map((p, i) => <ProductCard key={p.id} p={p} lang={lang} i={i} />)}</div>
        ) : (
          <div className="empty">
            <h2>{t("search.empty.title", lang)}</h2>
            <p>{t("search.empty.body", lang)}</p>
          </div>
        )}
      </section>
    </>
  );
}
