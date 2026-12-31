import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CategoryBrowser } from "@/components/browser";
import { catBySlug, categories, isLang, L, products, t, type Lang } from "@/lib/catalog";

type Props = { params: Promise<{ lang: string; slug: string }> };

export function generateStaticParams() {
  return [{ lang: "ar" }, { lang: "en" }].flatMap((l) => [{ ...l, slug: "all" }, ...categories.map((c) => ({ ...l, slug: c.slug }))]);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const cat = catBySlug(slug);
  return { title: cat ? L(cat.name, lang) : t("nav.all", lang) };
}

export default async function CategoryPage({ params }: Props) {
  const { lang: raw, slug } = await params;
  if (!isLang(raw)) notFound();
  const lang = raw as Lang;
  const cat = slug === "all" ? undefined : catBySlug(slug);
  if (slug !== "all" && !cat) notFound();
  const list = products.filter((p) => !cat || p.categoryId === cat.id);

  return (
    <>
      <section className="phead">
        <div className="wrap">
          <nav className="crumbs">
            <Link href={`/${lang}/`}>{t("common.home", lang)}</Link><span>/</span>
            {cat && <><Link href={`/${lang}/c/all/`}>{t("nav.all", lang)}</Link><span>/</span></>}
            <b>{cat ? L(cat.name, lang) : t("nav.all", lang)}</b>
          </nav>
          <h1 data-reveal>{cat ? L(cat.name, lang) : t("nav.all", lang)}</h1>
          <p data-reveal style={{ "--d": 1 } as React.CSSProperties}>{cat ? L(cat.blurb, lang) : t("cat.allSub", lang)}</p>
        </div>
      </section>
      <div className="wrap listing">
        <CategoryBrowser lang={lang} list={list} base={`/${lang}/c/${slug}`} />
      </div>
    </>
  );
}
