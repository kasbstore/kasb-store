import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AccountPage } from "@/components/auth";
import { isLang, t, type Lang } from "@/lib/catalog";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: isLang(lang) ? t("auth.profile.title", lang) : undefined };
}
export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return <AccountPage lang={lang as Lang} />;
}
