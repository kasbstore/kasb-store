import Link from "next/link";
import { notFound } from "next/navigation";
import { GridBg, Seal, SpeakerArt } from "@/components/art";
import { CategoryArt } from "@/components/catart";
import { Icon } from "@/components/icons";
import { ProductCard } from "@/components/product";
import {
  bySlug, categories, featured, isLang, L, money, products, shipping, site, t, type Lang,
} from "@/lib/catalog";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  if (!isLang(raw)) notFound();
  const lang = raw as Lang;

  const hero = bySlug("sona-studio-anc") || products[0];
  const heroCat = categories.find((c) => c.id === hero.categoryId);
  const picks = featured(8);
  const [head, ...tail] = t("home.title", lang).split(/[،,]/);
  const facts = [
    { icon: "truck", txt: t("home.fact1", lang) },
    { icon: "shield", txt: t("home.fact2", lang) },
    { icon: "swap", txt: t("home.fact3", lang) },
  ];

  return (
    <>
      <section className="hero">
        <div className="hero__bg" aria-hidden="true"><GridBg /></div>
        <div className="wrap hero__grid">
          <div>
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
            <a className="hero__scroll" href="#cats" data-reveal="fade" style={{ "--d": 4 } as React.CSSProperties}>
              <i /><span>{lang === "ar" ? "اتفرج تحت" : "Scroll"}</span>
            </a>
          </div>

          <div className="hero__media" data-reveal="right">
            <div className="hero__outline" aria-hidden="true" />
            <Link className="hero__frame" href={`/${lang}/p/${hero.slug}`}>
              <img src={hero.image} alt={L(hero.name, lang)} data-fade />
              <span className="hero__chip">
                <span>
                  <em>{hero.brand}</em>
                  <b>{money(hero.price)} {lang === "ar" ? "ج.م" : "EGP"}</b>
                </span>
                <Icon name="arrow" cls="ic--sm ic--dir" />
              </span>
            </Link>
            <span className="hero__seal" aria-hidden="true"><Seal /></span>
          </div>
        </div>
      </section>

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

      <section className="sec sec--tight">
        <div className="wrap">
          <div className="sechead">
            <span className="sechead__idx">02 / {t("home.featured.title", lang)}</span>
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

      <section className="sec sec--ink">
        <div className="wrap band">
          <div>
            <span className="tech" style={{ color: "var(--gold-2)" }}>03 / {t("home.band.kicker", lang)}</span>
            <h2 style={{ marginTop: 14 }} data-reveal>{t("home.band.title", lang)}</h2>
            <p data-reveal style={{ "--d": 1 } as React.CSSProperties}>{t("home.band.body", lang)}</p>
            <div className="paychips" data-reveal style={{ "--d": 2 } as React.CSSProperties}>
              {shipping.payments.filter((pm) => pm.enabled).map((pm) => (
                <span className="paychip" key={pm.id}><Icon name={pm.id === "cod" ? "truck" : pm.id === "card" ? "card" : pm.id === "wallet" ? "phone" : "clock"} cls="ic--sm" />{L(pm.name, lang)}</span>
              ))}
            </div>
            <Link className="btn btn--cream" href={`/${lang}/info/payment/`} data-reveal style={{ "--d": 3 } as React.CSSProperties}>
              {t("home.band.cta", lang)}<Icon name="arrow" cls="ic--sm ic--dir" />
            </Link>
          </div>
          <div className="band__art" data-reveal="right"><SpeakerArt /></div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sechead">
            <span className="sechead__idx">04 / {t("home.promise.title", lang)}</span>
            <div className="sechead__row"><h2 data-reveal>{t("home.promise.title", lang)}</h2></div>
          </div>
          <div className="promises">
            {site.promises.map((p, i) => (
              <div className="promise" key={p.n} data-reveal style={{ "--d": i } as React.CSSProperties}>
                <span className="promise__num">{p.n}</span>
                <h3>{L(p.title, lang)}</h3>
                <p>{L(p.body, lang)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sechead">
            <span className="sechead__idx">05 / {t("promo.title", lang)}</span>
            <div className="sechead__row"><h2 data-reveal>{t("promo.title", lang)}</h2></div>
          </div>
          <div className="promoband" data-reveal>
            <video className="promoband__vid" src="/brand/promo.mp4" poster="/brand/promo-poster.png" autoPlay muted loop playsInline controls preload="metadata" />
            <div className="promoband__meta">
              <p>{t("promo.body", lang)}</p>
              <a className="btn" href="/brand/promo.mp4" download>{t("promo.download", lang)}</a>
            </div>
          </div>
        </div>
      </section>

    </>
  );
}
