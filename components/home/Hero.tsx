"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";
import { clamp, out4, smooth, span } from "@/lib/gl";
import { site } from "@/lib/site";
import { END, OPEN, stage } from "@/lib/stage";
import { createPortrait, type Portrait } from "./portrait";
import s from "./Hero.module.css";

const PHOTO = "/portrait/photo.webp";
const MACHINE = "/portrait/machine.webp";

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current!;
    const cv = canvas.current!;
    const $ = (k: string) => el.querySelector<HTMLElement>(`[data-part="${k}"]`)!;
    const parts = { first: $("first"), last: $("last"), who: $("who"), rest: el.querySelectorAll<HTMLElement>('[data-part="rest"]') };
    let portrait: Portrait | null = null;
    let gone = false;

    // Same moments as the approved preview, moved with the loader's opening.
    const pose = (t: number) => {
      const slide = (1 - out4(span(t, 3.85, 1.1))) * (innerWidth < innerHeight ? 105 : 64);
      const zoom = 1.1 - 0.1 * smooth(span(t, 3.3, 1.6));
      parts.first.style.transform = slide ? `translateX(${-slide}vw)` : "";
      parts.last.style.transform = slide ? `translateX(${slide}vw)` : "";
      parts.who.style.transform = zoom > 1 ? `translateX(-50%) scale(${zoom.toFixed(4)})` : "";
      const show = clamp((t - 4.6) / 0.4);
      parts.rest.forEach((n) => (n.style.opacity = show < 1 ? String(show) : ""));
      portrait?.set(span(t, 4.09, 1.05), 1 - span(t, 4.04, 0.6), t > OPEN && t < END);
    };
    createPortrait(cv, PHOTO, MACHINE, () => gone)
      .then((p) => {
        if (gone) return;
        portrait = p;
        pose(stage.time);
        if (p) parts.who.dataset.live = "true";
      })
      .catch(() => undefined) // the plain photo stays
      .then(() => {
        if (!gone) stage.arrive();
      });
    const stop = stage.watch(pose);

    // The letters hide steel the way the photo hides the machine: the pointer finds it.
    const words = [parts.first, parts.last];
    const at = { x: 0, y: 0, r: 0 };
    const paint = () => {
      for (const w of words) {
        const b = w.getBoundingClientRect();
        w.style.setProperty("--px", `${at.x - b.left}px`);
        w.style.setProperty("--py", `${at.y - b.top}px`);
        w.style.setProperty("--pr", `${at.r}px`);
      }
    };
    const near = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (at.r < 1) Object.assign(at, { x: e.clientX, y: e.clientY });
      gsap.to(at, { x: e.clientX, y: e.clientY, r: innerHeight * 0.24, duration: 0.55, ease: "power3.out", overwrite: true, onUpdate: paint });
    };
    const away = () => gsap.to(at, { r: 0, duration: 0.7, ease: "power2.inOut", overwrite: true, onUpdate: paint });
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm) {
      el.addEventListener("pointermove", near, { passive: true });
      el.addEventListener("pointerleave", away);
    }
    return () => {
      gone = true;
      stop();
      gsap.killTweensOf(at);
      el.removeEventListener("pointermove", near);
      el.removeEventListener("pointerleave", away);
      portrait?.dispose();
    };
  }, []);

  return (
    <section ref={root} className={s.hero} data-tone="paper" data-hero aria-label="Introduction">
      <h1 className={s.name}>
        <span data-part="first" className={s.first} data-text="Makarios">
          Makarios
        </span>{" "}
        <span data-part="last" className={s.last} data-text="Faiz">
          Faiz
        </span>
      </h1>
      <p data-part="rest" className={s.role}>
        {site.role}
      </p>
      <div data-part="who" className={s.who}>
        {/* eslint-disable-next-line @next/next/no-img-element -- must line up pixel for pixel with the canvas */}
        <img src={PHOTO} width={1000} height={914} alt="Portrait of Makarios Faiz" fetchPriority="high" />
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <p data-part="rest" className={s.pitch}>
        I build web apps end to end: React in front, ASP.NET Core behind.
      </p>
      <div data-part="rest" className={s.actions}>
        <a className="btn" href="#work">
          See my work
        </a>
        <a className="btn line" href={site.cv} download>
          Download CV
        </a>
      </div>
    </section>
  );
}
