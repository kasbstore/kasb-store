/* One drawn illustration per category. Same grammar as the icon set:
   24-grid thinking, hairline strokes, a single gold square as the accent.
   No photography — the categories are drawn, the products are photographed. */
import type { ReactNode } from "react";

const GOLD = "#B08A2E";

function Frame({ children }: { children: ReactNode }) {
  return (
    <svg className="catart" viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="1.6"
      strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

const dot = (x: number, y: number, s = 9) => <rect x={x} y={y} width={s} height={s} fill={GOLD} stroke="none" />;

export const CATEGORY_ART: Record<string, () => ReactNode> = {
  phones: () => (
    <Frame>
      <rect x="66" y="30" width="68" height="140" rx="14" />
      <rect x="74" y="42" width="52" height="112" rx="4" strokeOpacity=".45" />
      <path d="M88 36h24" strokeOpacity=".6" />
      <circle cx="100" cy="150" r="5" strokeOpacity=".6" />
      <path d="M40 60v80M34 60h12M34 140h12" strokeOpacity=".35" />
      {dot(74, 148, 7)}
    </Frame>
  ),
  laptops: () => (
    <Frame>
      <rect x="44" y="46" width="112" height="76" rx="5" />
      <rect x="52" y="54" width="96" height="60" rx="2" strokeOpacity=".45" />
      <path d="M28 132h144l12 24H16z" />
      <path d="M44 132h112" strokeOpacity=".4" />
      <path d="M84 156h32" strokeWidth="1.8" />
      {dot(94, 150, 12)}
      <path d="M16 168h168" strokeOpacity=".3" />
    </Frame>
  ),
  audio: () => (
    <Frame>
      <path d="M46 118V96a54 54 0 0 1 108 0v22" />
      <rect x="30" y="112" width="30" height="52" rx="14" />
      <rect x="140" y="112" width="30" height="52" rx="14" />
      <path d="M60 138h80" strokeOpacity=".25" strokeDasharray="3 5" />
      {dot(94, 96, 12)}
      <path d="M100 46v18" strokeOpacity=".4" />
    </Frame>
  ),
  accessories: () => (
    <Frame>
      <path d="M74 40h52v34a26 26 0 0 1-52 0z" />
      <path d="M88 108v22M112 108v22" />
      <path d="M74 130h52" strokeOpacity=".45" />
      <path d="M100 130v34a18 18 0 0 0 18 18h26" />
      <rect x="138" y="168" width="26" height="18" rx="3" />
      {dot(86, 52, 10)}
      <path d="M60 40v46" strokeOpacity=".3" />
    </Frame>
  ),
  screens: () => (
    <Frame>
      <rect x="26" y="40" width="148" height="88" rx="4" />
      <rect x="34" y="48" width="132" height="72" rx="1" strokeOpacity=".4" />
      <path d="M100 128v22M74 158h52l-4-8H78z" />
      {dot(94, 78, 12)}
      <path d="M34 56h26" strokeOpacity=".35" />
      <circle cx="174" cy="66" r="2" strokeOpacity=".5" />
    </Frame>
  ),
  home: () => (
    <Frame>
      <rect x="44" y="34" width="112" height="136" rx="8" />
      <circle cx="100" cy="106" r="40" />
      <circle cx="100" cy="106" r="28" strokeOpacity=".5" />
      <path d="M56 52h88" strokeOpacity=".4" />
      <circle cx="66" cy="44" r="4" strokeOpacity=".7" />
      {dot(90, 96, 12)}
      <path d="M156 60h20M156 150h20" strokeOpacity=".3" />
    </Frame>
  ),
  kitchen: () => (
    <Frame>
      <path d="M58 84h84l-8 86H66z" />
      <path d="M58 84c0-20 19-34 42-34s42 14 42 34" />
      <path d="M142 96c18 3 28 13 28 27s-10 22-25 24" />
      <path d="M74 62h50" strokeOpacity=".4" />
      {dot(94, 74, 12)}
      <path d="M66 176h68" strokeOpacity=".5" />
    </Frame>
  ),
};

export function CategoryArt({ id }: { id: string }) {
  const Draw = CATEGORY_ART[id];
  return Draw ? <>{Draw()}</> : null;
}
