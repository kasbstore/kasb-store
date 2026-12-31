import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product";
import { catById, isLang, L, products, t, type Lang } from "@/lib/catalog";

export default async function SearchPage({
  params, searchParams,
}: { params: Promise<{ lang: string }>; searchParams: Promise<{ q?: string }> }) {
  const { lang: raw } = await params;
  const { q = "" } = await searchParams;
  if (!isLang(raw)) notFound();
  const lang = raw as Lang;
  const needle = q.trim().toLowerCase();
  const list = !needle ? [] : products.filter((p) => {
    const cat = catById(p.categoryId);
    const hay = [L(p.name, lang), p.name.ar, p.name.en, p.brand, p.sku, L(p.tagline, lang), L(p.description, lang), cat ? L(cat.name, lang) : ""]
      .join(" ").toLowerCase();
    return hay.includes(needle);
  });

  return (
    <>
      <section className="phead">
        <div className="wrap">
          <span className="tech">{t("search.title", lang)}</span>
          <h1>{q ? <>&laquo;{q}&raquo;</> : t("search.placeholder", lang)}</h1>
          <p>{needle ? `${list.length} ${t("search.count", lang)}` : t("search.placeholder", lang)}</p>
        </div>
      </section>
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
