import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { ProductCard } from "@/components/product";
import { CategoryArt } from "@/components/catart";
import { HeroSlider } from "@/components/heroSlider";
import extra from "@/data/home-extra.json";
import {
  bySlug, categories, cur, featured, imgSmall, isLang, L, money, products, shipping, site, t, type Lang,
} from "@/lib/catalog";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  if (!isLang(raw)) notFound();
  const lang = raw as Lang;

  const hero = bySlug("sona-studio-anc") || products[0];
  const heroCat = categories.find((c) => c.id === hero.categoryId);
  const picks = featured(8);
  const offers = products.filter((p) => p.compareAt).slice(0, 4);
  const [head, ...tail] = t("home.title", lang).split(/[،,]/);
  const slideFor = (cat: string) =>
    products.find((p) => p.categoryId === cat && p.featured) || products.find((p) => p.categoryId === cat) || products[0];
  const heroSlides = ["phones", "laptops", "screens", "audio"].map((cat) => {
    const p = slideFor(cat);
    const c = categories.find((x) => x.id === cat);
    return { img: imgSmall(p.image), name: L(p.name, lang), cat: c ? L(c.name, lang) : "" };
  });

  const facts = [
    { icon: "truck", txt: t("home.fact1", lang) },
    { icon: "shield", txt: t("home.fact2", lang) },
    { icon: "swap", txt: t("home.fact3", lang) },
  ];

  return (
    <>
      <HeroSlider slides={heroSlides}>
        <span className="tech" data-reveal="fade">{t("home.eyebrow", lang)}</span>
        <h1 className="hero__title" data-reveal>
          {head.trim()}{" "}
          <span className="out">{tail.join("،").trim()}</span>
        </h1>
        <p className="hero__lede" data-reveal style={{ "--d": 1 } as React.CSSProperties}>{t("home.sub", lang)}</p>
        <div className="hero__actions" data-reveal style={{ "--d": 2 } as React.CSSProperties}>
          <Link className="btn btn--gold" href={`/${lang}/c/all`}>
            {t("home.cta", lang)}<Icon name="arrow" cls="ic--sm ic--dir" />
          </Link>
          <Link className="btn" href={`/${lang}/c/${categories[0].slug}`}>{t("home.cta2", lang)}</Link>
        </div>
        <ul className="hero__facts" data-reveal style={{ "--d": 3 } as React.CSSProperties}>
          {facts.map((f) => (
            <li className="hero__fact" key={f.txt}>
              <Icon name={f.icon} /><span>{f.txt}</span>
            </li>
          ))}
        </ul>
      </HeroSlider>

      <div className="ticker" aria-hidden="true">
        <div className="ticker__track">
          {[0, 1].map((k) => (
            <div className="ticker__set" key={k}>
              {site.announcements.map((a, i) => <span className="ticker__item" key={i}>{L(a, lang)}</span>)}
            </div>
          ))}
        </div>
      </div>

      <section className="sec" id="cats">
        <div className="wrap">
          <div className="sechead">
            <span className="sechead__idx">01 / {t("nav.categories", lang)}</span>
            <div className="sechead__row">
              <h2 data-reveal>{t("home.cats.title", lang)}</h2>
              <Link className="sechead__link" href={`/${lang}/c/all`}>{t("home.all", lang)}<Icon name="arrow" cls="ic--sm ic--dir" /></Link>
            </div>
            <p data-reveal style={{ "--d": 1 } as React.CSSProperties}>{t("home.cats.sub", lang)}</p>
          </div>
          <div className="catrail">
            {categories.map((c, i) => (
              <Link className="catcard" href={`/${lang}/c/${c.slug}`} key={c.id} data-reveal style={{ "--d": i } as React.CSSProperties}>
                <span className="catcard__img">
                  <span className="catcard__art"><CategoryArt id={c.id} /></span>
                  <span className="catcard__num">{String(i + 1).padStart(2, "0")}</span>
                </span>
                <span className="catcard__body">
                  <b>{L(c.name, lang)}</b>
                  <em>{L(c.blurb, lang)}</em>
                  <Icon name="arrow" cls="catcard__go ic--sm ic--dir" />
                </span>
              </Link>
            ))}
          </div>

        </div>
      </section>

      <section className="sec sec--tight" id="offers">
        <div className="wrap">
          <div className="sechead">
            <span className="sechead__idx">02 / {L(extra.offers.kicker, lang)}</span>
            <div className="sechead__row">
              <h2 data-reveal>{L(extra.offers.title, lang)}</h2>
            </div>
          </div>
          <div className="pgrid pgrid--4">
            {offers.map((p, i) => <ProductCard key={p.id} p={p} lang={lang} i={i} />)}
          </div>
        </div>
      </section>

      <section className="sec sec--tight">
        <div className="wrap">
          <div className="sechead">
            <span className="sechead__idx">03 / {t("home.featured.title", lang)}</span>
            <div className="sechead__row">
              <h2 data-reveal>{t("home.featured.title", lang)}</h2>
              <Link className="sechead__link" href={`/${lang}/c/all`}>{t("home.all", lang)}<Icon name="arrow" cls="ic--sm ic--dir" /></Link>
            </div>
            <p data-reveal style={{ "--d": 1 } as React.CSSProperties}>{t("home.featured.sub", lang)}</p>
          </div>
          <div className="pgrid pgrid--4">
            {picks.map((p, i) => <ProductCard key={p.id} p={p} lang={lang} i={i} />)}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sechead">
            <span className="sechead__idx">04 / {t("home.guide.kicker", lang)}</span>
            <div className="sechead__row"><h2 data-reveal>{t("home.guide.title", lang)}</h2></div>
            <p data-reveal style={{ "--d": 1 } as React.CSSProperties}>{t("home.guide.body", lang)}</p>
          </div>
          <div className="guide">
            {[1, 2, 3, 4].map((n) => (
              <div className="guide__item" key={n} data-reveal style={{ "--d": n } as React.CSSProperties}>
                <span className="guide__num">{t(`home.guide.${n}.n`, lang)}</span>
                <h3>{t(`home.guide.${n}.t`, lang)}</h3>
                <p>{t(`home.guide.${n}.b`, lang)}</p>
              </div>
            ))}
          </div>
          <Link className="btn btn--line" href={`/${lang}/c/all`}>{t("home.guide.cta", lang)}<Icon name="arrow" cls="ic--sm ic--dir" /></Link>
        </div>
      </section>

      <section className="sec sec--tight" id="how">
        <div className="wrap">
          <div className="sechead">
            <span className="sechead__idx">05 / {L(extra.how.kicker, lang)}</span>
            <div className="sechead__row"><h2 data-reveal>{L(extra.how.title, lang)}</h2></div>
          </div>
          <div className="guide" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            {extra.how.steps.map((st, i) => (
              <div className="guide__item" key={st.n} data-reveal style={{ "--d": i } as React.CSSProperties}>
                <span className="guide__num">{st.n}</span>
                <h3>{L(st.t, lang)}</h3>
                <p>{L(st.b, lang)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec sec--tight" id="faq">
        <div className="wrap">
          <div className="sechead">
            <span className="sechead__idx">06 / {L(extra.faq.kicker, lang)}</span>
            <div className="sechead__row"><h2 data-reveal>{L(extra.faq.title, lang)}</h2></div>
          </div>
          {extra.faq.items.map((it) => (
            <details className="faq" key={it.q.ar}>
              <summary>{L(it.q, lang)}</summary>
              <p>{L(it.a, lang)}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="sec sec--tight" id="reviews">
        <div className="wrap">
          <div className="sechead">
            <span className="sechead__idx">07 / {L(extra.reviews.kicker, lang)}</span>
            <div className="sechead__row"><h2 data-reveal>{L(extra.reviews.title, lang)}</h2></div>
          </div>
          <div className="guide" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
            {extra.reviews.names.map((n, i) => (
              <div className="guide__item" key={i} data-reveal style={{ "--d": i } as React.CSSProperties}>
                <span className="demo">{L(extra.reviews.tag, lang)}</span>
                <p>{L(extra.reviews.body, lang)}</p>
                <h3>{L(n, lang)}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec sec--tight" id="whatsapp">
        <div className="wrap wa">
          <div>
            <h2>{L(extra.wa.title, lang)}</h2>
            <p>{L(extra.wa.body, lang)}</p>
          </div>
          <span className="btn btn--gold">{L(extra.wa.cta, lang)}</span>
        </div>
      </section>

    </>
  );
}
