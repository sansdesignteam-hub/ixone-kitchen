"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef } from "react";
import { gsap, useGSAP, useDeferredMotion, EASE, finePointer, curtain } from "@/lib/gsap";
import { heroTags, mailto } from "@/lib/data";
import PillButton from "./PillButton";

const DEMO = "/assets/animations/featured/air-fryer-demo";

/**
 * Featured air fryer as a short scroll-driven commercial (desktop):
 *   01 brand reveal → 02 product focus → 03 drawer demonstration (generated clip, scrubbed) → 04 offer.
 * Tablet / mobile keep normal scrolling and play the clip once when it comes into view.
 */
export default function Feature() {
  const root = useRef<HTMLElement>(null);
  const on = useDeferredMotion();
  useGSAP(
    () => {
      if (!on) return;
      const q = gsap.utils.selector(root);
      const tags = q(".hero__tags li");
      const media = q(".feature__media")[0] as HTMLElement;
      const video = q(".feature__demo")[0] as HTMLVideoElement;
      const thumbVid = q(".feature__thumb video")[0] as HTMLVideoElement;
      const mm = gsap.matchMedia();

      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 1181px) and (min-height: 700px)" },
        (ctx) => {
          const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
          if (!motion) return;
          // brand reveal on entry
          gsap.from(q(".feature__word span[aria-hidden]"), { yPercent: 105, duration: 1.2, stagger: 0.06, ease: EASE.out, scrollTrigger: { trigger: root.current, start: "top 75%" } });
          gsap.from(q(".feature__top > p, .feature__tags"), { opacity: 0, y: 20, duration: 0.9, scrollTrigger: { trigger: root.current, start: "top 75%" } });
          gsap.fromTo(media, { clipPath: "inset(100% 0% 0% 0% round 32px)" }, { clipPath: "inset(0% 0% 0% 0% round 32px)", duration: 1.3, ease: EASE.cine, scrollTrigger: { trigger: media, start: "top 85%" } });

          if (!desktop) {
            gsap.from(q(".feature__right .line-mask > span"), { yPercent: 60, opacity: 0, rotation: 4, transformOrigin: "0% 100%", duration: 1, ease: EASE.expo, stagger: 0.09, scrollTrigger: { trigger: q(".feature__right")[0], start: "top 80%" } });
            gsap.from(q(".feature__right .round-pair .round"), { scale: 0, rotation: -120, duration: 0.9, stagger: 0.1, ease: EASE.back, scrollTrigger: { trigger: q(".feature__right")[0], start: "top 75%" } });
            // lighter version: no pin, parallax and a one-shot demo when in view
            gsap.fromTo(q(".feature__zoom"), { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1, ease: "none", scrollTrigger: { trigger: media, start: "top bottom", end: "bottom top", scrub: true } });
            gsap.from(q(".feature__price b"), { textContent: 0, duration: 1.4, ease: "power2.out", snap: { textContent: 1 }, immediateRender: false, scrollTrigger: { trigger: q(".feature__buy")[0], start: "top 88%" } });
            const io = new IntersectionObserver(([en]) => {
              if (en.isIntersecting) { video.play().catch(() => {}); gsap.to(video, { autoAlpha: 1, duration: 0.6 }); }
              else video.pause();
            }, { threshold: 0.6 });
            io.observe(media);
            return () => io.disconnect();
          }

          // ── pinned commercial
          const img = q(".feature__zoom")[0];
          const shade = q(".feature__shade")[0];
          let dur = 0;
          const seek = (p: number) => {
            if (!dur || video.readyState < 1) return;
            const t = Math.min(dur - 0.05, Math.max(0, p * dur));
            if (Math.abs(video.currentTime - t) > 0.03) video.currentTime = t;
          };
          const onMeta = () => { dur = video.duration; };
          video.addEventListener("loadedmetadata", onMeta);
          if (video.readyState >= 1) onMeta();
          video.preload = "auto";
          video.load();

          const demo = { p: 0 };
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: q(".feature__body")[0], start: "center center", end: "+=110%", pin: true, scrub: 0.6, anticipatePin: 1 },
          });
          tl
            // 01 brand reveal (0–20%): product lit up out of the dark
            .fromTo(shade, { opacity: 0.55 }, { opacity: 0, duration: 0.2 }, 0)
            .fromTo(img, { scale: 1.18 }, { scale: 1.06, duration: 0.2 }, 0)
            // 02 product focus (20–45%): slow push-in with a little perspective
            .to(img, { scale: 1.14, rotationY: -4, transformPerspective: 1200, duration: 0.25 }, 0.2)
            // the statement types itself in line by line while the product comes into focus
            .from(q(".feature__right .line-mask > span"), { yPercent: 115, rotation: 4, transformOrigin: "0% 100%", duration: 0.1, ease: "power3.out", stagger: 0.035 }, 0.04)
            .from(q(".feature__right .round-pair .round"), { scale: 0, rotation: -120, duration: 0.1, ease: "back.out(1.8)", stagger: 0.03 }, 0.1)
            // 03 demonstration (45–75%): the generated clip takes over and scrubs the drawer open
            .to(video, { autoAlpha: 1, duration: 0.05 }, 0.45)
            .to(demo, { p: 1, duration: 0.3, onUpdate: () => seek(demo.p) }, 0.45)
            // 04 offer (75–100%): thumb rises, price counts, CTA lands
            .fromTo(q(".feature__thumb"), { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 0.12 }, 0.75)
            // opacity (not visibility) so the CTA stays reachable by keyboard before it is revealed
            .fromTo(q(".feature__buy"), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.08 }, 0.78)
            .from(q(".feature__price b"), { textContent: 0, snap: { textContent: 1 }, duration: 0.12 }, 0.8)
            .from(q(".feature__buy .btn-pill"), { scale: 0.8, duration: 0.1 }, 0.88);
          return () => video.removeEventListener("loadedmetadata", onMeta);
        },
      );

      // the value tags step down as the section scrolls by
      mm.add("all", () => {
        gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 60%", end: "bottom 40%", onUpdate: (s) => {
          const i = Math.min(tags.length - 1, Math.floor(s.progress * tags.length));
          tags.forEach((t, k) => t.classList.toggle("is-active", k === i));
        } } });
      });

      // cream Reviews section rises over the end of the commercial
      mm.add("(prefers-reduced-motion: no-preference)", () => curtain(document.querySelector(".reviews")));

      // secondary image: hover plays the demo clip, back to the photo when it ends
      const thumb = q(".feature__thumb")[0] as HTMLElement;
      const play = () => {
        if (!finePointer()) return;
        thumbVid.currentTime = 0;
        thumbVid.play().then(() => gsap.to(thumbVid, { autoAlpha: 1, duration: 0.35 })).catch(() => {});
      };
      const stop = () => { gsap.to(thumbVid, { autoAlpha: 0, duration: 0.35, onComplete: () => thumbVid.pause() }); };
      thumb.addEventListener("pointerenter", play);
      thumb.addEventListener("pointerleave", stop);
      thumbVid.addEventListener("ended", stop);
      return () => {
        thumb.removeEventListener("pointerenter", play);
        thumb.removeEventListener("pointerleave", stop);
        thumbVid.removeEventListener("ended", stop);
      };
    },
    { scope: root, dependencies: [on] },
  );
  return (
    <section ref={root} className="feature wrap" id="about" aria-labelledby="ft-title">
      <div className="feature__top">
        <p className="hero__desc">Beautifully designed cookware and essentials for every kitchen.</p>
        <p className="feature__word">
          <span className="sr-only">IXONE</span>
          {"IXONE".split("").map((c, i) => <span key={i} aria-hidden>{c}</span>)}
        </p>
        <ul className="hero__tags label feature__tags" aria-label="Our values">
          {heroTags.map((t, i) => (
            <li key={t} className={i === 0 ? "is-active" : ""}>
              {t}
              <img src="/icons/f-tri.svg" width={16} height={16} alt="" loading="lazy" />
            </li>
          ))}
        </ul>
      </div>
      <div className="feature__body">
        <div className="feature__media">
          <div className="feature__zoom">
          <img src="/img/g-2.webp" alt="IXONE air fryer in oak finish on a dark green table" width={1122} height={1402} loading="lazy" />
          <video className="feature__demo" muted playsInline preload="none" aria-hidden tabIndex={-1}>
            <source src={`${DEMO}.webm`} type="video/webm" />
            <source src={`${DEMO}.mp4`} type="video/mp4" />
          </video>
          </div>
          <span className="feature__shade" aria-hidden />
        </div>
        <div className="feature__right">
          <h2 className="statement" id="ft-title">
            <span className="line-mask"><span>Designed for modern</span></span>
            <span className="row">
              <span className="line-mask"><span>kitchen</span></span>
              <span className="round-pair overlap" aria-hidden>
                <span className="round"><img src="/icons/pot-white.svg" width={20} height={20} alt="" loading="lazy" /></span>
                <span className="round round--lime"><img src="/icons/chef-dark.svg" width={20} height={20} alt="" loading="lazy" /></span>
              </span>
              <span className="line-mask"><span>where</span></span>
            </span>
            <span className="line-mask"><span>beauty meets everyday</span></span>
            <span className="line-mask"><span>performance</span></span>
          </h2>
          <div className="feature__thumb" data-cursor="play">
            <img src="/img/f-airfryer-open.webp" alt="Air fryer with its basket pulled out" width={560} height={700} loading="lazy" />
            <video muted playsInline preload="none" aria-hidden tabIndex={-1}>
              <source src={`${DEMO}-thumb.webm`} type="video/webm" />
              <source src={`${DEMO}-thumb.mp4`} type="video/mp4" />
            </video>
            <span className="feature__play" aria-hidden />
          </div>
          <div className="feature__buy">
            <p className="feature__price">Get for only $<b>89</b></p>
            <PillButton href={mailto("Learn more, air fryer")}>Learn more</PillButton>
          </div>
        </div>
      </div>
    </section>
  );
}
