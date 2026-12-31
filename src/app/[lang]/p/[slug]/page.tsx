import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Icon } from "@/components/icons";
import { BuyPanel, ProductCard } from "@/components/product";
import {
  bySlug, catById, isLang, L, money, price, products, shipping, t, type Lang,
} from "@/lib/catalog";

type Props = { params: Promise<{ lang: string; slug: string }> };

export function generateStaticParams() {
  return [{ lang: "ar" }, { lang: "en" }].flatMap((l) => products.map((p) => ({ ...l, slug: p.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const p = bySlug(slug);
  return p ? { title: L(p.name, lang), description: L(p.description, lang) } : {};
}

export default async function ProductPage({ params }: Props) {
  const { lang: raw, slug } = await params;
  if (!isLang(raw)) notFound();
  const lang = raw as Lang;
  const p = bySlug(slug);
  if (!p) notFound();
  const cat = catById(p.categoryId);
  const out = p.stock < 1;
  const related = products.filter((x) => x.categoryId === p.categoryId && x.id !== p.id).slice(0, 3);
  if (related.length < 3) {
    for (const x of products) {
      if (related.length >= 3) break;
      if (x.id !== p.id && !related.includes(x)) related.push(x);
    }
  }
  const stockLine = out
    ? <span className="stock stock--out">{t("product.out", lang)}</span>
    : p.stock <= 5
      ? <span className="stock stock--low">{t("product.low", lang, { n: p.stock })}</span>
      : <span className="stock stock--in">{t("product.in", lang)}</span>;

  return (
    <>
      <div className="wrap">
        <div className="phead" style={{ borderBottom: 0, paddingBottom: 0 }}>
          <nav className="crumbs">
            <Link href={`/${lang}`}>{t("common.home", lang)}</Link><span>/</span>
            {cat && <><Link href={`/${lang}/c/${cat.slug}`}>{L(cat.name, lang)}</Link><span>/</span></>}
            <b>{L(p.name, lang)}</b>
          </nav>
        </div>
      </div>

      <section className="wrap pdp">
        <div className="pdp__media">
          <div className="pdp__frame" data-reveal="clip">
            <img src={p.image} alt={L(p.name, lang)} data-fade />
            {p.badge && !out && <span className="pcard__badge"><Icon name="spark" cls="ic--sm" />{L(p.badge, lang)}</span>}
          </div>
          <div className="pdp__notes">
            <span><Icon name="truck" />{t("product.deliveryBody", lang, { free: price(shipping.policy.freeOver, lang) })}</span>
            <span><Icon name="shield" />{t("product.warrantyBody", lang)}</span>
            <span><Icon name="swap" />{t("product.returnsBody", lang)}</span>
          </div>
        </div>

        <div className="pdp__info">
          <span className="tech tech--plain">{p.brand} · {p.sku}</span>
          <h1 data-reveal>{L(p.name, lang)}</h1>
          <p className="pdp__tag">{L(p.tagline, lang)}</p>
          <div className="price">
            <b>{money(p.price)}</b><span>{lang === "ar" ? "ج.م" : "EGP"}</span>
            {p.compareAt && <s>{money(p.compareAt)}</s>}
            {p.compareAt && <em>{t("product.save", lang, { n: price(p.compareAt - p.price, lang) })}</em>}
          </div>
          {stockLine}
          <BuyPanel p={p} lang={lang} />

          <dl className="specs">
            {p.specs.map((s, i) => (
              <div className="specs__row" key={i}><dt>{L(s.k, lang)}</dt><dd>{L(s.v, lang)}</dd></div>
            ))}
            <div className="specs__row"><dt>{t("product.sku", lang)}</dt><dd className="num">{p.sku}</dd></div>
          </dl>

          <div className="about">
            <h2>{t("product.desc", lang)}</h2>
            <p>{L(p.description, lang)}</p>
          </div>
        </div>
      </section>

      <section className="sec sec--tight">
        <div className="wrap">
          <div className="sechead">
            <span className="sechead__idx">— {t("product.related", lang)}</span>
            <div className="sechead__row"><h2>{t("product.related", lang)}</h2></div>
          </div>
          <div className="pgrid pgrid--4">
            {related.map((r, i) => <ProductCard key={r.id} p={r} lang={lang} i={i} />)}
          </div>
        </div>
      </section>
    </>
  );
}
