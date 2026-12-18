"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { collections } from "@/lib/data";
import PillButton from "./PillButton";

export default function Collections() {
  const root = useRef<HTMLElement>(null);
  const prev = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number>(-1);
  const movers = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      movers.current = {
        x: gsap.quickTo(prev.current, "x", { duration: 0.7, ease: "power3.out" }),
        y: gsap.quickTo(prev.current, "y", { duration: 0.7, ease: "power3.out" }),
      };
      gsap.set(prev.current, { autoAlpha: 0, scale: 0.6 });
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(q(".sec-head > *"), { y: 30, opacity: 0, duration: 1, stagger: 0.08, scrollTrigger: { trigger: root.current, start: "top 75%" } });
        gsap.from(q(".trow"), { y: 40, opacity: 0, duration: 1, stagger: 0.09, scrollTrigger: { trigger: q(".table")[0], start: "top 80%" } });
      });
    },
    { scope: root },
  );

  const fine = () => typeof window !== "undefined" && window.matchMedia("(pointer: fine) and (min-width: 721px)").matches;
  const anchor = useRef({ x: 0, y: 0 });
  const show = (i: number, e?: React.PointerEvent) => {
    if (!fine()) return;
    // park the preview in the empty space right of the price, level with the hovered row
    const row = (e?.currentTarget as HTMLElement) ?? null;
    if (row) {
      const price = row.querySelector(".trow__price") as HTMLElement;
      const pr = price.getBoundingClientRect(), rr = row.getBoundingClientRect();
      anchor.current = { x: pr.left + 90, y: rr.top + rr.height / 2 - 110 };
      if (active < 0) gsap.set(prev.current, { x: anchor.current.x, y: anchor.current.y });
    }
    setActive(i);
    gsap.to(prev.current, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "expo.out", overwrite: "auto" });
  };
  const hide = () => {
    setActive(-1);
    gsap.to(prev.current, { autoAlpha: 0, scale: 0.6, duration: 0.45, ease: "power3.out", overwrite: "auto" });
  };
  const move = (e: React.PointerEvent) => {
    // small pull toward the cursor so the cards feel attached to the pointer
    const row = (e.target as HTMLElement).closest(".trow--item") as HTMLElement | null;
    if (!row) return;
    const rr = row.getBoundingClientRect();
    movers.current?.x(anchor.current.x + (e.clientX - rr.left - rr.width / 2) * 0.04);
    movers.current?.y(rr.top + rr.height / 2 - 110 + (e.clientY - rr.top - rr.height / 2) * 0.3);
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
      { rotation: (k: number) => (k ? 18 : -24), scale: 0.8 },
      { rotation: (k: number) => (k ? 4 : -10.17), scale: 1, duration: 0.8, ease: "expo.out" });
  }, [active]);

  const imgs = active >= 0 ? collections[active].preview : [];

  return (
    <section ref={root} className="collections" id="collections" aria-labelledby="col-title">
      <div className="wrap">
        <div className="sec-head">
          <div className="sec-head__title">
            <span className="round round--lime" aria-hidden><img src="/icons/chef-dark.svg" width={20} height={20} alt="" /></span>
            <h2 id="col-title">Browse collections</h2>
          </div>
          <p className="sec-head__desc">Beautifully designed cookware and essentials for every kitchen.</p>
          <PillButton href="#contact">All products</PillButton>
        </div>

        <div className="table" onPointerLeave={hide} onPointerMove={move}>
          <div className="trow trow--head" aria-hidden>
            <div><img src="/icons/c-chef-dim.svg" width={16} height={16} alt="" style={{ opacity: 0.6 }} />Collections</div>
            <div><img src="/icons/c-chef-dim.svg" width={16} height={16} alt="" style={{ opacity: 0.6 }} />Includes</div>
            <div><img src="/icons/c-chef-dim.svg" width={16} height={16} alt="" style={{ opacity: 0.6 }} />Starting from</div>
          </div>
          {collections.map((c, i) => (
            <a
              key={c.name}
              href="#contact"
              className="trow trow--item"
              onPointerEnter={(e) => show(i, e)}
              aria-label={`${c.name}: ${c.items.join(", ")}, from $${c.price}`}
            >
              <h3 className="trow__name">{c.name}</h3>
              <div className="trow__items">
                {c.items.map((it) => <span className="pill" key={it}>{it}</span>)}
              </div>
              <p className="trow__price">${c.price}</p>
              <span className="arrow-btn" aria-hidden><span><img src="/icons/arrow-right-lime.svg" width={16} height={16} alt="" /></span></span>
            </a>
          ))}
        </div>
      </div>

      <div ref={prev} className="preview" aria-hidden>
        {imgs.map((src, k) => (
          <div key={src + active} className="preview__card" style={{ left: k ? 120 : 0, top: k ? 80 : 0, zIndex: k ? 0 : 1 }}>
            <img src={src} alt="" />
          </div>
        ))}
      </div>
    </section>
  );
}
