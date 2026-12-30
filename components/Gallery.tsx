"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import { gsap, useGSAP, useDeferredMotion, ScrollTrigger, reduced, finePointer, EASE } from "@/lib/gsap";
import { categories, categoryPreview, gallery } from "@/lib/data";

const STEP = 15;
const SLOTS = 360 / STEP; // 24 cards around the full wheel, 9 photos repeating
const IDLE_SPEED = 2.2; // deg per second while nobody touches it
const RESUME_AFTER = 3; // seconds of inactivity before the idle orbit resumes

export default function Gallery() {
  const root = useRef<HTMLElement>(null);
  const chipPrev = useRef<HTMLDivElement>(null);
  const api = useRef<{ step: (d: number) => void }>({ step: () => {} });
  const [chipImg, setChipImg] = useState<string | null>(null);

  const on = useDeferredMotion();
  useGSAP(
    () => {
      if (!on) return;
      const q = gsap.utils.selector(root);
      const arc = q(".gallery__arc")[0];
      const wheel = q(".wheel")[0] as HTMLElement;
      const cards = q(".wheel__card") as HTMLElement[];
      const ks = cards.map((c) => Number(c.dataset.k));
      // scroll + manual step + idle orbit + drag offset all add up to one rotation
      const state = { scroll: 0, step: 0, idle: 0, spread: 1 };
      const render = () => {
        const r = state.scroll + state.step + state.idle;
        cards.forEach((c, i) => c.style.setProperty("--a", `${ks[i] * STEP * state.spread + r}deg`));
        gsap.set(arc, { rotation: r * 0.6 });
      };
      let stepTween: gsap.core.Tween | null = null;
      const snapTo = (target: number, dur = 1.1) => {
        stepTween?.kill();
        stepTween = gsap.to(state, { step: target, duration: reduced() ? 0 : dur, ease: EASE.expo, onUpdate: render });
      };
      // snapping accounts for the idle offset so a card always comes to rest on a slot
      const nearest = (v: number) => Math.round((v + state.idle) / STEP) * STEP - state.idle;
      let lastTouch = -10;
      const touch = () => { lastTouch = gsap.ticker.time; };
      api.current.step = (d: number) => { touch(); snapTo(nearest(state.step + d * STEP)); };

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // wheel turns with the scroll (no pinning, page scroll stays normal)
        const st = ScrollTrigger.create({
          trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.8,
          onUpdate: (self) => { state.scroll = 30 - self.progress * 60; render(); },
        });
        // slow idle orbit, nudged by scroll velocity; pauses while the visitor interacts
        let inView = false;
        ScrollTrigger.create({ trigger: root.current, start: "top bottom", end: "bottom top", onToggle: (s) => { inView = s.isActive; } });
        const tick = (_t: number, dt: number) => {
          if (!inView || dragging) return;
          const since = gsap.ticker.time - lastTouch;
          if (since < RESUME_AFTER) return;
          const ease = Math.min(1, (since - RESUME_AFTER) / 1.5); // fade back in, no jump
          const boost = Math.min(4, Math.abs(st.getVelocity()) / 600);
          state.idle -= (IDLE_SPEED * (1 + boost) * ease * dt) / 1000;
          render();
        };
        gsap.ticker.add(tick);

        // entrance: cards rise from below and travel along the arc into place
        const enter = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 70%" } });
        enter
          .fromTo(wheel, { y: 260, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.4, ease: EASE.expo }, 0)
          .fromTo(state, { spread: 0.15 }, { spread: 1, duration: 2, ease: EASE.expo, onUpdate: render }, 0)
          .from(q(".gallery__copy .line-mask > span"), { yPercent: 110, duration: 1.1, stagger: 0.09 }, 0.35)
          .from(q(".gallery__copy .chef"), { scale: 0, rotation: -120, duration: 1.1, ease: EASE.back }, 0.5)
          .fromTo(q(".gallery__arc .draw"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.8, ease: EASE.cine }, 0.5)
          .from(q(".gallery__ctrl .round, .gallery__hint"), { y: 30, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease: EASE.back }, 0.9);
        // category chips: staggered spring entrance
        gsap.from(q(".chip"), { y: 26, autoAlpha: 0, duration: 0.9, stagger: 0.04, ease: EASE.back, scrollTrigger: { trigger: root.current, start: "top 85%" } });
        // the lime orb at the bottom swells into the cream Collections reveal
        // …then dissolves so no lime band lingers above the cream section once it has taken over
        gsap.timeline({ scrollTrigger: { trigger: q(".gallery__orb")[0], start: "top 95%", end: "bottom top", scrub: true } })
          .fromTo(q(".gallery__orb"), { scale: 0.2 }, { scale: 9, ease: "none", duration: 0.7 })
          .to(q(".gallery__orb"), { autoAlpha: 0, ease: "none", duration: 0.3 });
        return () => gsap.ticker.remove(tick);
      });

      // drag / swipe to spin, with inertia and a snap to the nearest card
      let startX = 0, startStep = 0, dragging = false, moved = 0, lastX = 0, lastT = 0, vel = 0;
      const area = q(".wheel-hit")[0] as HTMLElement;
      let hovered: HTMLElement | null = null;
      const setHover = (el: HTMLElement | null) => {
        if (el === hovered) return;
        hovered?.classList.remove("is-hover");
        hovered = el;
        hovered?.classList.add("is-hover");
        wheel.classList.toggle("has-hover", !!hovered);
      };
      const cardAt = (x: number, y: number) =>
        (document.elementsFromPoint(x, y).find((n) => n.classList?.contains("wheel__card")) as HTMLElement) ?? null;
      const down = (e: PointerEvent) => {
        dragging = true; moved = 0; startX = lastX = e.clientX; lastT = performance.now(); vel = 0;
        startStep = state.step; stepTween?.kill(); touch();
        area.setPointerCapture(e.pointerId); area.classList.add("is-dragging");
      };
      const move = (e: PointerEvent) => {
        if (!dragging) {
          if (e.pointerType === "mouse" && finePointer()) setHover(cardAt(e.clientX, e.clientY));
          return;
        }
        const now = performance.now();
        vel = (e.clientX - lastX) / Math.max(1, now - lastT);
        lastX = e.clientX; lastT = now;
        moved = Math.max(moved, Math.abs(e.clientX - startX));
        state.step = startStep + (e.clientX - startX) * 0.06;
        touch(); setHover(null); render();
      };
      const up = (e: PointerEvent) => {
        if (!dragging) return;
        dragging = false; area.classList.remove("is-dragging");
        if (moved < 6) {
          // a click, not a drag: open the collections
          if (cardAt(e.clientX, e.clientY)) document.querySelector<HTMLAnchorElement>('a[href="#collections"]')?.click();
          return;
        }
        const throwTo = state.step + vel * 1000 * 0.06 * 0.35; // carry the flick a little further
        snapTo(nearest(throwTo), 1.4);
      };
      const leave = () => setHover(null);
      area.addEventListener("pointerdown", down);
      area.addEventListener("pointermove", move);
      area.addEventListener("pointerup", up);
      area.addEventListener("pointercancel", up);
      area.addEventListener("pointerleave", leave);
      render();
      return () => {
        mm.revert();
        area.removeEventListener("pointerdown", down);
        area.removeEventListener("pointermove", move);
        area.removeEventListener("pointerup", up);
        area.removeEventListener("pointercancel", up);
        area.removeEventListener("pointerleave", leave);
      };
    },
    { scope: root, dependencies: [on] },
  );

  // floating category preview that trails the cursor (fine pointers only)
  const chipMove = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(null);
  const onChipEnter = (c: string, e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !finePointer() || !categoryPreview[c]) { onChipLeave(); return; }
    const el = chipPrev.current!;
    if (!chipMove.current) {
      chipMove.current = { x: gsap.quickTo(el, "x", { duration: 0.6, ease: EASE.out }), y: gsap.quickTo(el, "y", { duration: 0.6, ease: EASE.out }) };
    }
    if (!chipImg) gsap.set(el, { x: e.clientX + 28, y: e.clientY + 30 });
    setChipImg(categoryPreview[c]);
    gsap.to(el, { autoAlpha: 1, scale: 1, rotation: -6, duration: 0.5, ease: EASE.out, overwrite: "auto" });
  };
  const onChipMove = (e: React.PointerEvent) => {
    // sits below-right of the pointer so it never covers the chip text
    chipMove.current?.x(e.clientX + 28);
    chipMove.current?.y(e.clientY + 30);
  };
  const onChipLeave = () => {
    setChipImg(null);
    if (chipPrev.current) gsap.to(chipPrev.current, { autoAlpha: 0, scale: 0.8, rotation: 0, duration: 0.35, overwrite: "auto" });
  };

  return (
    <section ref={root} className="gallery" id="gallery" aria-labelledby="gal-title">
      <nav className="chips" aria-label="Shop by category" onPointerLeave={onChipLeave}>
        {categories.map((row, r) => (
          <div className="row" key={r}>
            {row.map((c) => (
              <a key={c} href="#collections" className="chip" onPointerEnter={(e) => onChipEnter(c, e)} onPointerMove={onChipMove}>
                {c}
                <img src="/icons/caret.svg" width={16} height={16} alt="" loading="lazy" />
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
      <div className="wheel-hit" data-cursor="drag" aria-hidden />

      <h2 className="gallery__copy" id="gal-title">
        <span className="line-mask"><span>Create a cohesive</span></span>
        <span className="row">
          <span className="nw">
            <span className="line-mask"><span>functional</span></span>
            <img className="chef" src="/icons/chef-lime.svg" width={48} height={48} alt="" loading="lazy" />
          </span>
          <span className="line-mask"><span>and beautiful</span></span>
        </span>
        <span className="line-mask"><span>kitchen</span></span>
      </h2>

      <svg className="gallery__arc" viewBox="0 0 800 800" aria-hidden>
        <defs>
          <mask id="arc-draw">
            <circle className="draw" cx="400" cy="400" r="398" fill="none" stroke="#fff" strokeWidth="6" pathLength={1} strokeDasharray="1 1" transform="rotate(-90 400 400)" />
          </mask>
        </defs>
        <circle cx="400" cy="400" r="398" fill="none" stroke="#777" strokeWidth="2" strokeDasharray="20 14" mask="url(#arc-draw)" />
      </svg>

      <div className="gallery__ctrl">
        <div className="round-pair">
          <button type="button" className="round" aria-label="Spin gallery back" onClick={() => api.current.step(1)}>
            <img src="/icons/g-prev.svg" width={20} height={20} alt="" className="flip-x" loading="lazy" />
          </button>
          <button type="button" className="round round--lime" aria-label="Spin gallery forward" onClick={() => api.current.step(-1)}>
            <img src="/icons/g-next.svg" width={20} height={20} alt="" loading="lazy" />
          </button>
        </div>
      </div>
      <p className="gallery__hint" aria-hidden>Drag to explore</p>
      <span className="gallery__orb" aria-hidden />

      <div ref={chipPrev} className="chip-preview" aria-hidden>
        {chipImg && <img key={chipImg} src={chipImg} alt="" />}
      </div>
    </section>
  );
}
