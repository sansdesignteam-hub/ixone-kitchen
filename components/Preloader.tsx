"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef } from "react";
import { gsap, EASE } from "@/lib/gsap";

/**
 * Short opening: logo through a horizontal mask, a lime bar that follows real
 * loading (fonts + the hero product image), then the overlay wipes up into the hero.
 * Hidden by CSS for returning visitors (session), reduced motion and no-JS.
 */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const w = window as unknown as { __ixoneReady?: boolean };
    const ready = () => {
      if (w.__ixoneReady) return;
      w.__ixoneReady = true;
      window.dispatchEvent(new Event("ixone:ready"));
    };
    if (getComputedStyle(el).display === "none") { ready(); el.remove(); return; }

    const bar = el.querySelector(".preloader__bar i");
    const logo = el.querySelector(".preloader__logo");
    const ghost = el.querySelector(".preloader__ghost");
    const shown = { p: 0 };
    const intro = gsap.timeline();
    intro
      .fromTo(logo, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.9, ease: EASE.cine })
      .fromTo(ghost, { autoAlpha: 0, y: 40, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.2, ease: EASE.out }, 0.15);

    // real progress: fonts + first hero image (no fake counter if they are already cached)
    const hero = document.querySelector<HTMLImageElement>(".hero__product img");
    const tasks: Promise<unknown>[] = [
      document.fonts?.ready ?? Promise.resolve(),
      hero && !hero.complete ? new Promise((r) => { hero.addEventListener("load", r, { once: true }); hero.addEventListener("error", r, { once: true }); }) : Promise.resolve(),
    ];
    let done = 0;
    const setP = (v: number) => gsap.to(shown, { p: v, duration: 0.5, ease: EASE.out, onUpdate: () => gsap.set(bar, { scaleX: shown.p }) });
    tasks.forEach((t) => t.then(() => { done++; setP(done / tasks.length); }));

    let left = false;
    const leave = () => {
      if (left) return;
      left = true;
      setP(1);
      gsap.timeline({ onComplete: () => { el.remove(); try { sessionStorage.setItem("ixone-intro", "1"); } catch {} } })
        .to(logo, { scale: 1.6, autoAlpha: 0, duration: 0.8, ease: EASE.cine }, 0.25)
        .to(ghost, { y: -60, autoAlpha: 0, duration: 0.8, ease: EASE.cine }, 0.25)
        .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 1, ease: EASE.cine }, 0.45)
        .add(ready, 0.75);
    };
    const minTime = new Promise((r) => setTimeout(r, 700));
    Promise.all([Promise.all(tasks), minTime]).then(leave);
    const cap = setTimeout(leave, 2600); // never hold the visitor longer than this
    return () => { clearTimeout(cap); intro.kill(); };
  }, []);

  return (
    <div ref={root} className="preloader" aria-hidden>
      <img className="preloader__ghost" src="/img/p-kettle-wood.webp" alt="" width={520} height={520} />
      <img className="preloader__logo" src="/icons/logo.svg" alt="" width={280} height={61} />
      <span className="preloader__bar"><i /></span>
    </div>
  );
}
