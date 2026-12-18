"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState, createContext, useContext } from "react";
import { gsap, reduced } from "@/lib/gsap";

const MenuCtx = createContext<{ open: () => void }>({ open: () => {} });
export const useMenu = () => useContext(MenuCtx);

const menuLinks = [
  { label: "Collections", href: "#collections", n: "01" },
  { label: "Philosophy", href: "#philosophy", n: "02" },
  { label: "Gallery", href: "#gallery", n: "03" },
  { label: "About Us", href: "#about", n: "04" },
  { label: "Reviews", href: "#reviews", n: "05" },
  { label: "Contact", href: "#contact", n: "06" },
];

export function MenuButton({ className = "" }: { className?: string }) {
  const { open } = useMenu();
  return (
    <button type="button" className={`round ${className}`} aria-label="Open menu" aria-haspopup="dialog" onClick={open}>
      <img src="/icons/h-menu.svg" width={20} height={20} alt="" />
    </button>
  );
}

export default function Chrome({ children }: { children: React.ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const [barOn, setBarOn] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  // sticky compact bar appears once the hero nav has scrolled away
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      // show on scroll up (or when the menu could be needed), hide while reading downwards
      if (Math.abs(y - last) < 6) return;
      setBarOn(y > 900 && y < last);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const el = menuRef.current;
    if (!el) return;
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    const items = el.querySelectorAll(".menu__list li, .menu__foot");
    if (isOpen) {
      lastFocus.current = document.activeElement as HTMLElement;
      if (lenis) lenis.stop(); else document.body.style.overflow = "hidden";
      el.classList.add("is-open");
      if (reduced()) gsap.set(el, { clipPath: "inset(0 0 0% 0)" });
      else {
        gsap.to(el, { clipPath: "inset(0 0 0% 0)", duration: 0.8, ease: "expo.inOut" });
        gsap.fromTo(items, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.05, delay: 0.35, duration: 0.9 });
      }
      (el.querySelector(".menu__close") as HTMLElement)?.focus();
    } else if (el.classList.contains("is-open")) {
      if (lenis) lenis.start(); else document.body.style.overflow = "";
      gsap.to(el, {
        clipPath: "inset(0 0 100% 0)", duration: reduced() ? 0 : 0.7, ease: "expo.inOut",
        onComplete: () => el.classList.remove("is-open"),
      });
      lastFocus.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab" && menuRef.current) {
        const f = menuRef.current.querySelectorAll<HTMLElement>("a, button");
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  return (
    <MenuCtx.Provider value={{ open: () => setOpen(true) }}>
      <div className={`topbar ${barOn ? "is-on" : ""}`} aria-hidden={!barOn}>
        <a href="#top" aria-label="IXONE, back to top" tabIndex={barOn ? 0 : -1}>
          <img className="logo" src="/icons/logo.svg" width={64} height={14} alt="" />
        </a>
        <nav aria-label="Quick">
          <a href="#collections" tabIndex={barOn ? 0 : -1}>Collections</a>
          <a href="#philosophy" tabIndex={barOn ? 0 : -1}>Philosophy</a>
          <a href="#reviews" tabIndex={barOn ? 0 : -1}>Reviews</a>
        </nav>
        <button type="button" className="round round--lime" aria-label="Open menu" tabIndex={barOn ? 0 : -1} onClick={() => setOpen(true)} style={{ width: 38, height: 38 }}>
          <img src="/icons/h-menu.svg" width={18} height={18} alt="" style={{ filter: "brightness(0)" }} />
        </button>
      </div>

      {children}

      <div ref={menuRef} className="menu" role="dialog" aria-modal="true" aria-label="Site menu">
        <div className="menu__head">
          <img src="/icons/logo.svg" width={96} height={21} alt="IXONE" />
          <button type="button" className="round round--lime menu__close close-x" aria-label="Close menu" onClick={() => setOpen(false)} />
        </div>
        <ul className="menu__list">
          {menuLinks.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)}>
                <small>{l.n}</small>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="menu__foot">
          <p>Beautifully designed cookware and essentials for every kitchen.</p>
          <a href="mailto:hello@sansbrothers.com?subject=IXONE%20concept%20%E2%80%94%20Business%20enquiry">hello@sansbrothers.com</a>
        </div>
      </div>
    </MenuCtx.Provider>
  );
}
