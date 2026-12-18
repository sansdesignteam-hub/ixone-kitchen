"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, reduced } from "@/lib/gsap";
import { categories, gallery } from "@/lib/data";

const STEP = 15;
const SLOTS = 360 / STEP; // 24 cards around the full wheel, 9 photos repeating

export default function Gallery() {
  const root = useRef<HTMLElement>(null);
  const api = useRef<{ step: (d: number) => void }>({ step: () => {} });

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const arc = q(".gallery__arc")[0];
      const cards = q(".wheel__card") as HTMLElement[];
      const ks = cards.map((c) => Number(c.dataset.k));
      const state = { scroll: 0, step: 0, spread: 1 };
      const render = () => {
        const r = state.scroll + state.step;
        cards.forEach((c, i) => c.style.setProperty("--a", `${ks[i] * STEP * state.spread + r}deg`));
        gsap.set(arc, { rotation: r * 0.6 });
      };
      let stepTween: gsap.core.Tween | null = null;
      const snapTo = (target: number) => {
        stepTween?.kill();
        stepTween = gsap.to(state, { step: target, duration: reduced() ? 0 : 1.1, ease: "expo.out", onUpdate: render });
      };
      api.current.step = (d: number) => snapTo(Math.round((state.step + d * STEP) / STEP) * STEP);

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // wheel turns with the scroll
        ScrollTrigger.create({
          trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.8,
          onUpdate: (self) => { state.scroll = 30 - self.progress * 60; render(); },
        });
        // cards fan out from the top slot on first view
        gsap.fromTo(state, { spread: 0.15 }, {
          spread: 1, duration: 2, ease: "expo.out", onUpdate: render,
          scrollTrigger: { trigger: root.current, start: "top 70%" },
        });
        gsap.from(q(".chip"), { y: 24, opacity: 0, duration: 0.9, stagger: 0.035, scrollTrigger: { trigger: root.current, start: "top 85%" } });
        gsap.from(q(".gallery__copy .line-mask > span"), { yPercent: 110, duration: 1.2, stagger: 0.1, scrollTrigger: { trigger: q(".gallery__copy")[0], start: "top 85%" } });
        gsap.from(q(".gallery__copy .chef"), { scale: 0, rotation: -120, duration: 1.2, ease: "back.out(2)", scrollTrigger: { trigger: q(".gallery__copy")[0], start: "top 85%" } });
        gsap.from(arc, { opacity: 0, scale: 0.85, duration: 1.6, scrollTrigger: { trigger: arc, start: "top 95%" } });
      });

      // drag / swipe to spin
      let startX = 0, startStep = 0, dragging = false;
      const area = q(".wheel-hit")[0] as HTMLElement;
      const down = (e: PointerEvent) => {
        dragging = true; startX = e.clientX; startStep = state.step; stepTween?.kill();
        area.setPointerCapture(e.pointerId); area.style.cursor = "grabbing";
      };
      const move = (e: PointerEvent) => {
        if (!dragging) return;
        state.step = startStep + (e.clientX - startX) * 0.06;
        render();
      };
      const up = () => {
        if (!dragging) return;
        dragging = false; area.style.cursor = "";
        snapTo(Math.round(state.step / STEP) * STEP);
      };
      area.addEventListener("pointerdown", down);
      area.addEventListener("pointermove", move);
      area.addEventListener("pointerup", up);
      area.addEventListener("pointercancel", up);
      render();
      return () => {
        mm.revert();
        area.removeEventListener("pointerdown", down);
        area.removeEventListener("pointermove", move);
        area.removeEventListener("pointerup", up);
        area.removeEventListener("pointercancel", up);
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} className="gallery" id="gallery" aria-labelledby="gal-title">
      <nav className="chips" aria-label="Shop by category">
        {categories.map((row, r) => (
          <div className="row" key={r}>
            {row.map((c) => (
              <a key={c} href="#collections" className="chip">
                {c}
                <img src="/icons/caret.svg" width={16} height={16} alt="" />
              </a>
            ))}
          </div>
        ))}
      </nav>

      <div className="wheel" aria-hidden>
        {Array.from({ length: SLOTS }, (_, i) => {
          const k = i <= SLOTS / 2 ? i : i - SLOTS; // -11..12 so index 0 sits at the top
          const img = gallery[((k % gallery.length) + gallery.length) % gallery.length];
          return (
            <div className="wheel__card" key={i} data-k={k} style={{ ["--a" as string]: `${k * STEP}deg` }}>
              <img src={img.src} alt="" loading="lazy" width={486} height={486} draggable={false} />
            </div>
          );
        })}
      </div>
      <div className="wheel-hit" style={{ position: "absolute", left: 0, right: 0, top: 160, height: 440, zIndex: 1, cursor: "grab", touchAction: "pan-y" }} aria-hidden />

      <h2 className="gallery__copy" id="gal-title">
        <span className="line-mask"><span>Create a cohesive</span></span>
        <span className="row">
          <span className="nw">
            <span className="line-mask"><span>functional</span></span>
            <img className="chef" src="/icons/chef-lime.svg" width={48} height={48} alt="" />
          </span>
          <span className="line-mask"><span>and beautiful</span></span>
        </span>
        <span className="line-mask"><span>kitchen</span></span>
      </h2>

      <svg className="gallery__arc" viewBox="0 0 800 800" aria-hidden>
        <circle cx="400" cy="400" r="398" fill="none" stroke="#777" strokeWidth="2" strokeDasharray="20 14" />
      </svg>

      <div className="gallery__ctrl">
        <div className="round-pair">
          <button type="button" className="round" aria-label="Spin gallery back" onClick={() => api.current.step(1)}>
            <img src="/icons/g-prev.svg" width={20} height={20} alt="" className="flip-x" />
          </button>
          <button type="button" className="round round--lime" aria-label="Spin gallery forward" onClick={() => api.current.step(-1)}>
            <img src="/icons/g-next.svg" width={20} height={20} alt="" />
          </button>
        </div>
      </div>
      <p className="gallery__hint" aria-hidden>Drag to explore</p>
    </section>
  );
}
