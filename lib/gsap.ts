"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { useEffect, useState } from "react";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/* Motion tokens (brief §3): one language for the whole site. */
export const EASE = {
  out: "power3.out", // primary
  cine: "power4.inOut", // cinematic / section transitions
  expo: "expo.out", // long product settles
  spring: "elastic.out(1, 0.45)", // magnetic return
  back: "back.out(1.8)", // small springy entrances
};
export const DUR = { micro: 0.22, btn: 0.4, enter: 0.9, product: 1.1, section: 1.2 };
export const STAGGER = { tight: 0.05, base: 0.08 };

gsap.defaults({ ease: EASE.out, duration: DUR.enter });

export const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const finePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(pointer: fine) and (min-width: 1025px)").matches;

/** Resolves when the preloader hands over to the page (or at once when there is none). */
export const whenReady = (cb: () => void) => {
  if (typeof window === "undefined") return () => {};
  const w = window as unknown as { __ixoneReady?: boolean };
  if (w.__ixoneReady || !document.querySelector(".preloader")) { cb(); return () => {}; }
  const on = () => cb();
  window.addEventListener("ixone:ready", on, { once: true });
  return () => window.removeEventListener("ixone:ready", on);
};

/**
 * Below-the-fold sections set up their motion one at a time after the intro hands over, each in its own
 * task, so hydration never blocks the main image. The queue keeps page order, which ScrollTrigger needs
 * for the pinned section to push the triggers after it.
 */
const queue: (() => void)[] = [];
let pumping = false;
const idle = (cb: () => void) =>
  typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(cb, { timeout: 300 }) : window.setTimeout(cb, 30);
const pump = () => {
  const next = queue.shift();
  if (next) { next(); idle(pump); return; }
  pumping = false;
  if (document.readyState === "complete") ScrollTrigger.refresh(); // otherwise ScrollTrigger does it on load
};
export const useDeferredMotion = () => {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const job = () => setOn(true);
    queue.push(job);
    const off = whenReady(() => { if (!pumping) { pumping = true; idle(pump); } });
    return () => { off(); const i = queue.indexOf(job); if (i > -1) queue.splice(i, 1); };
  }, []);
  return on;
};

/**
 * Section hand-over: the incoming section rises over the previous one through a
 * rounded mask, scrubbed so it plays the same way scrolling up.
 */
export const curtain = (el: Element | null, opts: { from?: string; start?: string; end?: string } = {}) => {
  if (!el) return;
  gsap.fromTo(
    el,
    { clipPath: opts.from ?? "inset(14% 3% 0% 3% round 64px 64px 0px 0px)" },
    {
      clipPath: "inset(0% 0% 0% 0% round 0px 0px 0px 0px)", ease: "none",
      scrollTrigger: { trigger: el, start: opts.start ?? "top bottom", end: opts.end ?? "top 35%", scrub: true },
    },
  );
};

// Kinetic heading: characters rise out of a per-word mask with a slight tilt, staggered left to right.
// Returns the split so the caller's matchMedia/context cleanup can revert it.
export const charsRise = (el: Element | null, trigger: ScrollTrigger.Vars) => {
  if (!el) return null;
  const split = SplitText.create(el, { type: "words,chars", mask: "words", aria: "auto" });
  gsap.from(split.chars, {
    yPercent: 115, rotation: 8, transformOrigin: "0% 100%",
    duration: 1, ease: EASE.expo, stagger: 0.022,
    scrollTrigger: trigger,
  });
  return split;
};

export { gsap, ScrollTrigger, SplitText, useGSAP };
