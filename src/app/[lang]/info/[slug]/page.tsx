import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Icon } from "@/components/icons";
import { isLang, L, pageBySlug, pages, t, type Lang } from "@/lib/catalog";

type Props = { params: Promise<{ lang: string; slug: string }> };

export function generateStaticParams() {
  return [{ lang: "ar" }, { lang: "en" }].flatMap((l) => pages.map((p) => ({ ...l, slug: p.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const pg = pageBySlug(slug);
  return pg ? { title: L(pg.title, lang) } : {};
}

export default async function InfoPage({ params }: Props) {
  const { lang: raw, slug } = await params;
  if (!isLang(raw)) notFound();
  const lang = raw as Lang;
  const pg = pageBySlug(slug);
  if (!pg) notFound();
  return (
    <>
      <section className="phead"><div className="wrap"><h1>{L(pg.title, lang)}</h1></div></section>
      <section className="wrap" style={{ paddingBlock: "clamp(20px,3vw,40px)", maxWidth: 760 }}>
        {pg.blocks.map((b, i) => (
          <article key={i} data-reveal style={{ borderTop: i ? "1px solid var(--line-2)" : "none", paddingBlock: "18px", "--d": i } as React.CSSProperties}>
            <h2 style={{ fontSize: "1.05rem", marginBottom: 8 }}>{L(b.h, lang)}</h2>
            <p className="muted">{L(b.p, lang)}</p>
          </article>
        ))}
        <Link className="btn btn--line" href={`/${lang}`} style={{ marginTop: 10 }}>
          <Icon name="chev" cls="ic--sm ic--dir" />{t("page.back", lang)}
        </Link>
      </section>
    </>
  );
}
