import { notFound } from "next/navigation";
import { AccountPage } from "@/components/auth";
import { isLang, type Lang } from "@/lib/catalog";
export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return <AccountPage lang={lang as Lang} />;
}
