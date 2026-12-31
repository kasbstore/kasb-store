"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { useCart } from "@/components/shell";
import { L, imgSmall, money, t, type Lang, type Product } from "@/lib/catalog";

export function ProductCard({ p, lang, i = 0 }: { p: Product; lang: Lang; i?: number }) {
  const { add } = useCart();
  const out = p.stock < 1;
  return (
    <article className={`pcard ${out ? "is-out" : ""}`} data-reveal style={{ "--d": i % 4 } as React.CSSProperties}>
      <Link className="pcard__media" href={`/${lang}/p/${p.slug}`} tabIndex={-1} aria-hidden="true">
        <img src={imgSmall(p.image)} alt="" loading="lazy" data-fade />
        {p.images && p.images[1] && <img className="pcard__alt" src={imgSmall(p.images[1])} alt="" loading="lazy" />}
        {p.video && <span className="pcard__vid"><i />{lang === "ar" ? "فيديو" : "Video"}</span>}
        {p.images && p.images.length > 1 && (
          <span className="pcard__dots">{p.images.map((_, k) => <i key={k} />)}</span>
        )}
        {p.badge && !out && <span className="pcard__badge"><Icon name="spark" cls="ic--sm" />{L(p.badge, lang)}</span>}
        {out && <span className="pcard__badge pcard__badge--out">{t("product.out", lang)}</span>}
      </Link>
      <div className="pcard__body">
        <span className="pcard__brand">{p.brand}</span>
        <h3 className="pcard__name"><Link href={`/${lang}/p/${p.slug}`}>{L(p.name, lang)}</Link></h3>
        <span className="pcard__tag">{L(p.tagline, lang)}</span>
        {!!p.colors?.length && (
          <span className="pcard__colors">
            {p.colors.slice(0, 4).map((c) => <i key={c.id} style={{ background: c.hex }} title={L(c.name, lang)} />)}
            {p.colors.length > 4 && <em>+{p.colors.length - 4}</em>}
          </span>
        )}
        <div className="pcard__foot">
          <span className="pcard__price">{money(p.price)}<span>{lang === "ar" ? "ج.م" : "EGP"}</span></span>
          {p.compareAt ? <s className="pcard__was">{money(p.compareAt)}</s> : null}
        </div>
      </div>
      {!out && (
        <button className="pcard__quick" onClick={() => add(p.slug)} aria-label={`${t("product.add", lang)} — ${L(p.name, lang)}`}>
          <Icon name="plus" cls="ic--sm" /><span>{t("product.add", lang)}</span>
        </button>
      )}
    </article>
  );
}

export function Gallery({ p, lang, out }: { p: Product; lang: Lang; out: boolean }) {
  const shots = [p.image, ...(p.images || [])];
  const [i, setI] = useState(0);
  const [vid, setVid] = useState(false);
  return (
    <>
      <div className="pdp__frame" data-reveal="clip">
        {vid && p.video ? (
          <video src={p.video} poster={p.image} autoPlay muted loop playsInline controls preload="metadata" />
        ) : (
          <img src={imgSmall(shots[i])} alt={L(p.name, lang)} data-fade />
        )}
        {p.badge && !out && <span className="pcard__badge"><Icon name="spark" cls="ic--sm" />{L(p.badge, lang)}</span>}
      </div>
      <div className="gal">
        {shots.map((s, k) => (
          <button key={k} className={`gal__thumb ${!vid && k === i ? "is-on" : ""}`} onClick={() => { setVid(false); setI(k); }} aria-label={`${k + 1}`}>
            <img src={imgSmall(s)} alt="" loading="lazy" />
          </button>
        ))}
        {p.video && (
          <button className={`gal__thumb gal__thumb--vid ${vid ? "is-on" : ""}`} onClick={() => setVid(true)}>
            <i /><span>{lang === "ar" ? "فيديو" : "Video"}</span>
          </button>
        )}
      </div>
    </>
  );
}

export function BuyPanel({ p, lang }: { p: Product; lang: Lang }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const out = p.stock < 1;
  return (
    <div className="buy">
      <div className="stepper">
        <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="−"><Icon name="minus" cls="ic--sm" /></button>
        <span>{qty}</span>
        <button onClick={() => setQty(Math.min(p.stock || 1, qty + 1))} aria-label="+"><Icon name="plus" cls="ic--sm" /></button>
      </div>
      <button className="btn btn--gold" onClick={() => add(p.slug, qty)} disabled={out}>
        {out ? t("product.out", lang) : t("product.add", lang)}<Icon name="arrow" cls="ic--sm ic--dir" />
      </button>
    </div>
  );
}
