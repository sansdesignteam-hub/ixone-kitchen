"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef } from "react";
import { gsap, useGSAP, useDeferredMotion, EASE, finePointer, reduced } from "@/lib/gsap";
import { sbSocials, SB_SITE, SB_EMAIL, mailto } from "@/lib/data";

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const on = useDeferredMotion();
  useGSAP(
    () => {
      if (!on) return;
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
    { scope: root, dependencies: [on] },
  );
  return (
    <footer ref={root} className="footer" id="contact">
      <div className="footer__stage">
        <div className="wrap footer__grid">
          <div className="footer__brand">
            <div>
              <img src="/icons/logo.svg" width={64} height={14} alt="IXONE" loading="lazy" />
              <p>Beautifully designed cookware and essentials for every kitchen.</p>
            </div>
            <div>
              <p className="bracket">[ Follow Sans Brothers ]</p>
              <div className="social">
                {sbSocials.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`Sans Brothers on ${s.label}`}>
                    <img src={`/icons/sb-${s.label.toLowerCase()}.svg`} width={14} height={14} alt="" loading="lazy" />
                  </a>
                ))}
              </div>
            </div>
          </div>
          <dl className="footer__info">
            <div>
              <dt>Concept project</dt>
              <dd>A concept project by <a href={SB_SITE} target="_blank" rel="noopener noreferrer"><strong>Sans Brothers</strong></a>.</dd>
            </div>
            <div>
              <dt>Business enquiry</dt>
              <dd><a href={mailto("Business enquiry")}>{SB_EMAIL}</a></dd>
            </div>
            <div className="footer__info-wide">
              <dt>Disclaimer</dt>
              <dd>IXONE is a concept project and is not for sale. Product images are AI-generated or edited.</dd>
            </div>
          </dl>
        </div>
        <p className="footer__word" aria-hidden>
          {"ixone".split("").map((c, i) => <span key={i}>{c}</span>)}
        </p>
        <p className="footer__legal">©IXONE x SANS BROTHERS</p>
      </div>
    </footer>
  );
}
