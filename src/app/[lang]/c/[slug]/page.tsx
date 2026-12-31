import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Icon } from "@/components/icons";
import { ProductCard } from "@/components/product";
import { catBySlug, categories, isLang, L, products, t, type Lang } from "@/lib/catalog";

type Props = { params: Promise<{ lang: string; slug: string }>; searchParams: Promise<{ brand?: string; sort?: string }> };

export function generateStaticParams() {
  return [{ lang: "ar" }, { lang: "en" }].flatMap((l) => [{ ...l, slug: "all" }, ...categories.map((c) => ({ ...l, slug: c.slug }))]);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const cat = catBySlug(slug);
  return { title: cat ? L(cat.name, lang) : t("nav.all", lang) };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { lang: raw, slug } = await params;
  const sp = await searchParams;
  if (!isLang(raw)) notFound();
  const lang = raw as Lang;
  const cat = slug === "all" ? undefined : catBySlug(slug);
  if (slug !== "all" && !cat) notFound();

  const all = products.filter((p) => !cat || p.categoryId === cat.id);
  const brands = Array.from(new Set(all.map((p) => p.brand)));
  const brand = sp.brand && brands.includes(sp.brand) ? sp.brand : "all";
  const sort = sp.sort || "recommended";
  const shown = all
    .filter((p) => brand === "all" || p.brand === brand)
    .sort((a, b) => {
      if (sort === "priceAsc") return a.price - b.price;
      if (sort === "priceDesc") return b.price - a.price;
      if (sort === "name") return L(a.name, lang).localeCompare(L(b.name, lang), lang);
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || a.price - b.price;
    });

  const base = `/${lang}/c/${slug}`;
  const qs = (patch: Record<string, string>) => {
    const u = new URLSearchParams();
    const next = { brand, sort, ...patch };
    Object.entries(next).forEach(([k, v]) => { if (v && v !== "all" && !(k === "sort" && v === "recommended")) u.set(k, v); });
    const s = u.toString();
    return s ? `${base}?${s}` : base;
  };

  return (
    <>
      <section className="phead">
        <div className="wrap">
          <nav className="crumbs">
            <Link href={`/${lang}`}>{t("common.home", lang)}</Link><span>/</span>
            {cat && <><Link href={`/${lang}/c/all`}>{t("nav.all", lang)}</Link><span>/</span></>}
            <b>{cat ? L(cat.name, lang) : t("nav.all", lang)}</b>
          </nav>
          <h1 data-reveal>{cat ? L(cat.name, lang) : t("nav.all", lang)}</h1>
          <p data-reveal style={{ "--d": 1 } as React.CSSProperties}>{cat ? L(cat.blurb, lang) : t("cat.allSub", lang)}</p>
        </div>
      </section>

      <div className="wrap">
        <div className="toolbar">
          <div className="chips">
            <span className="tech tech--plain" style={{ marginInlineEnd: 6 }}>{t("filter.brand", lang)}</span>
            <Link className={`chip ${brand === "all" ? "is-on" : ""}`} href={qs({ brand: "all" })}>{t("filter.all", lang)}</Link>
            {brands.map((b) => (
              <Link key={b} className={`chip ${brand === b ? "is-on" : ""}`} href={qs({ brand: b })}>{b}</Link>
            ))}
          </div>
          <div className="toolbar__right">
            <span className="count">{t("cat.count", lang, { n: shown.length })}</span>
            <span className="chips" style={{ gap: 4 }}>
              {["recommended", "priceAsc", "priceDesc", "name"].map((s2) => (
                <Link key={s2} className={`chip ${sort === s2 ? "is-on" : ""}`} href={qs({ sort: s2 })}>{t(`sort.${s2}`, lang)}</Link>
              ))}
            </span>
          </div>
        </div>
      </div>

      <section className="wrap listing">
        {shown.length ? (
          <div className="pgrid">
            {shown.map((p, i) => <ProductCard key={p.id} p={p} lang={lang} i={i} />)}
          </div>
        ) : (
          <div className="empty">
            <h2>{t("cat.empty.title", lang)}</h2>
            <p>{t("cat.empty.body", lang)}</p>
            <Link className="btn" href={base}>{t("filter.clear", lang)}</Link>
          </div>
        )}
      </section>
    </>
  );
}
