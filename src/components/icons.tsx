/* Custom icon set: 24px grid, hairline stroke, miter joins, gold square terminal.
   Drawn for KASB — the square-and-dot mark of the brand mark, repeated at icon scale. */
const GOLD = "#B08A2E";
const px = (x: number, y: number, s = 3.1) =>
  `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${GOLD}" stroke="none"/>`;

export const ICONS: Record<string, string> = {
  cart: `<path d="M2.5 4.2h2.6l2.6 10.6h9.4l2.4-7.8H6.1"/>${px(8.2, 17.4)}${px(16.4, 17.4)}`,
  search: `<circle cx="10.6" cy="10.6" r="6.1"/><path d="M15.1 15.1 20 20"/>${px(18.6, 18.6)}`,
  menu: `<path d="M3 7h18M3 12h18M3 17h11"/>${px(17.6, 15.5)}`,
  close: `<path d="M5 5l14 14M19 5L5 19"/>${px(10.45, 10.45)}`,
  chev: `<path d="M14.5 4.5 7 12l7.5 7.5"/>${px(5.6, 10.45)}`,
  arrow: `<path d="M3.5 12h15M13 6.5 19 12l-6 5.5"/>${px(3.4, 10.45)}`,
  arrowUp: `<path d="M12 19.5v-15M6.5 10 12 4.5 17.5 10"/>${px(10.45, 18)}`,
  plus: `<path d="M12 4v16M4 12h16"/>${px(10.45, 10.45)}`,
  minus: `<path d="M4 12h16"/>${px(10.45, 10.45)}`,
  check: `<path d="M3.5 12.5 9 18 20.5 5.5"/>${px(18.9, 3.9)}`,
  truck: `<path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3.5 3.5v2.5h-7.5"/>${px(5.9, 16.9, 2.6)}${px(16.4, 16.9, 2.6)}`,
  shield: `<path d="M12 2.8 19.5 6v6.1c0 4.3-3 7.9-7.5 9.1-4.5-1.2-7.5-4.8-7.5-9.1V6z"/><path d="M8.6 11.9l2.6 2.6 4.4-4.6"/>${px(10.45, 20.2, 2.4)}`,
  swap: `<path d="M3 8.5h14M13.5 5 17 8.5 13.5 12M21 15.5H7M10.5 12 7 15.5 10.5 19"/>${px(19.3, 14)}`,
  user: `<circle cx="12" cy="8.2" r="4.2"/><path d="M3.8 21c.6-4.3 4-7 8.2-7s7.6 2.7 8.2 7"/>${px(10.45, 18.2, 2.6)}`,
  phone: `<path d="M6.4 3.5 9 3l2.4 4.2-2 1.9c1 2.4 2.1 3.6 4.5 4.6l1.9-2L20 14l-.5 2.6c-.2 1.3-1.4 2.2-2.7 2C11.4 17.8 6.2 12.6 4.4 6.2c-.3-1.3.6-2.5 2-2.7z"/>${px(17.8, 3.2, 2.6)}`,
  pin: `<path d="M12 21.5c4.2-4.7 6.4-8 6.4-11A6.4 6.4 0 0 0 5.6 10.5c0 3 2.2 6.3 6.4 11z"/><circle cx="12" cy="10.2" r="2.4" fill="${GOLD}" stroke="none"/>`,
  card: `<path d="M2.5 6.5h19v11h-19zM2.5 10.5h19"/>${px(5, 13.6, 4.6)}<rect x="15.4" y="13.9" width="4.4" height="2.4" fill="${GOLD}" stroke="none"/>`,
  box: `<path d="M12 2.8 21 7.4v9.2L12 21.2 3 16.6V7.4zM3 7.4 12 12l9-4.6M12 12v9.2"/>${px(10.45, 10.45, 2.6)}`,
  lock: `<path d="M5 10.5h14v10H5zM8.4 10.5V7.6a3.6 3.6 0 0 1 7.2 0v2.9"/><circle cx="12" cy="15.4" r="1.7" fill="${GOLD}" stroke="none"/>`,
  mail: `<path d="M2.5 5.5h19v13h-19zM2.5 6.5 12 13.2l9.5-6.7"/>${px(19.6, 16.4, 2.4)}`,
  star: `<path d="M12 3 14.6 9l6.4.5-4.9 4.2 1.5 6.3L12 16.5 6.4 20l1.5-6.3L3 9.5 9.4 9z"/><circle cx="12" cy="12" r="1.6" fill="${GOLD}" stroke="none"/>`,
  filter: `<path d="M3 5.5h18l-7 8v6.5l-4-2v-4.5z"/>${px(10.45, 18.4, 2.6)}`,
  sort: `<path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5"/>${px(15.45, 10.45, 2.6)}`,
  grid: `<path d="M3.5 3.5h7v7h-7zM13.5 3.5h7v7h-7zM3.5 13.5h7v7h-7z"/><rect x="13.5" y="13.5" width="7" height="7" fill="${GOLD}" stroke="none"/>`,
  list: `<path d="M8 6h13M8 12h13M8 18h13"/>${px(3.5, 4.4, 3.2)}${px(3.5, 10.4, 3.2)}${px(3.5, 16.4, 3.2)}`,
  heart: `<path d="M12 20.5C7 17 3.5 13.9 3.5 9.9A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.9c0 4-3.5 7.1-8.5 10.6z"/>${px(10.45, 9.2, 2.6)}`,
  share: `<circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="6" r="2.6"/><circle cx="18" cy="18" r="2.6"/><path d="M8.4 10.8 15.6 7.2M8.4 13.2l7.2 3.6"/>${px(16.4, 16.4, 2.4)}`,
  trash: `<path d="M4 6.5h16M9.5 6.5V4h5v2.5M6.5 6.5l1 14h9l1-14"/>${px(10.45, 11.5, 2.6)}`,
  spark: `<path d="M12 2.5c0 5.2 4.3 9.5 9.5 9.5-5.2 0-9.5 4.3-9.5 9.5 0-5.2-4.3-9.5-9.5-9.5 5.2 0 9.5-4.3 9.5-9.5z"/>${px(10.45, 10.45, 2.4)}`,
  ruler: `<path d="M2.5 15.5 15.5 2.5 21.5 8.5 8.5 21.5zM6.5 11.5l2.5 2.5M10 8l2.5 2.5M13.5 4.5 16 7M9.5 15l2.5 2.5"/>${px(17.6, 6.6, 2.4)}`,
  globe: `<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 4 5.7 4 9s-1.4 6.4-4 9c-2.6-2.6-4-5.7-4-9s1.4-6.4 4-9z"/>${px(10.45, 10.45, 2.4)}`,
  wa: `<path d="M12 3.2a8.8 8.8 0 0 0-7.5 13.4L3.2 21l4.5-1.2A8.8 8.8 0 1 0 12 3.2z"/><path d="M9 8.6c-.4.9-.2 2 .6 3.2.9 1.3 2 2 3.2 2.3.9.2 1.6-.1 1.9-.7l.3-.7-2-1-.7.8c-.9-.4-1.6-1.1-2-2l.8-.7-1-2z"/>${px(17.9, 5.2, 2.4)}`,
  clock: `<circle cx="12" cy="12" r="9"/><path d="M12 6.5V12l4 2.5"/>${px(10.45, 10.45, 2.4)}`,
  eye: `<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>${px(10.45, 10.45, 2.4)}`,
};

export function Sprite() {
  return (
    <svg className="ksprite" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
      {Object.keys(ICONS).map((k) => (
        <symbol key={k} id={`ic-${k}`} viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: ICONS[k] }} />
      ))}
    </svg>
  );
}

export function Icon({ name, cls }: { name: keyof typeof ICONS | string; cls?: string }) {
  const dir = name === "arrow" ? "ic--dir" : "";
  return (
    <svg className={`ic ${dir} ${cls || ""}`} aria-hidden="true" focusable="false">
      <use href={`#ic-${name}`} />
    </svg>
  );
}
