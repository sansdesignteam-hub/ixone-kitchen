"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef, useState, useCallback } from "react";
import { gsap, useGSAP, reduced } from "@/lib/gsap";
import { heroProducts, heroTags, navLinks } from "@/lib/data";
import PillButton from "./PillButton";
import { MenuButton } from "./Chrome";

const N = heroProducts.length;

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const idxRef = useRef(0);
  const [idx, setIdx] = useState(0);
  const autoRef = useRef<gsap.core.Tween | null>(null);

  const place = (el: Element, i: number) => {
    const p = heroProducts[i];
    return { rotation: p.rot, scale: p.scale, y: p.y };
  };

  const go = useCallback((dir: 1 | -1, fromUser = true) => {
    const q = gsap.utils.selector(root);
    const prods = q(".hero__product");
    const cur = idxRef.current;
    const next = (cur + dir + N) % N;
    idxRef.current = next;
    setIdx(next);
    if (fromUser) autoRef.current?.kill();
    const outEl = prods[cur], inEl = prods[next];
    if (reduced()) {
      gsap.set(outEl, { autoAlpha: 0 });
      gsap.set(inEl, { autoAlpha: 1, x: 0, ...place(inEl, next) });
      return;
    }
    gsap.to(outEl, {
      xPercent: -55 * dir, rotation: heroProducts[cur].rot - 22 * dir, scale: 0.7, autoAlpha: 0,
      duration: 0.9, ease: "power3.inOut", overwrite: true,
    });
    gsap.fromTo(
      inEl,
      { xPercent: 55 * dir, rotation: heroProducts[next].rot + 26 * dir, scale: 0.7, autoAlpha: 0, y: heroProducts[next].y + 40 },
      { xPercent: 0, ...place(inEl, next), autoAlpha: 1, duration: 1.15, ease: "expo.out", delay: 0.18, overwrite: true },
    );
    // thumbnail swaps to the product after the new one
    gsap.fromTo(q(".hero__thumb img"), { yPercent: 18, autoAlpha: 0, rotation: 6 }, { yPercent: 0, autoAlpha: 1, rotation: 0, duration: 0.8, delay: 0.25 });
  }, []);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const prods = q(".hero__product");
      prods.forEach((el, i) => gsap.set(el, { ...place(el, i), autoAlpha: i === 0 ? 1 : 0 }));
      const mm = gsap.matchMedia();

      mm.add({ motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 1181px)" }, (ctx) => {
        const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
        if (!motion) {
          gsap.set(q("[data-intro]"), { autoAlpha: 1 });
          return;
        }
        // ── intro
        const tl = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.15 });
        tl.from(q(".hero__panel"), { clipPath: "inset(8% 6% 8% 6% round 40px)", duration: 1.4, ease: "expo.inOut" }, 0)
          .from(q(".hero__title .line-mask > span"), { yPercent: 115, duration: 1.3, stagger: 0.1 }, 0.55)
          .fromTo(prods[0], { autoAlpha: 0, y: 220, rotation: -48, scale: 0.75 }, { autoAlpha: 1, y: 0, rotation: heroProducts[0].rot, scale: 1, duration: 1.8 }, 0.6)
          .from(q(".hero__glow"), { scale: 0.3, autoAlpha: 0, duration: 1.6 }, 0.8)
          .fromTo(q("[data-intro]"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.05 }, 0.9)
          .from(q(".hero__num b"), { textContent: 0, duration: 1.6, ease: "power2.out", snap: { textContent: 1 } }, 1.1);

        // ── idle float + mouse parallax (pointer devices only)
        gsap.to(q(".hero__float"), { y: -14, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
        if (desktop && window.matchMedia("(pointer: fine)").matches) {
          const st = q(".hero__stage")[0];
          const xTo = gsap.quickTo(st, "x", { duration: 1.2, ease: "power3.out" });
          const yTo = gsap.quickTo(st, "y", { duration: 1.2, ease: "power3.out" });
          const rTo = gsap.quickTo(st, "rotation", { duration: 1.4, ease: "power3.out" });
          const tTo = gsap.quickTo(q(".hero__title"), "x", { duration: 1.6, ease: "power3.out" });
          const onMove = (e: PointerEvent) => {
            const nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
            xTo(nx * 46); yTo(ny * 30); rTo(nx * 5); tTo(nx * -14);
          };
          window.addEventListener("pointermove", onMove);
          // scroll: product sinks slower than the page, title lifts away
          gsap.to(st, { yPercent: 22, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
          gsap.to(q(".hero__content"), { y: -120, autoAlpha: 0.2, ease: "none", scrollTrigger: { trigger: root.current, start: "20% top", end: "bottom top", scrub: true } });
          return () => window.removeEventListener("pointermove", onMove);
        }
      });

      // gentle auto-advance until the visitor takes control
      if (!reduced()) {
        const loop = () => { autoRef.current = gsap.delayedCall(6, () => { go(1, false); loop(); }); };
        gsap.delayedCall(3, loop);
      }
      return () => { autoRef.current?.kill(); mm.revert(); };
    },
    { scope: root },
  );

  const nextIdx = (idx + 1) % N;

  return (
    <header ref={root} className="hero" id="top">
      <div className="hero__panel">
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
        <div className="hero__stage" aria-live="polite">
          <div className="hero__float">
            {heroProducts.map((p, i) => (
              <figure className="hero__product" key={p.src} aria-hidden={i !== idx} style={{ margin: 0, opacity: i === 0 ? 1 : 0 }}>
                <img src={p.src} alt={p.name} width={1254} height={1254} fetchPriority={i === 0 ? "high" : "low"} loading={i === 0 ? "eager" : "lazy"} draggable={false} />
              </figure>
            ))}
          </div>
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
                  <img src={heroProducts[nextIdx].src} alt="" width={161} height={129} />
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
            <PillButton href="#collections" className="hero__shop" dataIntro>Shop Now</PillButton>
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
        <p className="hero__counter" data-intro aria-hidden>
          0{idx + 1} / 0{N}
        </p>
      </div>
    </header>
  );
}
