/* Drawn graphics: line-art schematics, patterns, seal ring and the brand mark.
   Vector only, inheriting currentColor, so they work on paper and on ink. */
import type { CSSProperties } from "react";

const GOLD = "#B08A2E";
let n = 0;
const id = (p: string) => `${p}${++n}`;

function Art({ vb, children, cls, style }: { vb: string; children: React.ReactNode; cls?: string; style?: CSSProperties }) {
  return (
    <svg className={`art ${cls || ""}`} viewBox={vb} fill="none" stroke="currentColor" strokeWidth="1.25"
      style={style} aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}
const dot = (x: number, y: number, r = 3) => <circle cx={x} cy={y} r={r} fill={GOLD} stroke="none" />;

export function SpeakerArt({ cls }: { cls?: string }) {
  return (
    <Art vb="0 0 240 340" cls={cls}>
      <rect x="52" y="24" width="150" height="292" rx="16" />
      <rect x="66" y="38" width="122" height="264" rx="9" strokeOpacity=".45" />
      <circle cx="127" cy="112" r="44" /><circle cx="127" cy="112" r="30" strokeOpacity=".55" />
      <circle cx="127" cy="112" r="13" strokeOpacity=".35" />{dot(127, 112, 4)}
      <circle cx="127" cy="212" r="21" /><circle cx="127" cy="212" r="11" strokeOpacity=".5" />{dot(127, 212)}
      <path d="M84 268h86M96 280h62" strokeOpacity=".4" />
      <path d="M24 24v292M18 24h12M18 316h12" />
      <path d="M24 112h16M24 212h16" />
      <path d="M52 330h150" strokeOpacity=".3" />
      <path d="M202 60h22M202 280h22" strokeOpacity=".3" />
      <circle cx="213" cy="60" r="3.2" strokeOpacity=".5" /><circle cx="213" cy="280" r="3.2" strokeOpacity=".5" />
    </Art>
  );
}

export function LaptopArt({ cls }: { cls?: string }) {
  const keys: React.ReactNode[] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++)
    keys.push(<rect key={`${r}-${c}`} x={72 + c * 18} y={152 + r * 11} width="13" height="6.5" rx="1" strokeOpacity=".55" />);
  return (
    <Art vb="0 0 340 230" cls={cls}>
      <rect x="66" y="16" width="208" height="132" rx="7" />
      <rect x="76" y="26" width="188" height="108" rx="2" strokeOpacity=".5" />
      <path d="M76 34h188" strokeOpacity=".3" />{dot(84, 30, 2.2)}
      <path d="M44 148h252l22 46H22z" /><path d="M66 148h208" strokeOpacity=".4" />
      {keys}
      <path d="M156 182h28" strokeWidth="1.6" />{dot(170, 182)}
      <path d="M22 204h296" strokeOpacity=".3" />
    </Art>
  );
}

export function GridBg() {
  const u = id("g");
  return (
    <svg className="art art--grid" aria-hidden="true" focusable="false" width="100%" height="100%">
      <defs>
        <pattern id={u} width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M28 0H0v28" fill="none" stroke="currentColor" strokeOpacity=".1" strokeWidth="1" />
          <circle cx="0" cy="0" r="1.1" fill="currentColor" fillOpacity=".22" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${u})`} />
    </svg>
  );
}

export function Seal() {
  const ticks: React.ReactNode[] = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2, r1 = 46, r2 = i % 4 === 0 ? 40 : 43;
    ticks.push(<path key={i} d={`M${(60 + Math.cos(a) * r1).toFixed(1)} ${(60 + Math.sin(a) * r1).toFixed(1)}L${(60 + Math.cos(a) * r2).toFixed(1)} ${(60 + Math.sin(a) * r2).toFixed(1)}`} />);
  }
  return (
    <svg className="art art--seal" viewBox="0 0 120 120" fill="none" stroke="currentColor" aria-hidden="true" focusable="false">
      <g strokeWidth="1" strokeOpacity=".55">{ticks}</g>
      <circle cx="60" cy="60" r="52" strokeOpacity=".25" strokeDasharray="2 6" />
      <circle cx="60" cy="60" r="9" fill={GOLD} stroke="none" />
    </svg>
  );
}

export function Mark({ cls, anim }: { cls?: string; anim?: boolean }) {
  const u = id("m");
  return (
    <svg className={`mark ${anim ? "mark--anim" : ""} ${cls || ""}`} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <defs>
        <mask id={u} maskUnits="userSpaceOnUse" x="-40" y="-40" width="280" height="280">
          <rect x="-40" y="-40" width="280" height="280" fill="#fff" />
          <circle cx="146" cy="146" r="33" fill="#000" />
        </mask>
      </defs>
      <rect className="mark__sq" x="24" y="24" width="124" height="124" rx="36" fill="none" stroke="currentColor" strokeWidth="18" mask={`url(#${u})`} />
      <circle className="mark__dot" cx="146" cy="146" r="26" fill={GOLD} />
    </svg>
  );
}

export function EmptyArt() {
  return (
    <Art vb="0 0 120 120" cls="art--empty">
      <rect x="16" y="16" width="88" height="88" rx="26" strokeWidth="2" />
      <path d="M42 60h36" strokeWidth="2" />
      {dot(88, 88, 10)}
    </Art>
  );
}
