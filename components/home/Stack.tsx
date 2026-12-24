"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { setTint } from "@/lib/tint";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** The cards stick with CSS. This tips each one back as the next slides over it, and lends its colour to the ground. */
export function Stack({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]", ref.current!);
      const glow = (t: ScrollTrigger) => {
        const on = t.isActive ? cards.findLast((c) => c.getBoundingClientRect().top < innerHeight * 0.6) : undefined;
        setTint(on?.dataset.glow ?? null);
      };
      ScrollTrigger.create({ trigger: ref.current, start: "top 60%", end: "bottom 45%", onUpdate: glow, onToggle: glow });
      gsap.matchMedia().add("(min-width: 901px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)", () => {
        cards.slice(0, -1).forEach((card, i) => {
          gsap.to(card, {
            scale: 0.93,
            rotationX: -5,
            "--shade": 0.42,
            ease: "none",
            scrollTrigger: { trigger: cards[i + 1], start: "top 92%", end: "top 120px", scrub: true },
          });
        });
      });
      return () => setTint(null);
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
