"use client";

import { useEffect, useState, type ReactNode } from "react";
import { GridBg } from "@/components/art";

export type Slide = { img: string; name: string; cat: string };

export function HeroSlider({ slides, children, below }: { slides: Slide[]; children: ReactNode; below?: ReactNode }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 5200);
    return () => clearInterval(t);
  }, [slides.length]);

  return (
    <>
      <section className="hero hero--slider">
        <div className="hero__bg" aria-hidden="true"><GridBg /></div>
        <div className="wrap hero__grid">
          <div className="hero__copy">{children}</div>
          <div className="hero__col">
            <div className="hero__media">
              <div className="hero__slides" aria-hidden="true">
                {slides.map((s, k) => (
                  <div className={`hero__slide ${k === i ? "is-on" : ""}`} key={s.img}>
                    <img src={s.img} alt="" />
                  </div>
                ))}
              </div>
            </div>
            <div className="hero__foot">
              <div className="hero__now" key={i}>
                <em>{slides[i]?.cat}</em>
                <b>{slides[i]?.name}</b>
              </div>
              <div className="hero__dots">
                {slides.map((s, k) => (
                  <button key={s.img} type="button" className={k === i ? "is-on" : ""} onClick={() => setI(k)}
                    aria-label={`${k + 1}`} aria-current={k === i} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      {below}
    </>
  );
}
