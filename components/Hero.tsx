"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef, useState, useCallback } from "react";
import { gsap, useGSAP, reduced, finePointer, whenReady, EASE } from "@/lib/gsap";
import { HERO_SIZES, heroProducts, heroTags, mailto, navLinks, srcSet, thumb } from "@/lib/data";
import PillButton from "./PillButton";
import { MenuButton } from "./Chrome";

const N = heroProducts.length;

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const idxRef = useRef(0);
  const [idx, setIdx] = useState(0);
  const autoRef = useRef<gsap.core.Tween | null>(null);
  // the first product is the page's main image; the others are fetched only after the intro
  const [all, setAll] = useState(false);

  const place = (el: Element, i: number) => {
    const p = heroProducts[i];
    return { rotation: p.rot, scale: p.scale, y: p.y };
  };

  const stopAuto = () => autoRef.current?.kill();

  const go = useCallback((dir: 1 | -1, fromUser = true) => {
    const q = gsap.utils.selector(root);
    const prods = q(".hero__product");
    const cur = idxRef.current;
    const next = (cur + dir + N) % N;
    idxRef.current = next;
    setIdx(next);
    setAll(true);
    if (fromUser) autoRef.current?.kill();
    const outEl = prods[cur], inEl = prods[next];
    if (reduced()) {
      gsap.set(outEl, { autoAlpha: 0 });
      gsap.set(inEl, { autoAlpha: 1, x: 0, ...place(inEl, next) });
      return;
    }
    gsap.to(outEl, {
      xPercent: -55 * dir, rotation: heroProducts[cur].rot - 22 * dir, scale: 0.78, autoAlpha: 0,
      duration: 0.5, ease: "power3.in", overwrite: true,
    });
    gsap.fromTo(
      inEl,
      { xPercent: 55 * dir, rotation: heroProducts[next].rot + 26 * dir, scale: 0.7, autoAlpha: 0, y: heroProducts[next].y + 40 },
      { xPercent: 0, ...place(inEl, next), autoAlpha: 1, duration: 0.75, ease: EASE.expo, delay: 0.08, overwrite: true },
    );
    // thumbnail swaps to the product after the new one
    gsap.fromTo(q(".hero__thumb img"), { yPercent: 18, autoAlpha: 0, rotation: 6 }, { yPercent: 0, autoAlpha: 1, rotation: 0, duration: 0.55, delay: 0.12 });
  }, []);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const prods = q(".hero__product");
      prods.forEach((el, i) => gsap.set(el, { ...place(el, i), autoAlpha: i === 0 ? 1 : 0 }));
      const mm = gsap.matchMedia();
      let stopReady = () => {};

      mm.add({ motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 1181px)" }, (ctx) => {
        const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
        if (!motion) {
          gsap.set(q("[data-intro]"), { autoAlpha: 1 });
          setAll(true);
          return;
        }
        const float = q(".hero__float")[0];
        const stage = q(".hero__stage")[0];
        gsap.set(float, { transformPerspective: 1400 });

        // ── intro: waits for the preloader hand-over
        const tl = gsap.timeline({ paused: true, defaults: { ease: EASE.out } });
        tl.from(q(".hero__panel"), { clipPath: "inset(8% 6% 8% 6% round 40px)", duration: 1.3, ease: EASE.cine }, 0)
          .from(q(".hero__title .line-mask > span"), { yPercent: 115, duration: 1.1, stagger: 0.09 }, 0.15)
          // no fade: the main image stays painted from the first frame on, so the intro never delays it (LCP)
          .fromTo(prods[0], { y: 90, rotation: heroProducts[0].rot - 14, scale: 0.85 },
            { y: 0, rotation: heroProducts[0].rot, scale: 1, duration: 1.4, ease: EASE.expo }, 0)
          .from(q(".hero__glow"), { scale: 0.3, autoAlpha: 0, duration: 1.6 }, 0.3)
          .fromTo(q(".hero__features, .hero__desc, .hero__count, .hero__side, .hero__promo"), { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.07 }, 0.45)
          .from(q(".hero__features li, .hero__features .eyebrow"), { clipPath: "inset(0 100% 0 0)", duration: 0.9, stagger: 0.08, ease: EASE.cine }, 0.5)
          .from(q(".hero__num b"), { textContent: 0, duration: 1.6, ease: "power2.out", snap: { textContent: 1 } }, 0.55)
          // navigation and CTAs last
          .fromTo(q(".hero__nav, .hero__shop, .hero__ctrl, .hero__counter"), { autoAlpha: 0, y: 18 },
            { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.07 }, 0.7);
        let late: gsap.core.Tween | null = null;
        const off = whenReady(() => { tl.play(); late = gsap.delayedCall(1.6, () => setAll(true)); });
        stopReady = () => { off(); late?.kill(); };

        // ── idle float: ~12px bob and ~3deg sway on a 5s sine loop
        gsap.to(float, { y: -12, duration: 2.5, ease: "sine.inOut", yoyo: true, repeat: -1 });
        gsap.fromTo(float, { rotation: -1.5 }, { rotation: 1.5, duration: 2.5, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 0.6 });

        // ── scroll exit: title lifts, product grows, turns ~18deg and rises out, glow fades
        const exit = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to(stage, { yPercent: desktop ? -38 : -18, scale: desktop ? 1.12 : 1.05, rotation: 18, ease: "none", scrollTrigger: exit });
        gsap.to(q(".hero__content"), { y: -140, autoAlpha: 0.15, ease: "none", scrollTrigger: { ...exit, start: "15% top" } });
        gsap.to(q(".hero__glow"), { autoAlpha: 0, scale: 1.4, ease: "none", scrollTrigger: exit });

        if (!(desktop && finePointer())) return;
        // ── mouse: perspective tilt on the product, parallax layers and a spotlight
        const tiltY = gsap.quickTo(float, "rotationY", { duration: 1.2, ease: EASE.out });
        const tiltX = gsap.quickTo(float, "rotationX", { duration: 1.2, ease: EASE.out });
        const sx = gsap.quickTo(stage, "x", { duration: 1.4, ease: EASE.out });
        const tx = gsap.quickTo(q(".hero__title"), "x", { duration: 1.8, ease: EASE.out });
        const fx = gsap.quickTo(q(".hero__features, .hero__bottom"), "x", { duration: 2, ease: EASE.out });
        const gx = gsap.quickTo(q(".hero__glow"), "x", { duration: 1.6, ease: EASE.out });
        const gy = gsap.quickTo(q(".hero__glow"), "y", { duration: 1.6, ease: EASE.out });
        const panel = q(".hero__panel")[0] as HTMLElement;
        const onMove = (e: PointerEvent) => {
          const b = panel.getBoundingClientRect();
          const nx = (e.clientX - b.left) / b.width - 0.5, ny = (e.clientY - b.top) / b.height - 0.5;
          tiltY(nx * 16); tiltX(-ny * 10); sx(nx * 36);
          tx(nx * -14); fx(nx * -7); gx(nx * 90); gy(ny * 60);
          panel.style.setProperty("--sx", `${(nx + 0.5) * 100}%`);
          panel.style.setProperty("--sy", `${(ny + 0.5) * 100}%`);
        };
        const onLeave = () => { tiltY(0); tiltX(0); sx(0); tx(0); fx(0); gx(0); gy(0); };
        panel.addEventListener("pointermove", onMove);
        panel.addEventListener("pointerleave", onLeave);

        return () => {
          panel.removeEventListener("pointermove", onMove);
          panel.removeEventListener("pointerleave", onLeave);
        };
      });

      // ── drag the product (any width, mouse or touch): it turns with the pointer, a long enough throw switches it.
      // Drag owns .hero__turn, so it never fights the idle float or the mouse tilt on .hero__float.
      const hit = q(".hero__drag")[0] as HTMLElement;
      const turn = q(".hero__turn")[0];
      gsap.set(turn, { transformPerspective: 1400 });
      let startX = 0, dragging = false;
      const down = (e: PointerEvent) => {
        if (e.button !== 0) return;
        dragging = true; startX = e.clientX;
        hit.setPointerCapture(e.pointerId); hit.classList.add("is-dragging"); stopAuto();
      };
      const move = (e: PointerEvent) => {
        if (!dragging || reduced()) return;
        const dx = e.clientX - startX;
        gsap.to(turn, { rotationY: gsap.utils.clamp(-40, 40, dx * 0.25), x: dx * 0.25, duration: 0.4, overwrite: true });
      };
      const end = (e: PointerEvent) => {
        if (!dragging) return;
        dragging = false; hit.classList.remove("is-dragging");
        gsap.to(turn, { rotationY: 0, x: 0, duration: reduced() ? 0 : 0.6, ease: EASE.out, overwrite: true });
        const dx = e.clientX - startX;
        // a cancelled touch means the browser took over for scrolling: just settle back
        if (e.type === "pointerup" && Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      };
      hit.addEventListener("pointerdown", down);
      hit.addEventListener("pointermove", move);
      hit.addEventListener("pointerup", end);
      hit.addEventListener("pointercancel", end);

      // gentle auto-advance until the visitor takes control
      if (!reduced()) {
        const loop = () => { autoRef.current = gsap.delayedCall(6, () => { go(1, false); loop(); }); };
        autoRef.current = gsap.delayedCall(5, loop);
      }
      return () => {
        hit.removeEventListener("pointerdown", down);
        hit.removeEventListener("pointermove", move);
        hit.removeEventListener("pointerup", end);
        hit.removeEventListener("pointercancel", end);
        stopReady(); autoRef.current?.kill(); mm.revert();
      };
    },
    { scope: root },
  );

  // product info rolls in through a mask whenever the product changes
  useGSAP(() => {
    if (reduced()) return;
    gsap.fromTo(root.current!.querySelectorAll(".hero__counter .roll, .hero__tags li.is-active"),
      { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.7, ease: EASE.out, stagger: 0.05 });
  }, { dependencies: [idx], scope: root });

  const nextIdx = (idx + 1) % N;

  // touch swipe anywhere on the hero panel outside the product, which has its own drag
  const sw = useRef({ x: 0, y: 0, on: false });
  const onSwDown = (e: React.PointerEvent) => { if (e.pointerType !== "mouse" && !(e.target as HTMLElement).closest(".hero__drag")) sw.current = { x: e.clientX, y: e.clientY, on: true }; };
  const onSwUp = (e: React.PointerEvent) => {
    if (!sw.current.on) return;
    sw.current.on = false;
    const dx = e.clientX - sw.current.x, dy = e.clientY - sw.current.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
  };

  return (
    <header ref={root} className="hero" id="top">
      <div className="hero__panel" onPointerDown={onSwDown} onPointerUp={onSwUp}>
        <svg className="hero__notch" viewBox="0 0 493 33" aria-hidden>
          <path d="M0 0H493C490.5 0 488 .6 485.7 1.8L428.4 31.2C426.2 32.4 423.6 33 421.1 33H71.9C69.4 33 66.8 32.4 64.6 31.2L7.3 1.8C5 .6 2.5 0 0 0Z" fill="#050505" />
        </svg>
        <p className="hero__promo" data-intro>
          <i aria-hidden /> Get <b>25%</b> off on your first order
        </p>

        <nav className="hero__nav" aria-label="Main" data-intro>
          <MenuButton />
          <div className="hero__links">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href}>
                {!l.iconAfter && <img src={l.icon} width={16} height={16} alt="" />}
                {l.label}
                {l.iconAfter && <img src={l.icon} width={16} height={16} alt="" />}
              </a>
            ))}
          </div>
        </nav>

        <div className="hero__glow" aria-hidden />
        <div className="hero__stage">
          <div className="hero__float">
            <div className="hero__turn">
            {heroProducts.map((p, i) => (
              <figure className="hero__product" key={p.src} aria-hidden={i !== idx} style={{ margin: 0, opacity: i === 0 ? 1 : 0 }}>
                {(i === 0 || all) && (
                  <img src={p.src} srcSet={srcSet(p)} sizes={HERO_SIZES} alt={p.name} width={p.w} height={p.h} fetchPriority={i === 0 ? "high" : "low"} decoding={i === 0 ? "sync" : "async"} draggable={false} />
                )}
              </figure>
            ))}
            </div>
          </div>
          <div className="hero__drag" data-cursor="drag" aria-hidden />
        </div>

        <div className="hero__content">
          <div>
            <div className="hero__top">
              <h1 className="hero__title">
                <span className="line-mask"><span>IXONE</span></span>
                <span className="line-mask"><span>Kitchenware</span></span>
              </h1>
              <div className="hero__side" data-intro>
                <button type="button" className="hero__thumb" onClick={() => go(1)} aria-label={`Next product: ${heroProducts[nextIdx].name}`}>
                  <img src={thumb(heroProducts[nextIdx].src)} alt="" width={161} height={129} loading="lazy" />
                </button>
                <ul className="hero__tags label">
                  {heroTags.map((t, i) => (
                    <li key={t} className={i === idx % heroTags.length ? "is-active" : ""}>
                      {t}
                      <img src="/icons/h-tri.svg" width={16} height={16} alt="" />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <PillButton href={mailto("Shop Now")} className="hero__shop" dataIntro>Shop Now</PillButton>
          </div>

          <div className="hero__features label" data-intro>
            <ul>
              <li><img src="/icons/h-natural.svg" width={16} height={16} alt="" />Natural materials</li>
              <li><img src="/icons/h-modern.svg" width={16} height={16} alt="" />Modern living</li>
            </ul>
            <p className="eyebrow" style={{ gap: 10 }}><img src="/icons/h-food.svg" width={16} height={16} alt="" />Food grade stainless</p>
          </div>

          <div className="hero__bottom">
            <p className="hero__desc" data-intro>Beautifully designed cookware and essentials for every kitchen.</p>
            <div className="hero__count" data-intro>
              <p className="hero__num" aria-label="10 plus"><b>10</b><i>+</i></p>
              <p>Products across 4 collections</p>
            </div>
          </div>
        </div>

        <div className="hero__ctrl" data-intro>
          <button type="button" className="tag" onClick={() => go(-1)}>[ Prev ]</button>
          <div className="round-pair">
            <button type="button" className="round" onClick={() => go(-1)} aria-label="Previous product">
              <img src="/icons/h-arrow-prev.svg" width={20} height={20} alt="" className="flip-x" />
            </button>
            <button type="button" className="round round--lime" onClick={() => go(1)} aria-label="Next product">
              <img src="/icons/h-arrow-next.svg" width={20} height={20} alt="" />
            </button>
          </div>
          <button type="button" className="tag" onClick={() => go(1)}>[ Next ]</button>
        </div>
        <p className="hero__counter" data-intro>
          <span className="sr-only" aria-live="polite">{heroProducts[idx].name}, product {idx + 1} of {N}</span>
          <span className="line-mask" aria-hidden><span className="roll" key={idx}>0{idx + 1} / 0{N}</span></span>
          <span className="hero__prog" aria-hidden><i style={{ transform: `scaleX(${(idx + 1) / N})` }} /></span>
        </p>
      </div>
    </header>
  );
}
