"use client";

import { useEffect, useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const t = setTimeout(() => setState("idle"), 2400);
    return () => clearTimeout(t);
  }, [state]);

  return (
    <>
      <button className="btn line" style={{ minWidth: 148 }} onClick={() => navigator.clipboard.writeText(email).then(() => setState("done"), () => setState("failed"))}>
        {state === "done" ? "Copied" : state === "failed" ? "Couldn’t copy" : "Copy email"}
      </button>
      <span className="sr" role="status">
        {state === "done" ? "Email address copied" : state === "failed" ? "Copying is blocked here. Select the address instead." : ""}
      </span>
    </>
  );
}
