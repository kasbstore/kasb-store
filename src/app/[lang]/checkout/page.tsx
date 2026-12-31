import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckoutView } from "@/components/commerce";
import { Icon } from "@/components/icons";
import { isLang, t, type Lang } from "@/lib/catalog";

export default async function CheckoutPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  if (!isLang(raw)) notFound();
  const lang = raw as Lang;
  return (
    <>
      <section className="phead">
        <div className="wrap">
          <Link className="crumbs" href={`/${lang}/cart`}><Icon name="chev" cls="ic--sm" />{t("checkout.back", lang)}</Link>
          <h1>{t("checkout.title", lang)}</h1>
        </div>
      </section>
      <CheckoutView lang={lang} />
    </>
  );
}
