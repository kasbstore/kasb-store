/* One drawn illustration per category. Same grammar as the icon set:
   24-grid thinking, hairline strokes, a single gold square as the accent.
   No photography — the categories are drawn, the products are photographed. */
import type { ReactNode } from "react";

const GOLD = "#B08A2E";

function Frame({ children }: { children: ReactNode }) {
  return (
    <svg className="catart" viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="2.7"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="kasbHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0V8" stroke={GOLD} strokeWidth="0.9" strokeOpacity=".22" />
        </pattern>
      </defs>
      <circle cx="100" cy="96" r="84" fill="url(#kasbHatch)" stroke="none" opacity=".5" />
      <ellipse cx="100" cy="180" rx="54" ry="6.5" fill={GOLD} stroke="none" opacity=".16" />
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
      <rect x="64" y="44" width="72" height="58" rx="10" />
      <path d="M84 44V26M116 44V26" strokeWidth="2.2" />
      <path d="M100 102v24c0 16 11 26 26 26h22" />
      <rect x="148" y="140" width="28" height="16" rx="3" />
      {dot(72, 52, 10)}
      <path d="M64 118h72" strokeOpacity=".35" />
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
      <path d="M58 88h84l-9 78H67z" />
      <path d="M66 88c0-17 15-28 34-28s34 11 34 28" />
      <path d="M142 104l22-13 5 15-21 12" />
      <path d="M58 112c-21 7-21 40 0 47" />
      <path d="M64 178h72" strokeOpacity=".5" />
      {dot(94, 98, 11)}
    </Frame>
  ),
};

export function CategoryArt({ id }: { id: string }) {
  const Draw = CATEGORY_ART[id];
  return Draw ? <>{Draw()}</> : null;
}
