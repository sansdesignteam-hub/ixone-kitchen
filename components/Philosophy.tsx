"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef } from "react";
import { gsap, useGSAP, EASE } from "@/lib/gsap";
import Socials from "./Socials";

const W = ({ t }: { t: string }) => (
  <span className="grp">
    {t.split(" ").map((w, i, a) => (
      <span className="w" key={i}>{w}{i < a.length - 1 ? " " : ""}</span>
    ))}
  </span>
);

export default function Philosophy() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const st = { trigger: q(".statement")[0], start: "top 85%", end: "bottom 45%", scrub: 0.6 };
        // kinetic statement: each word goes from muted grey to white with the scroll, both directions
        gsap.fromTo(q(".statement .w"), { color: "#777a74" }, { color: "#ffffff", stagger: 0.12, ease: "none", scrollTrigger: st });
        // the arrow lines extend and the icon pair turns as the words light up
        gsap.fromTo(q(".arrowline"), { scaleX: 0 }, { scaleX: 1, ease: "none", stagger: 0.3, scrollTrigger: st });
        gsap.fromTo(q(".statement .round-pair"), { scale: 0.4, rotation: -120 }, { scale: 1, rotation: 0, ease: "none", scrollTrigger: { ...st, end: "center 55%" } });
        gsap.from(q(".about__left > *"), { y: 20, opacity: 0, duration: 0.9, stagger: 0.08, scrollTrigger: { trigger: root.current, start: "top 80%" } });
        gsap.from(q(".about__left .social a"), { scale: 0, rotation: -60, duration: 0.8, stagger: 0.07, ease: EASE.back, scrollTrigger: { trigger: root.current, start: "top 80%" } });
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} className="about wrap" id="philosophy" aria-labelledby="ph-title">
      <div className="about__inner">
        <div className="about__left">
          <p className="eyebrow label" id="ph-title">
            <img src="/icons/a-tri.svg" width={16} height={16} alt="" />What we believe
          </p>
          <div>
            <p className="bracket">[ Follow our social media ]</p>
            <Socials variant="outline" />
          </div>
        </div>
        <h2 className="statement">
          <span className="row"><W t="We don't just create kitchen products" /></span>
          <span className="row">
            <img className="arrowline" src="/icons/line-arrow.svg" width={64} height={9} alt="" />
            <W t="we design rituals" />
            <span className="round-pair overlap" aria-hidden>
              <span className="round"><img src="/icons/pot-white.svg" width={20} height={20} alt="" /></span>
              <span className="round round--lime"><img src="/icons/chef-dark.svg" width={20} height={20} alt="" /></span>
            </span>
            <W t="moments" />
          </span>
          <span className="row">
            <W t="and bring thoughtful living" />
            <img className="arrowline" src="/icons/line-arrow.svg" width={64} height={9} alt="" />
          </span>
          <span className="row"><W t="to every home" /></span>
        </h2>
      </div>
    </section>
  );
}
