import { NextResponse, type NextRequest } from "next/server";

const LANGS = ["ar", "en"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/" || pathname === "") {
    return NextResponse.redirect(new URL("/ar", req.url));
  }
  const seg = pathname.split("/")[1];
  if (!LANGS.includes(seg)) {
    return NextResponse.redirect(new URL(`/ar${pathname}`, req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|brand|img|fonts|favicon.ico|robots.txt|sitemap.xml).*)"],
};
