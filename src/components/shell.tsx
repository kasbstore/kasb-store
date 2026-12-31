"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode,
} from "react";
import { Icon } from "@/components/icons";
import { Mark } from "@/components/art";
import { L, bySlug, categories, cur, imgSmall, money, price, shipFee, shipping, site, t, type Lang } from "@/lib/catalog";

/* ------------------------------------------------------------------ cart */
type CartMap = Record<string, number>;
type CartCtx = {
  items: CartMap; count: number; subtotal: number;
  add: (slug: string, qty?: number) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
  open: boolean; setOpen: (v: boolean) => void;
  notify: (msg: string) => void;
  lang: Lang;
};
const Ctx = createContext<CartCtx | null>(null);
export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside provider");
  return c;
}
const LS = "kasb.cart.v2";

export function CartProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const [items, setItems] = useState<CartMap>({});
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS);
      if (raw) setItems(JSON.parse(raw) || {});
    } catch { /* first visit */ }
  }, []);

  const persist = useCallback((next: CartMap) => {
    setItems(next);
    try { localStorage.setItem(LS, JSON.stringify(next)); } catch { /* private mode */ }
  }, []);

  const notify = useCallback((m: string) => {
    setMsg(m);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(null), 2800);
  }, []);

  const add = useCallback((slug: string, qty = 1) => {
    const p = bySlug(slug);
    if (!p || p.stock < 1) return;
    const next = { ...items };
    next[slug] = Math.min((next[slug] || 0) + qty, p.stock);
    persist(next);
    setOpen(true);
  }, [items, persist]);

  const setQty = useCallback((slug: string, qty: number) => {
    const p = bySlug(slug);
    if (!p) return;
    const next = { ...items };
    const q = Math.max(0, Math.min(qty, p.stock));
    if (q === 0) delete next[slug]; else next[slug] = q;
    persist(next);
  }, [items, persist]);

  const remove = useCallback((slug: string) => {
    const next = { ...items };
    delete next[slug];
    persist(next);
  }, [items, persist]);

  const clear = useCallback(() => persist({}), [persist]);

  const count = useMemo(() => Object.values(items).reduce((a, b) => a + b, 0), [items]);
  const subtotal = useMemo(
    () => Object.entries(items).reduce((a, [slug, qty]) => a + (bySlug(slug)?.price || 0) * qty, 0),
    [items],
  );

  const value: CartCtx = { items, count, subtotal, add, setQty, remove, clear, open, setOpen, notify, lang };
  return (
    <Ctx.Provider value={value}>
      {children}
      <CartDrawer />
      <div className={`toast ${msg ? "is-on" : ""}`} role="status" aria-live="polite">
        <Icon name="check" />
        <span>{msg || ""}</span>
      </div>
    </Ctx.Provider>
  );
}

/* ------------------------------------------------------------------ drawer */
function CartDrawer() {
  const { items, open, setOpen, subtotal, setQty, remove, lang } = useCart();
  const lines = Object.entries(items).map(([slug, qty]) => ({ p: bySlug(slug)!, qty })).filter((l) => l.p);
  const fee = shipFee(subtotal);
  const free = subtotal >= shipping.policy.freeOver;
  const remain = Math.max(0, shipping.policy.freeOver - subtotal);
  const pct = Math.min(100, (subtotal / shipping.policy.freeOver) * 100);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [setOpen]);

  return (
    <>
      <div className={`scrim ${open ? "is-on" : ""}`} onClick={() => setOpen(false)} aria-hidden={!open} />
      <aside className={`drawer ${open ? "is-open" : ""}`} aria-label={t("cart.title", lang)} aria-hidden={!open}>
        <header className="drawer__head">
          <span className="drawer__title"><Icon name="cart" cls="ic--sm" />{t("cart.title", lang)}</span>
          <button className="ib" onClick={() => setOpen(false)} aria-label={t("nav.close", lang)}><Icon name="close" /></button>
        </header>
        <div className="drawer__body">
          {lines.length === 0 ? (
            <div className="empty" style={{ paddingBlock: "34px" }}>
              <h2 style={{ fontSize: "1.15rem" }}>{t("cart.empty.title", lang)}</h2>
              <p>{t("cart.empty.body", lang)}</p>
              <Link className="btn btn--gold" href={`/${lang}/c/all`} onClick={() => setOpen(false)}>
                {t("cart.empty.cta", lang)}<Icon name="arrow" cls="ic--sm ic--dir" />
              </Link>
            </div>
          ) : (
            <>
              <div className="shipbar">
                <div className="shipbar__track"><div className="shipbar__fill" style={{ width: `${pct}%` }} /></div>
                <span className="shipbar__txt">
                  {free ? t("cart.freeDone", lang) : t("cart.freeHint", lang, { n: price(remain, lang) })}
                </span>
              </div>
              {lines.map((l) => (
                <div className="dline" key={l.p.slug}>
                  <Link className="dline__img" href={`/${lang}/p/${l.p.slug}`} onClick={() => setOpen(false)}>
                    <img src={imgSmall(l.p.image)} alt={L(l.p.name, lang)} loading="lazy" />
                  </Link>
                  <div>
                    <Link className="dline__name" href={`/${lang}/p/${l.p.slug}`} onClick={() => setOpen(false)}>{L(l.p.name, lang)}</Link>
                    <div className="dline__meta">{L(l.p.tagline, lang)}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6 }}>
                      <div className="stepper stepper--sm">
                        <button onClick={() => setQty(l.p.slug, l.qty - 1)} aria-label="-"><Icon name="minus" cls="ic--sm" /></button>
                        <span>{l.qty}</span>
                        <button onClick={() => setQty(l.p.slug, l.qty + 1)} aria-label="+"><Icon name="plus" cls="ic--sm" /></button>
                      </div>
                      <button className="dline__x" onClick={() => remove(l.p.slug)}>{t("cart.remove", lang)}</button>
                    </div>
                  </div>
                  <span className="dline__price">{money(l.p.price * l.qty)}</span>
                </div>
              ))}
            </>
          )}
        </div>
        {lines.length > 0 && (
          <footer className="drawer__foot">
            <div className="sumline"><span>{t("cart.subtotal", lang)}</span><b>{price(subtotal, lang)}</b></div>
            <div className="sumline"><span>{t("cart.shipping", lang)}</span><b>{fee === 0 ? t("cart.free", lang) : price(fee, lang)}</b></div>
            <div className="sumline sumline--big"><span>{t("cart.total", lang)}</span><b>{price(subtotal + fee, lang)}</b></div>
            <Link className="btn btn--gold btn--wide" href={`/${lang}/checkout`} onClick={() => setOpen(false)}>
              {t("cart.checkout", lang)}<Icon name="arrow" cls="ic--sm ic--dir" />
            </Link>
            <Link className="btn btn--line btn--wide" href={`/${lang}/cart`} onClick={() => setOpen(false)}>{t("cart.continue", lang)}</Link>
          </footer>
        )}
      </aside>
    </>
  );
}

/* ------------------------------------------------------------------ motion */
export function MotionRoot() {
  const path = usePathname();
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [path]);

  useEffect(() => {
    const imgs = Array.from(document.querySelectorAll<HTMLImageElement>("img[data-fade]"));
    imgs.forEach((img) => {
      if (img.complete) img.classList.add("is-loaded");
      else img.addEventListener("load", () => img.classList.add("is-loaded"), { once: true });
    });
  }, [path]);

  return null;
}

/* ------------------------------------------------------------------ header */
export function Header({ lang }: { lang: Lang }) {
  const { count, setOpen } = useCart();
  const path = usePathname() || `/${lang}`;
  const [stuck, setStuck] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const other: Lang = lang === "ar" ? "en" : "ar";

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      setStuck(h.scrollTop > 12);
      h.style.setProperty("--p", `${Math.min(100, (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) * 100)}%`);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { if (search) setTimeout(() => inputRef.current?.focus(), 60); }, [search]);
  useEffect(() => { setMenu(false); setSearch(false); }, [path]);

  const nav = categories.slice(0, 4);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(false);
    router.push(`/${lang}/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <>
      <div className="ann">
        <div className="ann__track">
          {[0, 1].map((k) => (
            <div className="ann__set" key={k} aria-hidden={k === 1}>
              {site.announcements.map((a, i) => <span className="ann__item" key={i}>{L(a, lang)}</span>)}
            </div>
          ))}
        </div>
      </div>

      <header className={`hdr ${stuck ? "is-stuck" : ""}`}>
        <div className="wrap hdr__in">
          <Link className="brand" href={`/${lang}`} aria-label={L(site.brand.name, lang)}>
            <img className="brand__icon" src="/brand/icon-light.svg" alt="" />
            <span className="brand__word">{lang === "ar" ? L(site.brand.name, lang) : "KASB"}</span>
            <span className="brand__coin" aria-hidden="true" />
          </Link>

          <nav className="nav" aria-label={t("nav.categories", lang)}>
            {nav.map((c) => (
              <Link key={c.id} className={`nav__link ${path.includes(`/c/${c.slug}`) ? "is-on" : ""}`} href={`/${lang}/c/${c.slug}`}>
                {L(c.name, lang)}
              </Link>
            ))}
            <Link className="nav__link" href={`/${lang}/c/all`}>{t("nav.all", lang)}</Link>
          </nav>

          <div className="hdr__act">
            <button className="ib" onClick={() => setSearch(true)} aria-label={t("search.label", lang)}><Icon name="search" /></button>
            <Link className="ib only-wide" href={`/${lang}/account/`} aria-label={t("header.account", lang)}><Icon name="user" /></Link>
            <Link className="ib ib--lang" href={`/${other}${path.replace(/^\/(ar|en)/, "")}`} aria-label={t("header.lang", lang)}>
              {other === "ar" ? "ع" : "EN"}
            </Link>
            <button className={`cartbtn ${count ? "" : "is-zero"}`} onClick={() => setOpen(true)} aria-label={t("a11y.openCart", lang)}>
              <Icon name="cart" cls="ic--sm" /><span className="cartbtn__n">{count}</span>
            </button>
            <button className="ib only-mobile" onClick={() => setMenu(true)} aria-label={t("nav.menu", lang)}><Icon name="menu" /></button>
          </div>
        </div>
        <div className="hdr__progress"><i style={{ width: "var(--p, 0%)" }} /></div>
      </header>

      {/* search */}
      <div className={`searchp ${search ? "is-open" : ""}`} role="dialog" aria-modal="true" aria-label={t("search.title", lang)}>
        <div className="wrap searchp__in">
          <form onSubmit={submit}>
            <Icon name="search" cls="ic--lg" />
            <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search.placeholder", lang)} aria-label={t("search.label", lang)} />
            <button type="button" className="ib" onClick={() => setSearch(false)} aria-label={t("nav.close", lang)}><Icon name="close" /></button>
          </form>
          <div className="searchp__hint">
            {categories.slice(0, 5).map((c) => (
              <Link key={c.id} className="chip" href={`/${lang}/c/${c.slug}`} onClick={() => setSearch(false)}>{L(c.name, lang)}</Link>
            ))}
          </div>
        </div>
      </div>

      {/* mobile nav */}
      <div className={`mnav ${menu ? "is-open" : ""}`} aria-hidden={!menu}>
        <div className="mnav__top">
          <span className="brand__word" style={{ color: "var(--cream)" }}>{L(site.brand.name, lang)}</span>
          <button className="ib" onClick={() => setMenu(false)} aria-label={t("nav.close", lang)}><Icon name="close" /></button>
        </div>
        <nav className="mnav__list">
          {categories.map((c, i) => (
            <Link key={c.id} className="mnav__link" style={{ "--i": i } as CSSProperties} href={`/${lang}/c/${c.slug}`} onClick={() => setMenu(false)}>
              {L(c.name, lang)}<em>{String(i + 1).padStart(2, "0")}</em>
            </Link>
          ))}
          <Link className="mnav__link" style={{ "--i": categories.length } as CSSProperties} href={`/${lang}/c/all`} onClick={() => setMenu(false)}>
            {t("nav.all", lang)}<em>—</em>
          </Link>
        </nav>
        <div className="mnav__foot">
          <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`}><Icon name="phone" cls="ic--sm" />{site.contact.phone}</a>
          <a href={`mailto:${site.contact.email}`}><Icon name="mail" cls="ic--sm" />{site.contact.email}</a>
          <span>{L(site.contact.hours, lang)}</span>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ footer */
export function Footer({ lang }: { lang: Lang }) {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr__top">
          <div>
            <div className="ftr__mark">
              <Mark />
              <span className="brand__word">{lang === "ar" ? L(site.brand.name, lang) : "KASB"}</span>
              <span className="brand__coin" aria-hidden="true" />
            </div>
            <p className="ftr__tag">{L(site.footer.about, lang)}</p>
          </div>
          <div className="ftr__cols">
            {site.footer.columns.map((col, i) => (
              <div className="ftr__col" key={i}>
                <h4>{L(col.title, lang)}</h4>
                {col.links.map((l, j) => <Link key={j} href={`/${lang}${l.href.replace(/^#/, "")}`}>{L(l, lang)}</Link>)}
              </div>
            ))}
            <div className="ftr__col">
              <h4>{t("footer.contact", lang)}</h4>
              <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`}><span className="num">{site.contact.phone}</span></a>
              <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
              <p>{L(site.contact.hours, lang)}</p>
            </div>
          </div>
        </div>
        <div className="ftr__base">
          <span>© {new Date().getFullYear()} {L(site.brand.legal, lang)} — {t("footer.rights", lang)}</span>
          <span className="paytags">
            {shipping.payments.filter((p) => p.enabled).map((p) => <em key={p.id}>{L(p.name, lang)}</em>)}
          </span>
        </div>
      </div>
    </footer>
  );
}

export { cur };
