"use client";
import { useEffect, useRef } from "react";
import { gsap, EASE, DUR, finePointer, reduced } from "@/lib/gsap";

const MAGNETIC = ".btn-pill, button.round, .arrow-btn, .social a, [data-magnetic]";

/**
 * Contextual cursor (desktop fine pointers only, off for reduced motion) and the
 * magnetic pull on buttons. The native cursor is hidden only once this is running.
 * States come from the element under the pointer:
 *   a / button → ring grows · [data-cursor="drag|view|play"] → labelled disc · footer → big difference disc.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!finePointer() || reduced()) return;
    const html = document.documentElement;
    const d = dot.current!, r = ring.current!, label = r.querySelector("span")!;
    const dx = gsap.quickTo(d, "x", { duration: 0.08, ease: "none" });
    const dy = gsap.quickTo(d, "y", { duration: 0.08, ease: "none" });
    const rx = gsap.quickTo(r, "x", { duration: 0.35, ease: EASE.out });
    const ry = gsap.quickTo(r, "y", { duration: 0.35, ease: EASE.out });
    let state = "";
    let seen = false;

    const setState = (s: string, text = "") => {
      if (s === state) return;
      state = s;
      r.dataset.state = s;
      d.dataset.state = s;
      label.textContent = text;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!seen) { seen = true; gsap.set([d, r], { x: e.clientX, y: e.clientY }); html.classList.add("has-cursor"); gsap.to([d, r], { autoAlpha: 1, duration: 0.3 }); }
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
      const t = e.target as HTMLElement;
      const tagged = t.closest<HTMLElement>("[data-cursor]");
      if (tagged) setState(tagged.dataset.cursor!, tagged.dataset.cursor!.toUpperCase());
      else if (t.closest("a, button, [role=button], label, summary")) setState("link");
      else if (t.closest(".footer")) setState("footer");
      else setState("");
    };
    const onLeave = () => gsap.to([d, r], { autoAlpha: 0, duration: 0.2 });
    const onEnter = () => seen && gsap.to([d, r], { autoAlpha: 1, duration: 0.2 });
    const onDown = () => r.classList.add("is-down");
    const onUp = () => r.classList.remove("is-down");

    // magnetic: elements lean toward the pointer, grow a touch, spring back on leave, dip on press.
    // GSAP owns these transforms (x / y / scale) so they compose with any reveal tween on the same element.
    const movers = new WeakMap<HTMLElement, { x: (v: number) => void; y: (v: number) => void }>();
    const getMover = (el: HTMLElement) => {
      let m = movers.get(el);
      if (!m) {
        m = { x: gsap.quickTo(el, "x", { duration: 0.45, ease: EASE.out }), y: gsap.quickTo(el, "y", { duration: 0.45, ease: EASE.out }) };
        movers.set(el, m);
      }
      return m;
    };
    let active: HTMLElement | null = null;
    const release = (el: HTMLElement) => {
      gsap.to(el, { x: 0, y: 0, scale: 1, duration: 0.9, ease: EASE.spring, overwrite: "auto" });
    };
    const onMagnet = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>(MAGNETIC);
      if (active && active !== el) { release(active); active = null; }
      if (!el) return;
      if (active !== el) gsap.to(el, { scale: el.matches(".btn-pill") ? 1.03 : 1.08, duration: DUR.btn, ease: EASE.out });
      active = el;
      const b = el.getBoundingClientRect();
      const k = el.matches(".btn-pill") ? 0.22 : 0.35;
      const m = getMover(el);
      m.x((e.clientX - (b.left + b.width / 2)) * k);
      m.y((e.clientY - (b.top + b.height / 2)) * k);
    };
    const onPress = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>(MAGNETIC);
      if (el) gsap.to(el, { scale: 0.94, duration: DUR.micro, ease: EASE.out });
    };
    const onRelease = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>(MAGNETIC);
      if (el) gsap.to(el, { scale: 1.06, duration: 0.6, ease: EASE.spring });
    };
    window.addEventListener("pointerdown", onPress);
    window.addEventListener("pointerup", onRelease);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointermove", onMagnet, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("pointerenter", onEnter);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      html.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointermove", onMagnet);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("pointerenter", onEnter);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointerdown", onPress);
      window.removeEventListener("pointerup", onRelease);
    };
  }, []);

  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden><span /></div>
      <div ref={dot} className="cursor-dot" aria-hidden />
    </>
  );
}
