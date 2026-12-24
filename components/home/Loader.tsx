"use client";

import { useEffect, useRef, useState } from "react";
import { END, OPEN, stage } from "@/lib/stage";
import { currentTheme } from "@/lib/theme";
import { flatWall } from "./flat";
import { createScene, type Scene } from "./loader-scene";
import s from "./Loader.module.css";

declare global {
  interface Window {
    /** Set once the loader is in charge, so the safety timer in layout.tsx leaves it alone. */
    mfIntro?: boolean;
  }
}

/** The opening. layout.tsx decides whether it plays; this runs it and gets out of the way. */
export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.intro !== "play") return;
    window.mfIntro = true;

    let scene: Scene | null = null;
    let raf = 0;
    let t = 0;
    let last = 0;
    let ready = false;
    let slow = 0;
    let frames = 0;
    let touched = 0;
    let speed = 1;
    // Not on an iPhone or iPad (nothing else knows this property): Safari can lose a drawing when its canvas changes size.
    let eased = CSS.supports("-webkit-touch-callout", "none");
    let wall = true;
    let over = false;
    const touch = matchMedia("(pointer: coarse)").matches;

    const finish = () => {
      over = true;
      cancelAnimationFrame(raf);
      delete html.dataset.intro;
      stage.set(END);
      setDone(true);
    };
    const skip = (e: Event) => {
      if (e instanceof KeyboardEvent && ["Tab", "Shift", "Control", "Alt", "Meta"].includes(e.key)) return;
      const now = performance.now();
      if (now - touched < 350) return;
      touched = now;
      if (t >= OPEN || !ready) finish();
      else {
        t = OPEN;
        speed = 2.4;
      }
    };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = last ? (now - last) / 1000 : 0;
      last = now;
      // A device that cannot keep up gets the page, not a slide show.
      if (wall && ++frames > 4 && dt < 1) slow += dt > 0.09 ? 1 : dt > 0.05 ? 0.4 : -0.25;
      if ((slow = Math.max(0, slow)) > 7) {
        if (!touch) return finish();
        // A phone first gets a lighter wall. If that is still too much, the wall fades once the letters stand, and the portrait goes on without it.
        if (!eased) {
          eased = true;
          slow = 0;
          frames = 0;
          scene!.ease();
        } else if (ready && t >= 2.5) {
          wall = false;
          slow = 0;
          t = Math.max(t, OPEN);
          canvas.current!.dataset.off = "true";
        }
      }
      t += Math.min(dt, touch ? 1 / 8 : 1 / 20) * speed;
      if (!ready) t = Math.min(t, OPEN - 0.1);
      if (t >= END) return finish();
      if (wall) scene!.draw(t);
      stage.set(t);
      if (t >= OPEN && html.dataset.intro === "play") {
        // Give the page its scrollbar back while the wall still hides the small shift.
        html.dataset.intro = "open";
        root.current!.dataset.open = "true";
      }
    };

    const events = ["wheel", "touchmove", "keydown", "click"] as const;
    events.forEach((n) => addEventListener(n, skip, { passive: true }));
    try {
      sessionStorage.setItem("mf-intro", "1");
    } catch {}
    try {
      scene = createScene(canvas.current!, currentTheme() === "dark" ? [0.16, 0.125, 0.29] : undefined);
    } catch (e) {
      console.error(e); // the page opens without the intro
    }
    const begin = () => {
      stage.set(0);
      scene!.draw(0);
      root.current!.dataset.live = "true";
      stage.ready().then(() => {
        ready = true;
      });
      raf = requestAnimationFrame(tick);
    };
    if (scene) begin();
    else if (touch)
      flatWall(canvas.current!)
        .catch(() => null)
        .then((flat) => {
          if (over) return;
          scene = flat;
          if (flat) begin();
          else finish();
        });
    else queueMicrotask(finish);

    return () => {
      over = true;
      cancelAnimationFrame(raf);
      events.forEach((n) => removeEventListener(n, skip));
      scene?.dispose();
    };
  }, []);

  if (done) return null;
  return (
    <div ref={root} className={s.loader}>
      <canvas ref={canvas} className={s.canvas} aria-hidden="true" />
      <button className={s.skip}>Skip intro</button>
    </div>
  );
}
