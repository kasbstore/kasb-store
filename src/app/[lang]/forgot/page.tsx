import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Forgot } from "@/components/auth";
import { isLang, t, type Lang } from "@/lib/catalog";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: isLang(lang) ? t("auth.forgot.title", lang) : undefined };
}
export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return <Forgot lang={lang as Lang} />;
}
