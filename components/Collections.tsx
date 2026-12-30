"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, useDeferredMotion, charsRise, EASE, curtain } from "@/lib/gsap";
import { collections, mailto } from "@/lib/data";
import PillButton from "./PillButton";

export default function Collections() {
  const root = useRef<HTMLElement>(null);
  const prev = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number>(-1);
  const movers = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(null);

  const on = useDeferredMotion();
  useGSAP(
    () => {
      if (!on) return;
      const q = gsap.utils.selector(root);
      movers.current = {
        x: gsap.quickTo(prev.current, "x", { duration: 0.7, ease: "power3.out" }),
        y: gsap.quickTo(prev.current, "y", { duration: 0.7, ease: "power3.out" }),
      };
      gsap.set(prev.current, { autoAlpha: 0, scale: 0.85 });
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        // circular reveal: the cream section opens out of the gallery's lime orb
        gsap.fromTo(root.current, { clipPath: "circle(4% at 50% 0%)" }, {
          clipPath: "circle(150% at 50% 0%)", ease: "none",
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 15%", scrub: true },
        });
        const head = { trigger: root.current, start: "top 60%" };
        const hs = charsRise(q(".sec-head h2")[0], head);
        gsap.from(q(".sec-head__title .round"), { scale: 0, rotation: -90, duration: 0.9, ease: EASE.back, scrollTrigger: head });
        gsap.from(q(".sec-head__desc, .sec-head .btn-pill"), { y: 24, opacity: 0, duration: 0.9, stagger: 0.08, delay: 0.2, scrollTrigger: head });
        // table: separators draw, rows rise one by one, pills and arrows last
        const tbl = gsap.timeline({ scrollTrigger: { trigger: q(".table")[0], start: "top 80%" } });
        tbl.fromTo(q(".trow__line"), { scaleX: 0 }, { scaleX: 1, duration: 1.1, stagger: 0.09, ease: EASE.cine }, 0)
          .from(q(".trow--head > div, .trow__name, .trow__price"), { y: 30, opacity: 0, duration: 0.9, stagger: 0.05 }, 0.15)
          .from(q(".trow .pill"), { y: 14, opacity: 0, scale: 0.9, duration: 0.6, stagger: 0.025, ease: EASE.back }, 0.5)
          .from(q(".trow .arrow-btn"), { scale: 0, rotation: -90, duration: 0.7, stagger: 0.07, ease: EASE.back }, 0.6);
        return () => hs?.revert();
      });
      // dark curtain: the Featured section rises over the cream
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => curtain(document.querySelector(".feature")));
    },
    { scope: root, dependencies: [on] },
  );

  const fine = () => typeof window !== "undefined" && window.matchMedia("(pointer: fine) and (min-width: 721px)").matches;
  const anchor = useRef({ x: 0, y: 0 });
  const show = (i: number, e?: React.PointerEvent) => {
    if (!fine() || !collections[i].preview.length) { hide(); return; }
    // park the preview in the empty space right of the price, level with the hovered row
    const row = (e?.currentTarget as HTMLElement) ?? null;
    if (row) {
      const price = row.querySelector(".trow__price") as HTMLElement;
      const pr = price.getBoundingClientRect(), rr = row.getBoundingClientRect();
      anchor.current = { x: pr.left + 90, y: rr.top + rr.height / 2 - 110 };
      if (active < 0) gsap.set(prev.current, { x: clampX(e!.clientX), y: anchor.current.y });
    }
    setActive(i);
    gsap.to(prev.current, { autoAlpha: 1, scale: 1, duration: 0.6, ease: EASE.out, overwrite: "auto" });
  };
  const hide = () => {
    setActive(-1);
    gsap.to(prev.current, { autoAlpha: 0, scale: 0.85, duration: 0.4, ease: EASE.out, overwrite: "auto" });
  };
  // the stack trails the cursor but is kept in the free space right of the price column,
  // so it never covers a name, a price or the arrow button
  const clampX = (cx: number) => {
    const max = window.innerWidth - 300;
    return Math.max(anchor.current.x, Math.min(max, cx + 60));
  };
  const move = (e: React.PointerEvent) => {
    const row = (e.target as HTMLElement).closest(".trow--item") as HTMLElement | null;
    if (!row) return;
    const rr = row.getBoundingClientRect();
    movers.current?.x(clampX(e.clientX));
    movers.current?.y(Math.max(16, Math.min(window.innerHeight - 260, rr.top + rr.height / 2 - 110 + (e.clientY - rr.top - rr.height / 2) * 0.4)));
  };
  const press = (e: React.MouseEvent<HTMLAnchorElement>) => {
    gsap.fromTo(e.currentTarget, { scale: 0.985 }, { scale: 1, duration: 0.6, ease: EASE.spring });
    if (prev.current) gsap.to(prev.current, { scale: 1.15, autoAlpha: 0, duration: 0.6, ease: EASE.cine });
  };

  useEffect(() => {
    if (active < 0) return;
    const onScroll = () => hide();
    window.addEventListener("scroll", onScroll, { passive: true, once: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [active]);

  useEffect(() => {
    if (active < 0 || !prev.current) return;
    gsap.fromTo(prev.current.querySelectorAll(".preview__card"),
      { rotation: (k: number) => (k ? 16 : -20), scale: 0.85, autoAlpha: 0 },
      { rotation: (k: number) => (k ? 6 : -8), scale: 1, autoAlpha: 1, duration: 0.7, ease: EASE.out, stagger: 0.06 });
  }, [active]);

  const imgs = active >= 0 ? collections[active].preview : [];

  return (
    <section ref={root} className="collections" id="collections" aria-labelledby="col-title">
      <div className="wrap">
        <div className="sec-head">
          <div className="sec-head__title">
            <span className="round round--lime" aria-hidden><img src="/icons/chef-dark.svg" width={20} height={20} alt="" loading="lazy" /></span>
            <h2 id="col-title">Browse collections</h2>
          </div>
          <p className="sec-head__desc">Beautifully designed cookware and essentials for every kitchen.</p>
          <PillButton href={mailto("All products")}>All products</PillButton>
        </div>

        <div className="table" onPointerLeave={hide} onPointerMove={move}>
          <div className="trow trow--head" aria-hidden>
            <span className="trow__line" />
            <div><img src="/icons/c-chef-dim.svg" width={16} height={16} alt="" style={{ opacity: 0.6 }} loading="lazy" />Collections</div>
            <div><img src="/icons/c-chef-dim.svg" width={16} height={16} alt="" style={{ opacity: 0.6 }} loading="lazy" />Includes</div>
            <div><img src="/icons/c-chef-dim.svg" width={16} height={16} alt="" style={{ opacity: 0.6 }} loading="lazy" />Starting from</div>
          </div>
          {collections.map((c, i) => (
            <a
              key={c.name}
              href={mailto(c.name)}
              className="trow trow--item"
              onPointerEnter={(e) => show(i, e)}
              onClick={press}
              aria-label={`${c.name}: ${c.items.join(", ")}, from $${c.price}`}
            >
              <h3 className="trow__name"><span>{c.name}</span></h3>
              <div className="trow__items">
                {c.items.map((it) => <span className="pill" key={it}>{it}</span>)}
              </div>
              <p className="trow__price">${c.price}</p>
              <span className="arrow-btn" aria-hidden><span><img src="/icons/arrow-right-lime.svg" width={16} height={16} alt="" loading="lazy" /></span></span>
              <span className="trow__line" aria-hidden />
            </a>
          ))}
        </div>
      </div>

      <div ref={prev} className="preview" aria-hidden>
        {imgs.map((src, k) => (
          <div key={src + active} className="preview__card" style={{ left: k ? 110 : 0, top: k ? 70 : 0, zIndex: k ? 0 : 1 }}>
            <img src={src} alt="" />
          </div>
        ))}
      </div>
    </section>
  );
}
