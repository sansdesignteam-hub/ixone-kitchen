"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import { gsap, useGSAP, reduced } from "@/lib/gsap";
import { reviewProducts } from "@/lib/data";
import PillButton from "./PillButton";

const P = reviewProducts.length;

export default function Reviews() {
  const root = useRef<HTMLElement>(null);
  const [i, setI] = useState(0); // left card shows i, right card shows i + 1

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(q(".sec-head > *"), { y: 30, opacity: 0, duration: 1, stagger: 0.08, scrollTrigger: { trigger: root.current, start: "top 75%" } });
        gsap.from(q(".rcol, .quote__img, .quote__body > *"), { y: 60, opacity: 0, duration: 1.2, stagger: 0.1, scrollTrigger: { trigger: q(".reviews__grid")[0], start: "top 80%" } });
        gsap.fromTo(q(".quote__img img"), { scale: 1.18 }, { scale: 1, ease: "none", scrollTrigger: { trigger: q(".quote__img")[0], start: "top bottom", end: "bottom top", scrub: true } });
      });
    },
    { scope: root },
  );

  const shift = (d: 1 | -1) => {
    const cards = root.current!.querySelectorAll(".pcard");
    if (reduced()) { setI((v) => (v + d + P) % P); return; }
    gsap.to(cards, {
      opacity: 0, x: -30 * d, duration: 0.35, ease: "power2.in", stagger: 0.05,
      onComplete: () => {
        setI((v) => (v + d + P) % P);
        gsap.fromTo(cards, { opacity: 0, x: 30 * d }, { opacity: 1, x: 0, duration: 0.8, ease: "expo.out", stagger: 0.06 });
      },
    });
  };

  const Card = ({ k }: { k: number }) => {
    const p = reviewProducts[k];
    return (
      <div className="pcard">
        <div className="pcard__img"><img src={p.src} alt={p.name} width={700} height={560} loading="lazy" /></div>
        <p className="pcard__meta">{p.name}<span>{p.sub}</span></p>
      </div>
    );
  };

  return (
    <section ref={root} className="reviews" id="reviews" aria-labelledby="rv-title">
      <div className="wrap">
        <div className="sec-head">
          <div className="sec-head__title">
            <span className="round round--lime" aria-hidden><img src="/icons/star.svg" width={20} height={20} alt="" /></span>
            <h2 id="rv-title">Reviews from our customers</h2>
          </div>
          <PillButton href="#contact">Learn more</PillButton>
        </div>

        <div className="reviews__grid">
          <div className="rcol">
            <button type="button" className="arrow-btn" aria-label="Previous products" onClick={() => shift(-1)}>
              <span><img src="/icons/arrow-right-lime.svg" width={16} height={16} alt="" className="flip-x" /></span>
            </button>
            <Card k={i} />
          </div>

          <figure className="quote" style={{ margin: 0 }}>
            <div className="quote__img"><img src="/img/r-woman.webp" alt="Customer brewing pour-over coffee in her kitchen" width={700} height={933} loading="lazy" /></div>
            <div className="quote__body">
              <blockquote>
                <p>I love the coffee and tea kitchenware from this brand! The designs are beautiful and functional. Every morning feels special brewing coffee in their stylish mugs and elegant teapots.</p>
              </blockquote>
              <figcaption className="quote__who">
                <img src="/img/r-avatar.webp" alt="" width={44} height={44} />
                <div>Tsana<span>Writer</span></div>
              </figcaption>
            </div>
          </figure>

          <div className="rcol rcol--end">
            <Card k={(i + 1) % P} />
            <button type="button" className="arrow-btn" aria-label="Next products" onClick={() => shift(1)}>
              <span><img src="/icons/arrow-right-lime.svg" width={16} height={16} alt="" /></span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
