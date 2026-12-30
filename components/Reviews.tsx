"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, useDeferredMotion, charsRise, reduced, finePointer, SplitText, EASE, curtain } from "@/lib/gsap";
import { mailto, reviewProducts, reviews } from "@/lib/data";
import PillButton from "./PillButton";

const R = reviews.length;

export default function Reviews() {
  const root = useRef<HTMLElement>(null);
  const [r, setR] = useState(0); // active review; its quote, photo, person and product cards change together
  const rv = reviews[r];
  const splitRef = useRef<SplitText | null>(null);
  const dirRef = useRef<1 | -1>(1);
  const [playing, setPlaying] = useState(false);
  const busy = useRef(false);

  const on = useDeferredMotion();
  useGSAP(
    () => {
      if (!on) return;
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const go = { trigger: q(".reviews__grid")[0], start: "top 78%" };
        const hs = charsRise(q(".sec-head h2")[0], { trigger: root.current, start: "top 60%" });
        gsap.from(q(".sec-head__title .round"), { scale: 0, rotation: -90, duration: 0.9, ease: EASE.back, scrollTrigger: { trigger: root.current, start: "top 60%" } });
        gsap.from(q(".sec-head .btn-pill"), { y: 24, opacity: 0, duration: 0.9, delay: 0.2, scrollTrigger: { trigger: root.current, start: "top 60%" } });
        const split = SplitText.create(q(".quote blockquote p"), { type: "lines", mask: "lines", aria: "none" });
        splitRef.current = split;
        const tl = gsap.timeline({ scrollTrigger: go });
        tl.fromTo(q(".quote__img"), { clipPath: "inset(100% 0% 0% 0% round 16px)" }, { clipPath: "inset(0% 0% 0% 0% round 16px)", duration: 1.2, ease: EASE.cine }, 0)
          .fromTo(q(".quote__img img, .quote__img video"), { scale: 1.25 }, { scale: 1, duration: 1.6, ease: EASE.out }, 0)
          .from(q(".rcol"), { y: 60, opacity: 0, duration: 1, stagger: 0.12 }, 0.2)
          .from(split.lines, { yPercent: 105, duration: 0.8, stagger: 0.07 }, 0.45)
          .from(q(".quote__who"), { y: 20, opacity: 0, duration: 0.8 }, 0.9);
        return () => { split.revert(); hs?.revert(); splitRef.current = null; };
      });
      // dark footer wipes in over the cream
      mm.add("(prefers-reduced-motion: no-preference)", () => curtain(document.querySelector(".footer"), { from: "inset(18% 0% 0% 0% round 80px 80px 0px 0px)" }));

      // product cards tilt toward the pointer
      if (finePointer() && !reduced()) {
        const cards = q(".pcard__img") as HTMLElement[];
        const offs: (() => void)[] = [];
        cards.forEach((c) => {
          const rx = gsap.quickTo(c, "rotationX", { duration: 0.6, ease: EASE.out });
          const ry = gsap.quickTo(c, "rotationY", { duration: 0.6, ease: EASE.out });
          gsap.set(c, { transformPerspective: 800 });
          const mv = (e: PointerEvent) => {
            const b = c.getBoundingClientRect();
            ry(((e.clientX - b.left) / b.width - 0.5) * 12);
            rx(-((e.clientY - b.top) / b.height - 0.5) * 10);
          };
          const lv = () => { rx(0); ry(0); };
          c.addEventListener("pointermove", mv);
          c.addEventListener("pointerleave", lv);
          offs.push(() => { c.removeEventListener("pointermove", mv); c.removeEventListener("pointerleave", lv); });
        });
        return () => { offs.forEach((f) => f()); mm.revert(); };
      }
      return () => mm.revert();
    },
    { scope: root, dependencies: [on] },
  );

  // directional hand-over: quote, photo, person and both product cards leave together in the travel direction,
  // then the next review comes in the same way, so everything stays in sync
  const enterClip = (d: number) => (d > 0 ? "inset(0% 0% 0% 100% round 16px)" : "inset(0% 100% 0% 0% round 16px)");
  const leaveClip = (d: number) => (d > 0 ? "inset(0% 100% 0% 0% round 16px)" : "inset(0% 0% 0% 100% round 16px)");
  const shift = (d: 1 | -1) => {
    if (busy.current) return;
    pause();
    if (reduced()) { setR((v) => (v + d + R) % R); return; }
    busy.current = true;
    dirRef.current = d;
    const q = gsap.utils.selector(root);
    const lines = splitRef.current?.lines ?? q(".quote blockquote p");
    gsap.timeline({ onComplete: () => setR((v) => (v + d + R) % R) })
      .to(q(".pcard__img"), { clipPath: leaveClip(d), duration: 0.45, ease: EASE.cine, stagger: 0.05 }, 0)
      .to(q(".pcard__img img"), { xPercent: -20 * d, duration: 0.45, ease: EASE.cine, stagger: 0.05 }, 0)
      .to(q(".pcard__meta"), { y: -12, opacity: 0, duration: 0.3, stagger: 0.04 }, 0)
      .to(q(".quote__img"), { clipPath: leaveClip(d), duration: 0.5, ease: EASE.cine }, 0.05)
      .to(q(".quote__img > img"), { xPercent: -15 * d, scale: 1.08, duration: 0.5, ease: EASE.cine }, 0.05)
      .to(lines, { yPercent: -105, duration: 0.4, ease: "power3.in", stagger: 0.03 }, 0)
      .to(q(".quote__who"), { y: -14, opacity: 0, duration: 0.3 }, 0.05);
  };

  // after the next review renders: re-split its text and bring every part in
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (reduced()) return;
    const d = dirRef.current;
    const q = gsap.utils.selector(root);
    splitRef.current?.revert();
    const split = SplitText.create(q(".quote blockquote p"), { type: "lines", mask: "lines", aria: "none" });
    splitRef.current = split;
    gsap.timeline({ onComplete: () => { busy.current = false; } })
      .fromTo(q(".quote__img"), { clipPath: enterClip(d) }, { clipPath: "inset(0% 0% 0% 0% round 16px)", duration: 0.8, ease: EASE.cine }, 0)
      .fromTo(q(".quote__img > img"), { xPercent: 15 * d, scale: 1.15 }, { xPercent: 0, scale: 1, duration: 1, ease: EASE.out }, 0)
      .fromTo(split.lines, { yPercent: 105 }, { yPercent: 0, duration: 0.7, ease: EASE.out, stagger: 0.06 }, 0.2)
      .fromTo(q(".quote__who"), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, 0.45)
      .fromTo(q(".pcard__img"), { clipPath: enterClip(d) }, { clipPath: "inset(0% 0% 0% 0% round 16px)", duration: 0.8, ease: EASE.cine, stagger: 0.07 }, 0.05)
      .fromTo(q(".pcard__img img"), { xPercent: 20 * d, scale: 1.15 }, { xPercent: 0, scale: 1, duration: 1, ease: EASE.out, stagger: 0.07 }, 0.05)
      .fromTo(q(".pcard__meta"), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.05 }, 0.3);
  }, [r]);

  // swipe on touch, arrow keys inside the grid
  const swipe = useRef({ x: 0, on: false });
  const onDown = (e: React.PointerEvent) => { if (e.pointerType !== "mouse") swipe.current = { x: e.clientX, on: true }; };
  const onUp = (e: React.PointerEvent) => {
    if (!swipe.current.on) return;
    swipe.current.on = false;
    const dx = e.clientX - swipe.current.x;
    if (Math.abs(dx) > 50) shift(dx < 0 ? 1 : -1);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); shift(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); shift(-1); }
  };

  // lifestyle clip: plays on hover (desktop) or with the button (touch), muted, crossfades over the photo
  const vid = useRef<HTMLVideoElement>(null);
  const play = () => {
    const v = vid.current;
    if (!v) return;
    v.play().then(() => { setPlaying(true); gsap.to(v, { autoAlpha: 1, duration: 0.5 }); }).catch(() => {});
  };
  const pause = () => {
    const v = vid.current;
    if (!v) return;
    setPlaying(false);
    gsap.to(v, { autoAlpha: 0, duration: 0.5, onComplete: () => v.pause() });
  };

  const card = (k: number) => {
    const p = reviewProducts[k];
    return (
      <div className="pcard">
        <div className="pcard__img" data-cursor="view"><img src={p.src} alt={p.name} width={700} height={560} loading="lazy" /></div>
        <p className="pcard__meta">{p.name}<span>{p.sub}</span></p>
      </div>
    );
  };

  return (
    <section ref={root} className="reviews" id="reviews" aria-labelledby="rv-title">
      <div className="wrap">
        <div className="sec-head">
          <div className="sec-head__title">
            <span className="round round--lime" aria-hidden><img src="/icons/star.svg" width={20} height={20} alt="" loading="lazy" /></span>
            <h2 id="rv-title">Reviews from our customers</h2>
          </div>
          <PillButton href={mailto("Learn more, reviews")}>Learn more</PillButton>
        </div>

        <div className="reviews__grid" onPointerDown={onDown} onPointerUp={onUp} onKeyDown={onKey}>
          <div className="rcol">
            <button type="button" className="arrow-btn" aria-label="Previous review" onClick={() => shift(-1)}>
              <span><img src="/icons/arrow-right-lime.svg" width={16} height={16} alt="" className="flip-x" loading="lazy" /></span>
            </button>
            {card(rv.cards[0])}
          </div>

          <figure className="quote" style={{ margin: 0 }}>
            <div
              className="quote__img"
              data-cursor={rv.video ? "play" : "view"}
              onPointerEnter={(e) => rv.video && e.pointerType === "mouse" && !reduced() && play()}
              onPointerLeave={(e) => rv.video && e.pointerType === "mouse" && pause()}
            >
              <img src={rv.img} alt={rv.alt} width={700} height={933} loading="lazy" style={{ objectPosition: rv.pos }} />
              {rv.video && (
                <>
                  <video ref={vid} muted loop playsInline preload="none" aria-hidden tabIndex={-1}>
                    <source src={`${rv.video}.webm`} type="video/webm" />
                    <source src={`${rv.video}.mp4`} type="video/mp4" />
                  </video>
                  <button type="button" className="quote__play" onClick={() => (playing ? pause() : play())} aria-label={playing ? "Pause kitchen clip" : "Play kitchen clip"}>
                    <span aria-hidden>{playing ? "❚❚" : "▶"}</span>
                  </button>
                </>
              )}
            </div>
            <div className="quote__body" aria-live="polite">
              <blockquote key={r}>
                <p>{rv.quote}</p>
              </blockquote>
              <figcaption className="quote__who">
                <img src={rv.avatar} alt="" width={44} height={44} loading="lazy" />
                <div>{rv.name}<span>{rv.role}</span></div>
              </figcaption>
            </div>
          </figure>

          <p className="reviews__count" aria-hidden>0{r + 1} / 0{R}</p>
          <div className="rcol rcol--end">
            {card(rv.cards[1])}
            <button type="button" className="arrow-btn" aria-label="Next review" onClick={() => shift(1)}>
              <span><img src="/icons/arrow-right-lime.svg" width={16} height={16} alt="" loading="lazy" /></span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
