/* The KASB lockup: one mark, one coin.
   The mark is a rounded square with its bottom corner cut away. The coin is the
   word's own dot — the ب dot in Arabic, the lower counter of the B in English —
   measured from the rendered glyphs so it sits exactly where the letter wants it. */

type Lang = "ar" | "en";

const LOCK = {
  ar: {
    word: "كسب", vb: "0 0 385 200", tx: 126, ty: 130, font: "var(--font-display)", weight: 800, ls: -2,
    coin: { cx: 168.5, cy: 148, r: 10.6 },
  },
  en: {
    word: "KASB", vb: "0 0 386 200", tx: 124, ty: 136, font: "var(--font-body)", weight: 600, ls: 1,
    coin: { cx: 357, cy: 115, r: 10.4 },
  },
} as const;

export function Lockup({ lang, cls }: { lang: Lang; cls?: string }) {
  const c = LOCK[lang];
  return (
    <svg className={`lockup ${cls || ""}`} viewBox={c.vb} role="img" aria-label={lang === "ar" ? "كسب" : "KASB"}>
      <path
        d="M112 122V78A30 30 0 0 0 82 48H38A30 30 0 0 0 8 78V122A30 30 0 0 0 38 152H82"
        fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round"
      />
      <text x={c.tx} y={c.ty} fontSize="100" letterSpacing={c.ls} fill="currentColor"
        style={{ fontFamily: c.font, fontWeight: c.weight, direction: "ltr", unicodeBidi: "isolate" }}>{c.word}</text>
      <circle className="lockup__coin" cx={c.coin.cx} cy={c.coin.cy} r={c.coin.r} />
    </svg>
  );
}
