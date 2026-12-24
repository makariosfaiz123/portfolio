"use client";

import { useSyncExternalStore } from "react";
import { currentTheme, switchTheme, THEME_EVENT } from "@/lib/theme";
import s from "./Header.module.css";

const watch = (f: () => void) => {
  addEventListener(THEME_EVENT, f);
  return () => removeEventListener(THEME_EVENT, f);
};

export function ThemeButton() {
  const theme = useSyncExternalStore(watch, currentTheme, () => "light" as const);
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      className={s.theme}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      onClick={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        switchTheme(next, b.left + b.width / 2, b.top + b.height / 2);
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <mask id="theme-moon">
          <rect width="24" height="24" fill="#fff" />
          <circle className={s.bite} cx="17" cy="7.5" r="6" fill="#000" />
        </mask>
        <circle className={s.disc} cx="12" cy="12" r="5" fill="currentColor" mask="url(#theme-moon)" />
        <g className={s.rays} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
        </g>
      </svg>
    </button>
  );
}
