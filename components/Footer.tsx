"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import Socials from "./Socials";

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(q(".footer__word span"), {
          yPercent: 70, ease: "none", stagger: 0.06,
          scrollTrigger: { trigger: root.current, start: "top 85%", end: "bottom bottom", scrub: 0.8 },
        });
        gsap.from(q(".footer__brand > *, .footer__info > div"), { y: 30, opacity: 0, duration: 1, stagger: 0.06, scrollTrigger: { trigger: root.current, start: "top 85%" } });
      });
    },
    { scope: root },
  );
  return (
    <footer ref={root} className="footer" id="contact">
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
      <p className="footer__legal">© 2026 IXONE</p>
    </footer>
  );
}
