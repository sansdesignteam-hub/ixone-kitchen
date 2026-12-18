"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef } from "react";
import { gsap, EASE } from "@/lib/gsap";
import { heroProducts } from "@/lib/data";

/**
 * Opening sequence: a framed product window flicks through the real IXONE products while a
 * large counter and a full-width lime line follow real loading (fonts + product images).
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

    // entrance: chrome slides in, the window opens from a sliver
    const intro = gsap.timeline();
    intro
      .from(q(".preloader__top > *"), { yPercent: 120, duration: 0.8, ease: EASE.out, stagger: 0.08 }, 0)
      .fromTo(win, { clipPath: "inset(50% 0% 50% 0% round 24px)" }, { clipPath: "inset(0% 0% 0% 0% round 24px)", duration: 0.9, ease: EASE.cine }, 0.1)
      .from(q(".preloader__bottom > *"), { yPercent: 110, duration: 0.8, ease: EASE.out, stagger: 0.08 }, 0.2);

    // product flicker: each product holds briefly, like a camera shutter
    let k = 0;
    gsap.set(shots, { autoAlpha: 0 });
    gsap.set(shots[0], { autoAlpha: 1 });
    const flick = window.setInterval(() => {
      gsap.set(shots[k], { autoAlpha: 0 });
      k = (k + 1) % shots.length;
      gsap.fromTo(shots[k], { autoAlpha: 1, scale: 1.12, rotation: heroProducts[k].rot * 0.4 }, { scale: 1, rotation: 0, duration: 0.5, ease: EASE.out });
    }, 220);

    // real progress: fonts + every product image shown in the window and the hero
    const imgDone = (img: HTMLImageElement) =>
      img.complete ? Promise.resolve() : new Promise((r) => { img.addEventListener("load", r, { once: true }); img.addEventListener("error", r, { once: true }); });
    const tasks: Promise<unknown>[] = [document.fonts?.ready ?? Promise.resolve(), ...shots.map(imgDone)];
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
      setP(1, 0.35);
      gsap.timeline({ delay: 0.35, onComplete: () => { el.remove(); try { sessionStorage.setItem("ixone-intro", "1"); } catch {} } })
        .add(() => window.clearInterval(flick), 0)
        .to(q(".preloader__top > *, .preloader__bottom > *"), { yPercent: -120, duration: 0.6, ease: "power3.in", stagger: 0.04 }, 0)
        .to(win, {
          scale: () => { const b = win.getBoundingClientRect(); return Math.max(innerWidth / b.width, innerHeight / b.height) * 1.08; },
          clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1, ease: EASE.cine,
        }, 0.2)
        .to(shots[k], { scale: 1.6, autoAlpha: 0, duration: 0.9, ease: EASE.cine }, 0.25)
        .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.9, ease: EASE.cine }, 0.75)
        .add(ready, 0.95);
    };
    const minTime = new Promise((r) => setTimeout(r, 1100));
    Promise.all([Promise.all(tasks), minTime]).then(leave);
    const cap = setTimeout(leave, 3000); // never hold the visitor longer than this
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
        {heroProducts.map((p) => (
          <img key={p.src} src={p.src} alt="" width={420} height={420} />
        ))}
      </div>
      <div className="preloader__bottom">
        <p className="preloader__num"><b>000</b><i>%</i></p>
        <p className="preloader__hint">Setting the table</p>
      </div>
      <span className="preloader__line"><i /></span>
    </div>
  );
}
