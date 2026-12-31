/* Category illustrations come from unDraw (free for commercial use, no
   attribution required), recoloured to the brand palette at build time.
   See public/illus. */
const SRC: Record<string, string> = {
  phones: "smartphone",
  laptops: "laptop",
  audio: "audio",
  accessories: "accessories",
  screens: "screens",
  home: "home",
  kitchen: "kitchen",
};

export function CategoryArt({ id }: { id: string }) {
  const n = SRC[id];
  if (!n) return null;
  return <img className="catart__img" src={`/illus/${n}.svg`} alt="" loading="lazy" decoding="async" />;
}
