"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { Mark } from "@/components/art";
import { L, govById, money, price, shipping, t, type Lang } from "@/lib/catalog";

export type Account = { name: string; email: string; phone: string };
export type StoredOrder = {
  id: string; at: string; name: string; phone: string; email?: string; gov: string;
  address: string; pay: string; ship: number; total: number;
  items: { slug: string; name: string; price: number; qty: number; img: string }[];
};

const ACC = "kasb.account.v1";
const ORD = "kasb.orders.v2";

export function readAccount(): Account | null {
  try { const raw = localStorage.getItem(ACC); return raw ? (JSON.parse(raw) as Account) : null; } catch { return null; }
}
export function writeAccount(a: Account | null) {
  try { if (a) localStorage.setItem(ACC, JSON.stringify(a)); else localStorage.removeItem(ACC); } catch { /* private mode */ }
}
export function readOrders(): StoredOrder[] {
  try { return JSON.parse(localStorage.getItem(ORD) || "[]") as StoredOrder[]; } catch { return []; }
}
export function useAccount() {
  const [acc, setAcc] = useState<Account | null | undefined>(undefined);
  useEffect(() => { setAcc(readAccount()); }, []);
  const save = (a: Account | null) => { writeAccount(a); setAcc(a); };
  return { acc, save };
}

function AuthShell({ lang, title, lede, children, foot }: {
  lang: Lang; title: string; lede?: string; children: React.ReactNode; foot?: React.ReactNode;
}) {
  return (
    <section className="wrap auth">
      <div className="auth__panel" aria-hidden="true">
        <Mark anim cls="auth__mark" />
        <p className="auth__quote">{L(shipping.policy ? { ar: "أجهزة مختارة، بضمان، وتوصيل لكل مصر.", en: "Selected devices, with warranty, delivered across Egypt." } : { ar: "", en: "" }, lang)}</p>
        <div className="auth__rule" />
        <ul className="auth__list">
          <li><Icon name="truck" cls="ic--sm" />{t("home.fact1", lang)}</li>
          <li><Icon name="shield" cls="ic--sm" />{t("home.fact2", lang)}</li>
          <li><Icon name="swap" cls="ic--sm" />{t("home.fact3", lang)}</li>
        </ul>
      </div>
      <div className="auth__form">
        <span className="tech">{L({ ar: "الحساب", en: "Account" }, lang)}</span>
        <h1>{title}</h1>
        {lede && <p className="auth__lede">{lede}</p>}
        {children}
        {foot && <div className="auth__foot">{foot}</div>}
      </div>
    </section>
  );
}

export function SignIn({ lang }: { lang: Lang }) {
  const router = useRouter();
  const { save } = useAccount();
  const [err, setErr] = useState<string | null>(null);
  const [show, setShow] = useState(false);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") || "").trim().toLowerCase();
    const password = String(f.get("password") || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return setErr(t("auth.errEmail", lang));
    if (password.length < 8) return setErr(t("auth.errPassword", lang));
    const existing = readAccount();
    if (existing && existing.email.toLowerCase() !== email) return setErr(t("auth.errCredentials", lang));
    const acc: Account = existing && existing.email.toLowerCase() === email
      ? existing
      : { name: email.split("@")[0], email, phone: "" };
    save(acc);
    router.push(`/${lang}/account/`);
  };

  return (
    <AuthShell lang={lang} title={t("auth.signin.title", lang)} lede={t("auth.demo", lang)}
      foot={<>{t("auth.noAccount", lang)} <Link href={`/${lang}/signup/`}>{t("auth.signup.title", lang)}</Link></>}>
      <form className="fs auth__fields" onSubmit={submit} noValidate>
        <div className="fld">
          <label htmlFor="si-email">{t("auth.email", lang)}</label>
          <input id="si-email" name="email" type="email" dir="ltr" autoComplete="email" />
        </div>
        <div className="fld">
          <label htmlFor="si-pass">{t("auth.password", lang)}</label>
          <input id="si-pass" name="password" type={show ? "text" : "password"} autoComplete="current-password" />
          <button type="button" className="fld__toggle" onClick={() => setShow(!show)}>
            {show ? t("common.hide", lang) : t("common.show", lang)}
          </button>
        </div>
        {err && <em className="err">{err}</em>}
        <div className="auth__row">
          <Link className="linkish" href={`/${lang}/forgot/`}>{t("auth.forgotLink", lang)}</Link>
        </div>
        <button className="btn btn--gold btn--wide" type="submit">{t("auth.signin.cta", lang)}<Icon name="arrow" cls="ic--sm ic--dir" /></button>
      </form>
    </AuthShell>
  );
}

export function SignUp({ lang }: { lang: Lang }) {
  const router = useRouter();
  const { save } = useAccount();
  const [err, setErr] = useState<string | null>(null);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") || "").trim();
    const email = String(f.get("email") || "").trim().toLowerCase();
    const phone = String(f.get("phone") || "").replace(/[\s-]/g, "");
    const pass = String(f.get("password") || "");
    const pass2 = String(f.get("password2") || "");
    if (name.length < 3) return setErr(t("auth.errName", lang));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return setErr(t("auth.errEmail", lang));
    if (!/^01[0125]\d{8}$/.test(phone)) return setErr(t("auth.errPhone", lang));
    if (pass.length < 8) return setErr(t("auth.errPassword", lang));
    if (pass !== pass2) return setErr(t("auth.errMatch", lang));
    const existing = readAccount();
    if (existing && existing.email.toLowerCase() === email) return setErr(t("auth.errExists", lang));
    save({ name, email, phone });
    router.push(`/${lang}/account/`);
  };

  return (
    <AuthShell lang={lang} title={t("auth.signup.title", lang)} lede={t("auth.demo", lang)}
      foot={<>{t("auth.haveAccount", lang)} <Link href={`/${lang}/signin/`}>{t("auth.signin.title", lang)}</Link></>}>
      <form className="fs auth__fields" onSubmit={submit} noValidate>
        <div className="fld"><label htmlFor="su-name">{t("auth.name", lang)}</label><input id="su-name" name="name" autoComplete="name" /></div>
        <div className="fld"><label htmlFor="su-email">{t("auth.email", lang)}</label><input id="su-email" name="email" type="email" dir="ltr" autoComplete="email" /></div>
        <div className="fld"><label htmlFor="su-phone">{t("auth.phone", lang)}</label><input id="su-phone" name="phone" inputMode="tel" dir="ltr" placeholder="01xxxxxxxxx" autoComplete="tel" /></div>
        <div className="fld"><label htmlFor="su-pass">{t("auth.password", lang)}</label><input id="su-pass" name="password" type="password" autoComplete="new-password" /></div>
        <div className="fld"><label htmlFor="su-pass2">{t("auth.password2", lang)}</label><input id="su-pass2" name="password2" type="password" autoComplete="new-password" /></div>
        {err && <em className="err">{err}</em>}
        <button className="btn btn--gold btn--wide" type="submit">{t("auth.signup.cta", lang)}<Icon name="arrow" cls="ic--sm ic--dir" /></button>
      </form>
    </AuthShell>
  );
}

export function Forgot({ lang }: { lang: Lang }) {
  const [sent, setSent] = useState(false);
  const submit = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); setSent(true); };
  return (
    <AuthShell lang={lang} title={t("auth.forgot.title", lang)} lede={t("auth.demo", lang)}
      foot={<Link href={`/${lang}/signin/`}>{t("auth.signin.title", lang)}</Link>}>
      {sent ? (
        <p className="auth__sent"><Icon name="check" cls="ic--sm" />{t("auth.reset.sent", lang)}</p>
      ) : (
        <form className="fs auth__fields" onSubmit={submit} noValidate>
          <div className="fld"><label htmlFor="fg-email">{t("auth.email", lang)}</label><input id="fg-email" name="email" type="email" dir="ltr" autoComplete="email" /></div>
          <button className="btn btn--gold btn--wide" type="submit">{t("auth.reset.cta", lang)}<Icon name="mail" cls="ic--sm" /></button>
        </form>
      )}
    </AuthShell>
  );
}

const TABS = ["orders", "payments", "addresses", "details"] as const;
type Tab = (typeof TABS)[number];

export function AccountPage({ lang }: { lang: Lang }) {
  const { acc, save } = useAccount();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("orders");
  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => { setOrders(readOrders()); }, []);
  useEffect(() => { if (acc === null) router.replace(`/${lang}/signin/`); }, [acc, lang, router]);

  const payMethods = useMemo(() => {
    const used = new Set(orders.map((o) => o.pay));
    return shipping.payments.filter((p) => p.enabled && (used.has(p.id) || p.id === "cod"));
  }, [orders]);

  if (acc === undefined) return <section className="wrap auth"><p className="muted">…</p></section>;
  if (acc === null) return <section className="wrap auth"><p className="muted">…</p></section>;

  const signOut = () => { save(null); router.push(`/${lang}/`); };
  const saveDetails = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    save({
      name: String(f.get("name") || acc.name),
      email: String(f.get("email") || acc.email),
      phone: String(f.get("phone") || acc.phone),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  return (
    <section className="wrap account">
      <header className="account__head">
        <div>
          <span className="tech">{t("auth.profile.title", lang)}</span>
          <h1>{t("auth.welcome", lang, { name: acc.name.split(" ")[0] })}</h1>
          <p className="muted">{acc.email}</p>
        </div>
        <button className="btn btn--line" onClick={signOut}>{t("auth.signout", lang)}<Icon name="arrow" cls="ic--sm ic--dir" /></button>
      </header>

      <div className="account__tabs" role="tablist">
        {TABS.map((k) => (
          <button key={k} role="tab" aria-selected={tab === k} className={`chip ${tab === k ? "is-on" : ""}`} onClick={() => setTab(k)}>
            {t(`profile.${k}`, lang)}
          </button>
        ))}
      </div>

      <div className="account__body">
        {tab === "orders" && (
          orders.length ? (
            <div className="ordlist">
              {orders.map((o) => (
                <article className="ordrow" key={o.id}>
                  <div className="ordrow__top">
                    <b className="num">{o.id}</b>
                    <span className="ordrow__status">{t("profile.status.new", lang)}</span>
                  </div>
                  <div className="ordrow__items">
                    {o.items.map((it) => (
                      <span key={it.slug} className="ordrow__thumb"><img src={it.img} alt="" /><em>×{it.qty}</em></span>
                    ))}
                  </div>
                  <div className="ordrow__foot">
                    <span>{new Date(o.at).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-GB")}</span>
                    <span>{govById(o.gov) ? L(govById(o.gov)!.name, lang) : ""}</span>
                    <b className="num">{price(o.total, lang)}</b>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty"><p>{t("profile.noOrders", lang)}</p><Link className="btn btn--gold" href={`/${lang}/c/all/`}>{t("home.all", lang)}</Link></div>
          )
        )}

        {tab === "payments" && (
          <div className="paylist">
            {payMethods.map((p) => (
              <div className="payrow" key={p.id}>
                <Icon name={p.id === "cod" ? "truck" : p.id === "card" ? "card" : p.id === "wallet" ? "phone" : "clock"} />
                <span><b>{L(p.name, lang)}</b><em>{L(p.note, lang)}</em></span>
                {p.id === "cod" && <span className="payrow__tag">{t("profile.codDefault", lang)}</span>}
              </div>
            ))}
            {!orders.length && <p className="muted">{t("profile.noPayments", lang)}</p>}
          </div>
        )}

        {tab === "addresses" && (
          orders.length ? (
            <div className="addrlist">
              {Array.from(new Map(orders.map((o) => [o.address, o])).values()).map((o) => (
                <div className="addrcard" key={o.address}>
                  <b>{o.name}</b>
                  <p>{o.address}</p>
                  <p className="muted">{govById(o.gov) ? L(govById(o.gov)!.name, lang) : ""} · {o.phone}</p>
                </div>
              ))}
            </div>
          ) : <p className="muted">{t("profile.noOrders", lang)}</p>
        )}

        {tab === "details" && (
          <form className="fs account__form" onSubmit={saveDetails}>
            <div className="fld"><label htmlFor="ac-name">{t("auth.name", lang)}</label><input id="ac-name" name="name" defaultValue={acc.name} /></div>
            <div className="fld"><label htmlFor="ac-email">{t("auth.email", lang)}</label><input id="ac-email" name="email" type="email" dir="ltr" defaultValue={acc.email} /></div>
            <div className="fld"><label htmlFor="ac-phone">{t("auth.phone", lang)}</label><input id="ac-phone" name="phone" inputMode="tel" dir="ltr" defaultValue={acc.phone} /></div>
            <button className="btn btn--gold" type="submit">{saved ? t("profile.saved", lang) : t("profile.saveChanges", lang)}<Icon name={saved ? "check" : "arrow"} cls="ic--sm" /></button>
          </form>
        )}
      </div>
    </section>
  );
}
