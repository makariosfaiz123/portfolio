"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";
import { site } from "@/lib/site";
import s from "./Contact.module.css";

const needs = ["a website", "a web app with a back end", "an API or back end", "a 3D product page", "a developer on our team"] as const;
const times = ["as soon as possible", "within a month", "within three months", "with no rush"] as const;

/** One sentence to fill in. It becomes a ready message in WhatsApp or email; nothing is sent or kept by the site. */
export function StartProject() {
  const [name, setName] = useState("");
  const [need, setNeed] = useState<string>(needs[0]);
  const [time, setTime] = useState<string>(times[1]);
  const [more, setMore] = useState("");

  const who = name.trim();
  const text = [`Hi Makarios,${who ? ` I'm ${who}.` : ""} I need ${need} ${time}.`, more.trim()].filter(Boolean).join("\n\n");
  const subject = need === needs[4] ? "A role on our team" : "A project";

  return (
    <form className={s.form} onSubmit={(e) => e.preventDefault()}>
      <p className={s.sentence}>
        Hi Makarios, I’m{" "}
        <input
          aria-label="Your name"
          autoComplete="name"
          placeholder="your name"
          maxLength={60}
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ width: `${Math.max(9, name.length + 1)}ch` }}
        />
        . I need{" "}
        <select aria-label="What you need" value={need} onChange={(e) => setNeed(e.target.value)}>
          {needs.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>{" "}
        <select aria-label="When you need it" value={time} onChange={(e) => setTime(e.target.value)}>
          {times.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        .
      </p>
      <label className={s.more}>
        <span>Anything else I should know (optional)</span>
        <textarea rows={3} maxLength={900} value={more} onChange={(e) => setMore(e.target.value)} />
      </label>
      <div className="row">
        <a className="btn" href={`${site.whatsapp}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">
          <Icon name="whatsapp" className={s.btnIcon} />
          Send on WhatsApp
        </a>
        <a className="btn line" href={`mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`}>
          Send by email
        </a>
      </div>
      <p className={`quiet ${s.note}`}>Your message opens in WhatsApp or your mail app, ready to send. This site keeps nothing.</p>
    </form>
  );
}
