"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef } from "react";
import { gsap, EASE } from "@/lib/gsap";
import { HERO_SIZES, heroProducts, srcSet, thumb } from "@/lib/data";

/**
 * Opening sequence: a framed product window flicks through the real IXONE products while a
 * large counter and a full-width lime line follow real loading (fonts + the hero product image).
 * The first product is in the server HTML and visible from the first paint; the sequence is capped
 * so it never holds back the main image.
 * When done, the counter rolls away, the window opens to full screen and the overlay lifts
 * into the hero. Hidden by CSS for returning visitors (session), reduced motion and no-JS.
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

    const q = gsap.utils.selector(el);
    const num = q(".preloader__num b")[0] as HTMLElement;
    const line = q(".preloader__line i")[0];
    const win = q(".preloader__win")[0];
    const shots = q(".preloader__win img") as HTMLImageElement[];

    // entrance: everything is already on screen from the first paint, the window just settles
    const intro = gsap.timeline();
    intro
      .fromTo(win, { scale: 0.94 }, { scale: 1, duration: 0.6, ease: EASE.out }, 0);

    // product flicker: each product holds briefly, like a camera shutter
    let k = 0;
    gsap.set(shots, { autoAlpha: 0 });
    gsap.set(shots[0], { autoAlpha: 1 });
    const flick = window.setInterval(() => {
      // only cut to products that have already arrived; never show an empty window
      let n = (k + 1) % shots.length;
      while (n !== k && !(shots[n].complete && shots[n].naturalWidth)) n = (n + 1) % shots.length;
      if (n === k) return;
      gsap.set(shots[k], { autoAlpha: 0 });
      k = n;
      gsap.fromTo(shots[k], { autoAlpha: 1, scale: 1.12, rotation: heroProducts[k].rot * 0.4 }, { scale: 1, rotation: 0, duration: 0.35, ease: EASE.out });
    }, 150);

    // real progress: fonts + the main product image
    const imgDone = (img: HTMLImageElement) =>
      img.complete ? Promise.resolve() : new Promise((r) => { img.addEventListener("load", r, { once: true }); img.addEventListener("error", r, { once: true }); });
    const tasks: Promise<unknown>[] = [document.fonts?.ready ?? Promise.resolve(), imgDone(shots[0])];
    const hero = document.querySelector<HTMLImageElement>(".hero__product img");
    if (hero) tasks.push(imgDone(hero));
    const shown = { p: 0 };
    let done = 0;
    const setP = (v: number, d = 0.6) =>
      gsap.to(shown, {
        p: v, duration: d, ease: EASE.out, overwrite: true,
        onUpdate: () => { num.textContent = String(Math.round(shown.p * 100)).padStart(3, "0"); gsap.set(line, { scaleX: shown.p }); },
      });
    tasks.forEach((t) => t.then(() => { done++; setP(done / tasks.length); }));

    let left = false;
    const leave = () => {
      if (left) return;
      left = true;
      setP(1, 0.2);
      gsap.timeline({ delay: 0.15, onComplete: () => { el.remove(); try { sessionStorage.setItem("ixone-intro", "1"); } catch {} } })
        .add(() => window.clearInterval(flick), 0)
        .to(q(".preloader__top > *, .preloader__bottom > *"), { yPercent: -120, duration: 0.35, ease: "power3.in", stagger: 0.03 }, 0)
        .to(win, {
          scale: () => { const b = win.getBoundingClientRect(); return Math.max(innerWidth / b.width, innerHeight / b.height) * 1.08; },
          clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 0.7, ease: EASE.cine,
        }, 0.05)
        .to(shots[k], { scale: 1.6, autoAlpha: 0, duration: 0.6, ease: EASE.cine }, 0.1)
        .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.65, ease: EASE.cine }, 0.25)
        .add(ready, 0.35);
    };
    const minTime = new Promise((r) => setTimeout(r, 300));
    Promise.all([Promise.all(tasks), minTime]).then(leave);
    const cap = setTimeout(leave, 1200); // never hold the visitor longer than this
    return () => { clearTimeout(cap); window.clearInterval(flick); intro.kill(); };
  }, []);

  return (
    <div ref={root} className="preloader" aria-hidden>
      <div className="preloader__top">
        <span><img src="/icons/logo.svg" alt="" width={96} height={21} /></span>
        <span className="preloader__tag">Kitchenware · Collection 2026</span>
      </div>
      <div className="preloader__win">
        <span className="preloader__glow" />
        {heroProducts.map((p, i) =>
          i === 0
            ? <img key={p.src} src={p.src} srcSet={srcSet(p)} sizes={HERO_SIZES} alt="" width={p.w} height={p.h} fetchPriority="high" decoding="sync" />
            : <img key={p.src} src={thumb(p.src)} alt="" width={480} height={384} fetchPriority="low" loading="lazy" />,
        )}
      </div>
      <div className="preloader__bottom">
        <p className="preloader__num"><b>000</b><i>%</i></p>
        <p className="preloader__hint">Setting the table</p>
      </div>
      <span className="preloader__line"><i /></span>
    </div>
  );
}
