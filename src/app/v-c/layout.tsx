import type { Metadata } from "next";
import "../globals.css";
export const metadata: Metadata = { title: "كسب — اتجاه ج" };
export default function L({ children }: { children: React.ReactNode }) {
  return <html lang="ar" dir="rtl"><body className="vc">{children}</body></html>;
}
