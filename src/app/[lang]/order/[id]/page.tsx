import { notFound } from "next/navigation";
import { OrderView } from "@/components/commerce";
import { isLang, type Lang } from "@/lib/catalog";

export default async function OrderPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang: raw, id } = await params;
  if (!isLang(raw)) notFound();
  return <OrderView lang={raw as Lang} id={id} />;
}
