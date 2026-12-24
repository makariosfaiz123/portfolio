"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Certificate } from "@/lib/site";
import s from "./Education.module.css";

const FIRST = 6;

/** A wall of certificates. The ones with a picture open large; past six, the rest wait behind a button. */
export function Certificates({ items }: { items: Certificate[] }) {
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<Certificate | null>(null);
  const box = useRef<HTMLDialogElement>(null);
  const shown = all ? items : items.slice(0, FIRST);

  return (
    <div className={s.certificates}>
      <ul>
        {shown.map((c) => (
          <li key={c.title + c.from} className={s.certificate}>
            {c.image && (
              <button
                type="button"
                aria-label={`Open the ${c.title} certificate`}
                onClick={() => {
                  setOpen(c);
                  box.current!.showModal();
                }}
              >
                <Image src={c.image.src} width={c.image.width} height={c.image.height} alt="" sizes="(max-width: 700px) 92vw, 410px" />
              </button>
            )}
            <div>
              <h3>{c.title}</h3>
              <p>{c.from}</p>
              <p className="quiet">{c.when}</p>
              {c.link && (
                <a href={c.link}>
                  Check it<span className="sr">: {c.title}</span>
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
      {items.length > FIRST && !all && (
        <button type="button" className="btn line" onClick={() => setAll(true)}>
          Show all {items.length} certificates
        </button>
      )}
      <dialog ref={box} className={s.large} aria-label={open?.title} onClick={(e) => e.target === e.currentTarget && box.current!.close()} onClose={() => setOpen(null)}>
        {open?.image && <Image src={open.image.src} width={open.image.width} height={open.image.height} alt={`${open.title} certificate from ${open.from}`} sizes="92vw" />}
        <form method="dialog">
          <button className="btn">Close</button>
        </form>
      </dialog>
    </div>
  );
}
