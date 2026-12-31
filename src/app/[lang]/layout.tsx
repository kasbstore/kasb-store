import type { Metadata, Viewport } from "next";
import "../globals.css";
import { notFound } from "next/navigation";
import { Footer, Header, CartProvider, MotionRoot } from "@/components/shell";
import { Sprite } from "@/components/icons";
import { isLang, L, site } from "@/lib/catalog";

export const viewport: Viewport = { themeColor: "#F4F1E8", width: "device-width", initialScale: 1 };

export function generateStaticParams() {
  return [{ lang: "ar" }, { lang: "en" }];
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : "ar";
  const name = L(site.brand.name, l);
  return {
    title: { default: `${name} — ${L(site.brand.tagline, l)}`, template: `%s — ${name}` },
    description: L(site.footer.about, l),
    icons: { icon: "/brand/icon-light.svg", apple: "/brand/icon-light.png" },
    openGraph: { title: name, description: L(site.brand.tagline, l), locale: l },
  };
}

export default async function LangLayout({
  children, params,
}: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const dir = lang === "ar" ? "rtl" : "ltr";
  return (
    <html lang={lang} dir={dir}>
      <body>
        <a className="skip" href="#app">{lang === "ar" ? "تخطَّ إلى المحتوى" : "Skip to content"}</a>
        <Sprite />
        <CartProvider lang={lang}>
          <Header lang={lang} />
          <main id="app">{children}</main>
          <Footer lang={lang} />
        </CartProvider>
        <MotionRoot />
      </body>
    </html>
  );
}
