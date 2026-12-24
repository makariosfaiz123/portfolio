"use client";

import { useEffect } from "react";
import { setTint } from "@/lib/tint";

/** Lends a project's colour to the ground while its page is open. */
export function Glow({ color }: { color: string }) {
  useEffect(() => {
    setTint(color);
    return () => setTint(null);
  }, [color]);
  return null;
}
