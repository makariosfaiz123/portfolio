"use client";

import { useEffect, useRef } from "react";

/**
 * Tells the drawing which group of the list is being read. The drawing itself moves with CSS transitions:
 * `closed` before the list, then `page`, `api`, `data`, and `all` when it goes back together.
 */
export function Layers({ className, stage, children }: { className?: string; stage: React.ReactNode; children: React.ReactNode }) {
  const list = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const groups = [...list.current!.children] as HTMLElement[];
    const el = view.current!;
    const small = matchMedia("(max-width: 900px)");
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = innerHeight * (small.matches ? 0.8 : 0.62);
      let at = "closed";
      for (const g of groups) {
        const on = g.getBoundingClientRect().top < line;
        if (on) at = g.dataset.layer!;
      }
      if (small.matches && at !== "all" && at !== "closed") at = "page"; // the drawing is above the list, so it only opens
      if (el.dataset.at === at) return;
      el.dataset.at = at;
      groups.forEach((g) => (g.dataset.on = String(g.dataset.layer === at)));
    };
    const ask = () => {
      frame ||= requestAnimationFrame(read);
    };
    read();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
    };
  }, []);

  return (
    <div className={className}>
      <div ref={list}>{children}</div>
      <div ref={view} data-at="page" data-stage aria-hidden="true">
        {stage}
      </div>
    </div>
  );
}
