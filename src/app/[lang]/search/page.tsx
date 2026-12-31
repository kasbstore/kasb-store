import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SearchResults } from "@/components/browser";
import { isLang, type Lang } from "@/lib/catalog";

export default async function SearchPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  if (!isLang(raw)) notFound();
  return (
    <Suspense fallback={null}>
      <SearchResults lang={raw as Lang} />
    </Suspense>
  );
}
