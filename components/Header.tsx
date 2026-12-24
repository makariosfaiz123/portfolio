"use client";

import gsap from "gsap";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toneAt } from "@/lib/bands";
import { nav, site } from "@/lib/site";
import { Bot } from "./Bot";
import { Mark } from "./Mark";
import { ThemeButton } from "./ThemeButton";
import s from "./Header.module.css";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Wide and bare at the top of a page, a glass pill once you scroll. A light slides to the section
 * you are in, and the small machine hops after it. On a project page both rest on Work.
 */
export function Header() {
  const path = usePathname();
  const bar = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const el = bar.current!;
    const pill = el.querySelector<HTMLElement>("[data-pill]")!;
    const blob = el.querySelector<HTMLElement>("[data-blob]")!;
    const bot = el.querySelector<HTMLElement>("[data-bot-box]")!;
    const body = bot.querySelector<SVGGElement>('[data-bot="body"]')!;
    const eyes = bot.querySelector<SVGGElement>('[data-bot="eyes"]')!;
    const brand = el.querySelector<HTMLElement>("[data-brand]")!;
    const links = [...el.querySelectorAll<HTMLElement>("[data-id]")];
    const still = calm();
    let here: string | null = null;
    let frame = 0;
    let hop: gsap.core.Timeline | null = null;

    /** Where the light and the machine belong for a section, measured now. No section means the top of the page. */
    const spot = (id: string) => {
      const target = links.find((a) => a.dataset.id === id && a.offsetWidth);
      const box = pill.getBoundingClientRect();
      const b = (target ?? brand).getBoundingClientRect();
      return { x: b.left - box.left, w: b.width, mid: b.left - box.left + (target ? b.width / 2 : 27), on: target && id !== "contact" ? 1 : 0 };
    };
    type Spot = ReturnType<typeof spot>;
    let now: Spot = { x: 0, w: 0, mid: 0, on: 0 };
    const put = (to: Spot) => {
      now = to;
      gsap.set(blob, { x: to.x, width: to.w, autoAlpha: to.on });
      gsap.set(bot, { x: to.mid, autoAlpha: 1 });
    };
    const rest = () => {
      if (here === null || hop?.isActive()) return;
      put(spot(here));
      gsap.set(bot, { y: 0, rotation: 0 });
      gsap.set(body, { scaleX: 1, scaleY: 1, transformOrigin: "50% 100%" });
    };
    const go = (last: string, id: string) => {
      const busy = hop?.isActive();
      hop?.kill();
      if (still) return rest();
      // The pill may be changing width under the jump, so both ends are read again on every frame.
      const held = { ...now };
      const from = () => (busy ? held : spot(last));
      const far = Math.abs(spot(id).mid - from().mid);
      const side = Math.sign(spot(id).mid - from().mid);
      const time = gsap.utils.clamp(0.42, 0.74, 0.36 + far / 900);
      const k = { bot: 0, blob: 0 };
      const step = () => {
        const a = from();
        const b = spot(id);
        const mix = gsap.utils.interpolate;
        // Arriving from the top of the page the light appears in place; going back there it fades where it was.
        const p = a.on ? a : b;
        const q = b.on ? b : a;
        put({ x: mix(p.x, q.x, k.blob), w: mix(p.w, q.w, k.blob), mid: mix(a.mid, b.mid, k.bot), on: mix(a.on, b.on, k.blob) });
      };
      hop = gsap
        .timeline({ onUpdate: step, onComplete: () => gsap.delayedCall(0, rest) })
        .to(body, { scaleX: 1.14, scaleY: 0.8, duration: 0.1, ease: "power2.out", transformOrigin: "50% 100%" }, 0)
        .to(eyes, { x: side * 2.6, y: 0, duration: 0.12 }, 0)
        .to(body, { scaleX: 0.93, scaleY: 1.1, duration: 0.14 }, 0.1)
        .to(k, { bot: 1, duration: time, ease: "sine.inOut" }, 0.1)
        .to(k, { blob: 1, duration: time + 0.1, ease: "power3.inOut" }, 0.06)
        .to(bot, { y: -Math.min(20, 9 + far / 14), duration: time / 2, ease: "power2.out", yoyo: true, repeat: 1 }, 0.1)
        .to(bot, { rotation: side * 9, duration: time / 2, ease: "sine.out", yoyo: true, repeat: 1 }, 0.1)
        .to(body, { scaleX: 1.16, scaleY: 0.82, duration: 0.08, ease: "power2.out" }, 0.1 + time)
        .to(body, { scaleX: 1, scaleY: 1, duration: 0.34, ease: "back.out(2.4)" }, 0.18 + time)
        .to(eyes, { x: 0, duration: 0.3 }, 0.2 + time);
    };

    /** Where a section starts on the screen. The big WORK leads into the projects, so it counts as theirs while it is shown. */
    const startOf = (id: string) => {
      const lead = document.querySelector<HTMLElement>(`[data-leads="${id}"]`);
      return (lead?.offsetHeight ? lead : document.getElementById(id))?.getBoundingClientRect().top ?? 1e9;
    };

    const read = () => {
      frame = 0;
      el.dataset.tone = toneAt(44);
      el.dataset.top = String(scrollY < 40 && !path.startsWith("/work/")); // project pages open on their own colour
      let id = path.startsWith("/work/") ? "work" : "";
      if (!id) for (const n of [...nav.map((n) => n.id), "contact"]) if (startOf(n) < innerHeight * 0.45) id = n;
      if (id !== here) {
        const last = here;
        here = id;
        links.forEach((a) => (a.dataset.id === id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
        if (last === null) rest();
        else go(last, id);
      }
    };
    const ask = () => {
      frame ||= requestAnimationFrame(read);
    };
    // The pill changes width between its two shapes, so its passengers are put back in place as it does.
    const box = new ResizeObserver(rest);
    box.observe(pill);
    ask();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("mf-layout", ask);
    document.fonts.ready.then(rest);

    // It watches the pointer, unless it is busy jumping.
    const look = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || hop?.isActive()) return;
      const b = bot.getBoundingClientRect();
      const dx = e.clientX - (b.left + b.width / 2);
      const dy = e.clientY - (b.top + b.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 120);
      gsap.to(eyes, { x: (dx / d) * 2.6 * k, y: (dy / d) * 1.8 * k, duration: 0.35, overwrite: "auto" });
    };
    if (!still) addEventListener("pointermove", look, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      box.disconnect();
      hop?.kill();
      gsap.killTweensOf(eyes);
      removeEventListener("scroll", ask);
      removeEventListener("mf-layout", ask);
      removeEventListener("pointermove", look);
    };
  }, [path]);

  // Smooth scrolling only answers a click on a link inside the page. Loading, Back and new pages stay instant.
  useEffect(() => {
    const root = document.documentElement;
    let off = 0;
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a");
      if (!a?.hash || a.pathname !== location.pathname || calm()) return;
      root.style.scrollBehavior = "smooth";
      clearTimeout(off);
      off = window.setTimeout(() => (root.style.scrollBehavior = ""), 1500);
    };
    addEventListener("click", click, true);
    return () => {
      clearTimeout(off);
      removeEventListener("click", click, true);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const close = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      bar.current?.querySelector<HTMLElement>("[data-menu]")?.focus();
    };
    const wide = matchMedia("(min-width: 961px)");
    const grow = () => wide.matches && setOpen(false);
    addEventListener("keydown", close);
    wide.addEventListener("change", grow);
    return () => {
      root.style.overflow = "";
      removeEventListener("keydown", close);
      wide.removeEventListener("change", grow);
    };
  }, [open]);

  const shut = () => setOpen(false);

  return (
    <header ref={bar} className={s.bar} data-tone="paper" data-top="true" data-open={open} data-header>
      <div className={s.pill} data-pill>
        <span className={s.bot} data-bot-box aria-hidden="true">
          <Bot />
        </span>
        <Link href="/" className={s.brand} data-brand aria-label="Makarios Faiz, home" onClick={shut}>
          <Mark className={s.mark} />
          <span className={s.name}>Makarios Faiz</span>
        </Link>
        <nav className={s.nav} aria-label="Main">
          <span className={s.blob} data-blob aria-hidden="true" />
          {nav.map(({ id, label }) => (
            <Link key={id} href={`/#${id}`} data-id={id}>
              {label}
            </Link>
          ))}
        </nav>
        <div className={s.side}>
          <ThemeButton />
          <Link href="/#contact" className={s.start} data-id="contact">
            Start a project
          </Link>
          <button type="button" className={s.menu} data-menu aria-expanded={open} aria-controls="site-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
            <span />
            <span />
          </button>
        </div>
      </div>
      <nav id="site-menu" className={s.sheet} aria-label="Menu" inert={!open}>
        {nav.map(({ id, label }) => (
          <Link key={id} href={`/#${id}`} onClick={shut}>
            {label}
          </Link>
        ))}
        <div className={s.sheetEnd}>
          <Link href="/#contact" className="btn" onClick={shut}>
            Start a project
          </Link>
          <a href={site.cv} className="btn line" download>
            Download CV
          </a>
        </div>
      </nav>
    </header>
  );
}
