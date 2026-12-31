import { notFound } from "next/navigation";
import { CartView } from "@/components/commerce";
import { isLang, t, type Lang } from "@/lib/catalog";

export default async function CartPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  if (!isLang(raw)) notFound();
  const lang = raw as Lang;
  return (
    <>
      <section className="phead"><div className="wrap"><h1>{t("cart.title", lang)}</h1></div></section>
      <CartView lang={lang} />
    </>
  );
}
