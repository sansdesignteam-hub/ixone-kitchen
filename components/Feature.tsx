"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { heroTags } from "@/lib/data";
import PillButton from "./PillButton";

export default function Feature() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      // the active tag steps down as the section scrolls by
      const tags = q(".hero__tags li");
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(q(".feature__word span"), { yPercent: 105, duration: 1.4, stagger: 0.06, scrollTrigger: { trigger: root.current, start: "top 80%" } });
        gsap.from(q(".feature__top > p, .feature__tags"), { opacity: 0, y: 20, duration: 1, scrollTrigger: { trigger: root.current, start: "top 80%" } });
        const media = q(".feature__media")[0];
        gsap.fromTo(media, { clipPath: "inset(18% 12% 18% 12% round 32px)" }, { clipPath: "inset(0% 0% 0% 0% round 32px)", duration: 1.6, ease: "expo.inOut", scrollTrigger: { trigger: media, start: "top 80%" } });
        gsap.fromTo(q(".feature__media img"), { yPercent: -7, scale: 1.15 }, { yPercent: 7, scale: 1, ease: "none", scrollTrigger: { trigger: media, start: "top bottom", end: "bottom top", scrub: true } });
        gsap.fromTo(q(".feature__thumb"), { y: 120 }, { y: -40, ease: "none", scrollTrigger: { trigger: media, start: "top bottom", end: "bottom top", scrub: true } });
        gsap.from(q(".feature__right .line-mask > span"), { yPercent: 110, duration: 1.2, stagger: 0.08, scrollTrigger: { trigger: q(".feature__right")[0], start: "top 80%" } });
        gsap.from(q(".feature__right .round-pair"), { scale: 0, rotation: -90, duration: 0.9, stagger: 0.1, ease: "back.out(2)", scrollTrigger: { trigger: q(".feature__right")[0], start: "top 75%" } });
        gsap.from(q(".feature__price b"), { textContent: 0, duration: 1.6, ease: "power2.out", snap: { textContent: 1 }, scrollTrigger: { trigger: q(".feature__buy")[0], start: "top 90%" } });
      });
      const st = gsap.matchMedia();
      st.add("all", () => {
        gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 60%", end: "bottom 40%", onUpdate: (s) => {
          const i = Math.min(tags.length - 1, Math.floor(s.progress * tags.length));
          tags.forEach((t, k) => t.classList.toggle("is-active", k === i));
        } } });
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} className="feature wrap" id="about" aria-labelledby="ft-title">
      <div className="feature__top">
        <p className="hero__desc">Beautifully designed cookware and essentials for every kitchen.</p>
        <p className="feature__word" aria-label="IXONE">
          {"IXONE".split("").map((c, i) => <span key={i} aria-hidden>{c}</span>)}
        </p>
        <ul className="hero__tags label feature__tags" aria-label="Our values">
          {heroTags.map((t, i) => (
            <li key={t} className={i === 0 ? "is-active" : ""}>
              {t}
              <img src="/icons/f-tri.svg" width={16} height={16} alt="" />
            </li>
          ))}
        </ul>
      </div>
      <div className="feature__body">
        <div className="feature__media">
          <img src="/img/g-2.webp" alt="IXONE air fryer in oak finish on a dark green table" width={1122} height={1402} loading="lazy" />
        </div>
        <div className="feature__right">
          <h2 className="statement" id="ft-title">
            <span className="line-mask"><span>Designed for modern</span></span>
            <span className="row">
              <span className="line-mask"><span>kitchen</span></span>
              <span className="round-pair overlap" aria-hidden>
                <span className="round"><img src="/icons/pot-white.svg" width={20} height={20} alt="" /></span>
                <span className="round round--lime"><img src="/icons/chef-dark.svg" width={20} height={20} alt="" /></span>
              </span>
              <span className="line-mask"><span>where</span></span>
            </span>
            <span className="line-mask"><span>beauty meets everyday</span></span>
            <span className="line-mask"><span>performance</span></span>
          </h2>
          <div className="feature__thumb">
            <img src="/img/f-airfryer-open.webp" alt="Air fryer with its basket pulled out" width={560} height={700} loading="lazy" />
          </div>
          <div className="feature__buy">
            <p className="feature__price">Get for only $<b>89</b></p>
            <PillButton href="#contact">Learn more</PillButton>
          </div>
        </div>
      </div>
    </section>
  );
}
