"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { EmptyArt } from "@/components/art";
import { useCart } from "@/components/shell";
import {
  L, bySlug, cur, govById, imgSmall, money, price, shipFee, shipping, t, type Lang,
} from "@/lib/catalog";

export function CartView({ lang }: { lang: Lang }) {
  const { items, setQty, remove, subtotal } = useCart();
  const lines = Object.entries(items).map(([slug, qty]) => ({ p: bySlug(slug)!, qty })).filter((l) => l.p);
  const fee = shipFee(subtotal);
  const free = subtotal >= shipping.policy.freeOver;
  const remain = Math.max(0, shipping.policy.freeOver - subtotal);

  if (!lines.length) {
    return (
      <section className="wrap">
        <div className="empty">
          <EmptyArt />
          <h2>{t("cart.empty.title", lang)}</h2>
          <p>{t("cart.empty.body", lang)}</p>
          <Link className="btn btn--gold" href={`/${lang}/c/all`}>{t("cart.empty.cta", lang)}<Icon name="arrow" cls="ic--sm ic--dir" /></Link>
        </div>
      </section>
    );
  }

  return (
    <section className="wrap cartpg">
      <div>
        {lines.map((l) => (
          <div className="cl" key={l.p.slug}>
            <Link className="cl__img" href={`/${lang}/p/${l.p.slug}`}>
              <img src={imgSmall(l.p.image)} alt={L(l.p.name, lang)} />
            </Link>
            <div className="cl__body">
              <Link className="cl__name" href={`/${lang}/p/${l.p.slug}`}>{L(l.p.name, lang)}</Link>
              <span className="cl__meta">{l.p.brand} · {L(l.p.tagline, lang)}</span>
              <div className="cl__row">
                <div className="stepper stepper--sm">
                  <button onClick={() => setQty(l.p.slug, l.qty - 1)} aria-label="−"><Icon name="minus" cls="ic--sm" /></button>
                  <span>{l.qty}</span>
                  <button onClick={() => setQty(l.p.slug, l.qty + 1)} aria-label="+"><Icon name="plus" cls="ic--sm" /></button>
                </div>
                <button className="linkish" onClick={() => remove(l.p.slug)}>{t("cart.remove", lang)}</button>
                <span className="cl__price">{price(l.p.price * l.qty, lang)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <aside className="summary sticky">
        <h3>{t("checkout.summary", lang)}</h3>
        <div className="sumline"><span>{t("cart.subtotal", lang)}</span><b>{price(subtotal, lang)}</b></div>
        <div className="sumline"><span>{t("cart.shipping", lang)}</span><b>{fee === 0 ? t("cart.free", lang) : price(fee, lang)}</b></div>
        <div className="sumline sumline--big"><span>{t("cart.total", lang)}</span><b>{price(subtotal + fee, lang)}</b></div>
        <p className={`summary__note ${free ? "ok" : ""}`}>
          {free ? t("cart.freeDone", lang) : t("cart.freeHint", lang, { n: price(remain, lang) })}
        </p>
        <Link className="btn btn--gold btn--wide" href={`/${lang}/checkout`}>{t("cart.checkout", lang)}<Icon name="arrow" cls="ic--sm ic--dir" /></Link>
        <Link className="btn btn--line btn--wide" href={`/${lang}/c/all`}>{t("cart.continue", lang)}</Link>
      </aside>
    </section>
  );
}

type Order = {
  id: string; at: string; name: string; phone: string; email?: string;
  gov: string; address: string; notes?: string; pay: string;
  ship: number; total: number;
  items: { slug: string; name: string; price: number; qty: number; img: string }[];
};
const ORDERS = "kasb.orders.v2";

export function CheckoutView({ lang }: { lang: Lang }) {
  const { items, subtotal, clear } = useCart();
  const router = useRouter();
  const [gov, setGov] = useState("cairo");
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const lines = Object.entries(items).map(([slug, qty]) => ({ p: bySlug(slug)!, qty })).filter((l) => l.p);
  const fee = shipFee(subtotal, gov);

  useEffect(() => {
    if (!lines.length && !sending) router.replace(`/${lang}/cart`);
  }, [lines.length, sending, router, lang]);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const data = {
      name: String(f.get("name") || "").trim(),
      phone: String(f.get("phone") || "").replace(/[\s-]/g, ""),
      email: String(f.get("email") || "").trim(),
      gov: String(f.get("gov") || ""),
      address: String(f.get("address") || "").trim(),
      notes: String(f.get("notes") || "").trim(),
      pay: String(f.get("pay") || "cod"),
    };
    const next: Record<string, string> = {};
    if (data.name.length < 3) next.name = t("checkout.errName", lang);
    if (!/^01[0125]\d{8}$/.test(data.phone)) next.phone = t("checkout.errPhone", lang);
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) next.email = t("checkout.errEmail", lang);
    if (!data.gov) next.gov = t("checkout.errGov", lang);
    if (data.address.length < 10) next.address = t("checkout.errAddr", lang);
    setErrs(next);
    if (Object.keys(next).length) {
      const first = document.querySelector<HTMLElement>(".fld.is-err input, .fld.is-err select, .fld.is-err textarea");
      first?.focus();
      return;
    }
    const id = `KASB-${Date.now().toString(36).slice(-6).toUpperCase()}`;
    const order: Order = {
      id, at: new Date().toISOString(), ...data,
      ship: fee, total: subtotal + fee,
      items: lines.map((l) => ({ slug: l.p.slug, name: L(l.p.name, lang), price: l.p.price, qty: l.qty, img: imgSmall(l.p.image) })),
    };
    try {
      const all = JSON.parse(localStorage.getItem(ORDERS) || "[]") as Order[];
      localStorage.setItem(ORDERS, JSON.stringify([order, ...all].slice(0, 20)));
    } catch { /* private mode */ }
    setSending(true);
    clear();
    router.push(`/${lang}/order/?id=${id}`);
  };

  const field = (k: string) => ({ className: `fld ${errs[k] ? "is-err" : ""}` });

  return (
    <section className="wrap co">
      <form onSubmit={submit} noValidate>
        <fieldset className="fs">
          <legend><i>01</i>{t("checkout.contact", lang)}</legend>
          <div {...field("name")}>
            <label htmlFor="f-name">{t("checkout.name", lang)}</label>
            <input id="f-name" name="name" autoComplete="name" />
            {errs.name && <em className="err">{errs.name}</em>}
          </div>
          <div {...field("phone")}>
            <label htmlFor="f-phone">{t("checkout.phone", lang)}</label>
            <input id="f-phone" name="phone" inputMode="tel" autoComplete="tel" placeholder="01xxxxxxxxx" dir="ltr" />
            {errs.phone && <em className="err">{errs.phone}</em>}
          </div>
          <div {...field("email")}>
            <label htmlFor="f-email">{t("checkout.email", lang)} ({t("checkout.optional", lang)})</label>
            <input id="f-email" name="email" type="email" autoComplete="email" dir="ltr" />
            {errs.email && <em className="err">{errs.email}</em>}
          </div>
        </fieldset>

        <fieldset className="fs">
          <legend><i>02</i>{t("checkout.addressTitle", lang)}</legend>
          <div {...field("gov")}>
            <label htmlFor="f-gov">{t("checkout.governorate", lang)}</label>
            <select id="f-gov" name="gov" value={gov} onChange={(e) => setGov(e.target.value)}>
              {shipping.governorates.map((g) => (
                <option key={g.id} value={g.id}>{L(g.name, lang)} — {money(g.fee)} {cur(lang)}</option>
              ))}
            </select>
          </div>
          <div {...field("address")}>
            <label htmlFor="f-addr">{t("checkout.address", lang)}</label>
            <textarea id="f-addr" name="address" rows={2} />
            {errs.address && <em className="err">{errs.address}</em>}
          </div>
          <div className="fld">
            <label htmlFor="f-notes">{t("checkout.notes", lang)} ({t("checkout.optional", lang)})</label>
            <textarea id="f-notes" name="notes" rows={2} />
          </div>
        </fieldset>

        <fieldset className="fs">
          <legend><i>03</i>{t("checkout.payment", lang)}</legend>
          <div className="radios">
            {shipping.payments.map((pm) => (
              <label className={`radio ${pm.enabled ? "" : "is-off"}`} key={pm.id}>
                <input type="radio" name="pay" value={pm.id} defaultChecked={pm.id === "cod"} disabled={!pm.enabled} />
                <span><b>{L(pm.name, lang)}</b><em>{L(pm.note, lang)}</em></span>
              </label>
            ))}
          </div>
        </fieldset>

        <p className="demo">{t("checkout.demo", lang)}</p>
        <button className="btn btn--gold btn--wide" type="submit" style={{ marginTop: 18 }}>
          {t("checkout.place", lang)}<Icon name="check" cls="ic--sm" />
        </button>
      </form>

      <aside className="summary sticky">
        <h3>{t("checkout.summary", lang)}</h3>
        <div className="sumitems">
          {lines.map((l) => (
            <div className="sumitem" key={l.p.slug}>
              <img src={imgSmall(l.p.image)} alt="" />
              <span>{L(l.p.name, lang)}<em>×{l.qty}</em></span>
              <b>{money(l.p.price * l.qty)}</b>
            </div>
          ))}
        </div>
        <div className="sumline"><span>{t("cart.subtotal", lang)}</span><b>{price(subtotal, lang)}</b></div>
        <div className="sumline"><span>{t("cart.shipping", lang)}</span><b>{fee === 0 ? t("cart.free", lang) : price(fee, lang)}</b></div>
        <div className="sumline sumline--big"><span>{t("cart.total", lang)}</span><b>{price(subtotal + fee, lang)}</b></div>
      </aside>
    </section>
  );
}

export function OrderView({ lang }: { lang: Lang }) {
  const id = useSearchParams()?.get("id") || "";
  const [order, setOrder] = useState<Order | null | undefined>(undefined);
  useEffect(() => {
    try {
      const all = JSON.parse(localStorage.getItem(ORDERS) || "[]") as Order[];
      setOrder(all.find((o) => o.id === id) || null);
    } catch { setOrder(null); }
  }, [id]);

  if (order === undefined) return <section className="wrap orderpg"><p className="muted">…</p></section>;
  if (order === null) {
    return (
      <section className="wrap orderpg">
        <div className="empty">
          <EmptyArt />
          <h2>{t("common.notFound.title", lang)}</h2>
          <p>{t("common.notFound.body", lang)}</p>
          <Link className="btn btn--gold" href={`/${lang}`}>{t("common.home", lang)}</Link>
        </div>
      </section>
    );
  }
  const gov = govById(order.gov);
  const pay = shipping.payments.find((p) => p.id === order.pay);
  return (
    <section className="wrap orderpg">
      <div className="ordercard">
        <span className="tickmark"><Icon name="check" /></span>
        <h1>{t("order.title", lang)}</h1>
        <p className="ordno">{t("order.number", lang)}: <b>{order.id}</b></p>
        <p>{t("order.thanks", lang, { name: order.name.split(" ")[0], phone: order.phone })}</p>
        <div className="ordgrid">
          <div>
            <h4>{t("order.summary", lang)}</h4>
            <div className="sumitems">
              {order.items.map((it) => (
                <div className="sumitem" key={it.slug}>
                  <img src={it.img} alt="" />
                  <span>{it.name}<em>×{it.qty}</em></span>
                  <b>{money(it.price * it.qty)}</b>
                </div>
              ))}
            </div>
            <div className="sumline" style={{ marginTop: 12 }}><span>{t("cart.shipping", lang)}</span><b>{order.ship === 0 ? t("cart.free", lang) : price(order.ship, lang)}</b></div>
            <div className="sumline sumline--big"><span>{t("cart.total", lang)}</span><b>{price(order.total, lang)}</b></div>
          </div>
          <div>
            <h4>{t("order.deliverTo", lang)}</h4>
            <p>{order.name}<br />{order.address}<br />{gov ? L(gov.name, lang) : ""}</p>
            <h4 style={{ marginTop: 14 }}>{t("order.payment", lang)}</h4>
            <p>{pay ? L(pay.name, lang) : ""}</p>
            <h4 style={{ marginTop: 14 }}>{t("order.eta", lang)}</h4>
            <p>{t("order.etaValue", lang)}</p>
          </div>
        </div>
        <p className="demo">{t("order.demo", lang)}</p>
        <Link className="btn btn--line" href={`/${lang}/c/all`} style={{ justifySelf: "start" }}>
          {t("order.continue", lang)}<Icon name="arrow" cls="ic--sm ic--dir" />
        </Link>
      </div>
    </section>
  );
}
