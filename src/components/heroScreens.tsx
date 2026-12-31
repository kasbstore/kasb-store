"use client";

import { useEffect, useState } from "react";

/* An abstract storefront walkthrough: four interface screens that advance on
   their own. No video file, no controls, no product names or prices — shapes,
   motion and the brand palette only. */

const SCREENS = 4;
const DWELL = 3200;

function Grid() {
  return (
    <div className="hs__grid">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <span className="hs__tile" key={i} style={{ "--i": i } as React.CSSProperties}>
          <i />
          <b />
        </span>
      ))}
    </div>
  );
}

function Detail() {
  return (
    <div className="hs__detail">
      <span className="hs__hero" />
      <span className="hs__lines">
        <b /><b /><b />
        <em />
      </span>
    </div>
  );
}

function Cart() {
  return (
    <div className="hs__cart">
      {[0, 1, 2].map((i) => (
        <span className="hs__row" key={i} style={{ "--i": i } as React.CSSProperties}>
          <i /><b /><u />
        </span>
      ))}
      <span className="hs__total" />
    </div>
  );
}

function Done() {
  return (
    <div className="hs__done">
      <span className="hs__ring"><i /></span>
      <span className="hs__bars"><b /><b /><b /></span>
    </div>
  );
}

export function HeroScreens() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % SCREENS), DWELL);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="hero__frame hs" aria-hidden="true">
      <div className="hs__chrome"><i /><i /><i /><span /></div>
      <div className="hs__stage">
        <div className={`hs__screen ${i === 0 ? "is-on" : ""}`}><Grid /></div>
        <div className={`hs__screen ${i === 1 ? "is-on" : ""}`}><Detail /></div>
        <div className={`hs__screen ${i === 2 ? "is-on" : ""}`}><Cart /></div>
        <div className={`hs__screen ${i === 3 ? "is-on" : ""}`}><Done /></div>
      </div>
      <div className="hs__dots">
        {Array.from({ length: SCREENS }).map((_, k) => <i key={k} className={k === i ? "is-on" : ""} />)}
      </div>
    </div>
  );
}
