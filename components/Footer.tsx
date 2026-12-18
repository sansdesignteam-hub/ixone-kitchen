"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef } from "react";
import { gsap, useGSAP, EASE, finePointer, reduced } from "@/lib/gsap";
import Socials from "./Socials";
import { sbSocials } from "@/lib/data";

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const letters = q(".footer__word span") as HTMLElement[];
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // the oversized wordmark rises out of its mask as the page bottoms out, then settles exactly in place
        gsap.fromTo(letters, { yPercent: 75 }, {
          yPercent: 0, ease: "none", stagger: 0.06,
          scrollTrigger: { trigger: root.current, start: "top 85%", end: "bottom bottom", scrub: 0.8 },
        });
        const info = { trigger: root.current, start: "top 75%" };
        gsap.from(q(".footer__brand > div:first-child > *"), { y: 30, opacity: 0, duration: 0.9, stagger: 0.08, scrollTrigger: info });
        gsap.from(q(".footer__info > div"), { y: 30, opacity: 0, duration: 0.9, stagger: 0.1, delay: 0.15, scrollTrigger: info });
        gsap.from(q(".footer__credit > *"), { y: 24, opacity: 0, duration: 0.9, stagger: 0.1, scrollTrigger: { trigger: q(".footer__credit")[0], start: "top 95%" } });
        gsap.from(q(".footer .social a"), { scale: 0, rotation: -90, duration: 0.8, stagger: 0.08, ease: EASE.back, delay: 0.3, scrollTrigger: info });
      });

      // letters near the cursor lift and lean a little, then spring back (fine pointers only)
      if (!finePointer() || reduced()) return () => mm.revert();
      const word = q(".footer__word")[0] as HTMLElement;
      const ys = letters.map((l) => gsap.quickTo(l, "y", { duration: 0.6, ease: EASE.out }));
      const sk = letters.map((l) => gsap.quickTo(l, "skewX", { duration: 0.6, ease: EASE.out }));
      const sc = letters.map((l) => gsap.quickTo(l, "scaleY", { duration: 0.6, ease: EASE.out }));
      letters.forEach((l) => gsap.set(l, { transformOrigin: "50% 100%" }));
      const onMove = (e: PointerEvent) => {
        letters.forEach((l, i) => {
          const b = l.getBoundingClientRect();
          const cx = b.left + b.width / 2, cy = b.top + b.height * 0.55;
          const d = Math.hypot(e.clientX - cx, (e.clientY - cy) * 1.4);
          const f = Math.max(0, 1 - d / 420);
          ys[i](-f * 46); sk[i](((e.clientX - cx) / 420) * -10 * f); sc[i](1 + f * 0.06);
        });
      };
      const onLeave = () => letters.forEach((_, i) => { ys[i](0); sk[i](0); sc[i](1); });
      root.current!.addEventListener("pointermove", onMove);
      root.current!.addEventListener("pointerleave", onLeave);
      word.dataset.live = "1";
      return () => {
        root.current?.removeEventListener("pointermove", onMove);
        root.current?.removeEventListener("pointerleave", onLeave);
        mm.revert();
      };
    },
    { scope: root },
  );
  return (
    <footer ref={root} className="footer" id="contact">
      <div className="footer__stage">
      <div className="wrap footer__grid">
        <div className="footer__brand">
          <div>
            <img src="/icons/logo.svg" width={64} height={14} alt="IXONE" />
            <p>Beautifully designed cookware and essentials for every kitchen.</p>
          </div>
          <div>
            <p className="bracket">[ Follow our social media ]</p>
            <Socials variant="solid" />
          </div>
        </div>
        <dl className="footer__info">
          <div>
            <dt>Office address</dt>
            <dd>14 Dosan-daero 28-gil, Nonhyeon-dong, Gangnam-gu, Seoul</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd><a href="tel:+10317772026">(10-31) 777-2026</a></dd>
          </div>
          <div>
            <dt>Operational</dt>
            <dd>09.00 AM - 09.00 PM</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd><a href="mailto:ixone_ofc@gmail.com">ixone_ofc@gmail.com</a></dd>
          </div>
        </dl>
      </div>
      <p className="footer__word" aria-hidden>
        {"ixone".split("").map((c, i) => <span key={i}>{c}</span>)}
      </p>
      </div>
      <div className="wrap footer__credit">
        <div className="footer__credit-main">
          <p className="footer__credit-title">©IXONE x SANS BROTHERS</p>
          <p>A concept project by <strong>Sans Brothers</strong>.</p>
          <p className="footer__credit-note">IXONE is a concept project and is not for sale. Product and lifestyle images, video clips and the sample reviews are AI-generated or edited.</p>
        </div>
        <div>
          <p className="footer__credit-label">Business enquiry</p>
          <a className="footer__credit-link" href="mailto:hello@sansbrothers.com?subject=IXONE%20concept%20%E2%80%94%20Business%20enquiry">hello@sansbrothers.com</a>
        </div>
        <div>
          <p className="footer__credit-label">Follow Sans Brothers</p>
          <ul className="footer__credit-social">
            {sbSocials.map((s) => (
              <li key={s.label}><a className="footer__credit-link" href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a></li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
