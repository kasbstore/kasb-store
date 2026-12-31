import type { Metadata } from "next";
import "../globals.css";
export const metadata: Metadata = { title: "كسب — اتجاه ب" };
export default function L({ children }: { children: React.ReactNode }) {
  return <html lang="ar" dir="rtl"><body className="vb">{children}</body></html>;
}
