"use client";

import { useEffect, useRef, useState } from "react";
import s from "./Clip.module.css";

/** A silent looping recording. Plays only while it is on screen, never on its own with reduced motion, and can be paused. */
export function Clip({ src, poster, alt }: { src: string; poster: string; alt: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const held = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current!;
    held.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) v.pause();
        else if (!held.current) v.play().catch(() => undefined);
      },
      { threshold: 0.25 },
    );
    seen.observe(v);

    // Starting a video stops the page for about a tenth of a second. So get it ready a little early, in a moment when nobody is scrolling.
    let wait = 0;
    const ready = () => {
      clearTimeout(wait);
      wait = window.setTimeout(() => {
        removeEventListener("scroll", ready);
        if (!held.current) v.preload = "auto";
      }, 300);
    };
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        addEventListener("scroll", ready, { passive: true });
        ready();
      },
      { rootMargin: "150% 0px" },
    );
    near.observe(v);

    return () => {
      seen.disconnect();
      near.disconnect();
      removeEventListener("scroll", ready);
      clearTimeout(wait);
    };
  }, []);

  const toggle = () => {
    const v = ref.current!;
    held.current = !v.paused;
    if (v.paused) v.play().catch(() => undefined);
    else v.pause();
  };

  return (
    <div className={s.clip}>
      <video ref={ref} src={src} poster={poster} width={1280} height={800} aria-label={alt} muted loop playsInline preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" onClick={toggle} aria-label={playing ? "Pause the recording" : "Play the recording"}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={playing ? "M8 6v12M16 6v12" : "M9 6.5l8.5 5.5L9 17.5z"} fill={playing ? "none" : "currentColor"} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}
