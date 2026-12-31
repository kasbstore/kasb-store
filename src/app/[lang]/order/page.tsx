import { Suspense } from "react";
import { notFound } from "next/navigation";
import { OrderView } from "@/components/commerce";
import { isLang, type Lang } from "@/lib/catalog";

export default async function OrderPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  if (!isLang(raw)) notFound();
  return (
    <Suspense fallback={null}>
      <OrderView lang={raw as Lang} />
    </Suspense>
  );
}
