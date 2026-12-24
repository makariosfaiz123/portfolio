"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { currentTheme, THEME_EVENT } from "@/lib/theme";
import s from "./WorkTurn.module.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * The turn from the dark half of the page to the light half. The word grows until the screen is
 * inside the stem of its K, and that white is the background of the section that follows.
 */
export function WorkTurn() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const el = root.current!;
        const canvas = el.querySelector("canvas")!;
        const cx = canvas.getContext("2d")!;
        let w = 0;
        let h = 0;
        let at = 0;
        const family = getComputedStyle(el.querySelector("p")!).fontFamily; // the zoom is aimed at the K of this font
        const toDark = gsap.utils.interpolate("#f4f4f8", "#1a1430");

        const draw = () => {
          cx.setTransform(1, 0, 0, 1, 0, 0);
          cx.clearRect(0, 0, canvas.width, canvas.height);
          const p = gsap.utils.clamp(0, 1, at);
          el.dataset.tone = p > 0.9 ? "paper" : "night"; // for the nav bar
          el.dataset.ground = p >= 0.985 ? "paper" : "night"; // changes behind the full screen, then the sheet clears
          cx.fillStyle = currentTheme() === "dark" ? toDark(gsap.utils.clamp(0, 1, (p - 0.3) / 0.55)) : "#f4f4f8";
          cx.globalAlpha = 1 - gsap.utils.clamp(0, 1, (at - 1.02) / 0.3);
          if (p >= 0.985) return cx.fillRect(0, 0, canvas.width, canvas.height);
          const size = Math.min(w * 0.36, h * 0.62);
          cx.font = `600 ${size}px ${family}`;
          cx.textBaseline = "alphabetic";
          const full = cx.measureText("WORK").width;
          const cap = size * 0.7;
          // a point inside the upright of the K, measured from the middle of the word
          const fx = cx.measureText("WOR").width + size * 0.135 - full / 2;
          const grow = p ** 1.6;
          const z = Math.exp(Math.log(46) * grow);
          const m = (z - 46) / (1 - 46); // 1 at rest, 0 when the stem is centred
          const dpr = canvas.width / w;
          cx.setTransform(z * dpr, 0, 0, z * dpr, (w / 2 + fx * m - fx * z) * dpr, (h / 2) * dpr);
          cx.fillText("WORK", -full / 2, cap / 2);
        };
        const size = () => {
          const dpr = Math.min(2, devicePixelRatio || 1);
          w = canvas.clientWidth;
          h = canvas.clientHeight;
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
          draw();
        };
        const box = new ResizeObserver(size);
        box.observe(canvas);
        document.fonts.ready.then(size);
        addEventListener(THEME_EVENT, draw);
        const st = ScrollTrigger.create({
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            at = self.progress * 1.5; // full before the first project slides over it
            draw();
          },
        });
        return () => {
          box.disconnect();
          removeEventListener(THEME_EVENT, draw);
          st.kill();
        };
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className={s.turn} data-tone="night" data-leads="work">
      <div className={s.stage}>
        <p className={s.word} aria-hidden="true">
          WORK
        </p>
        <canvas className={s.canvas} aria-hidden="true" />
      </div>
    </div>
  );
}
