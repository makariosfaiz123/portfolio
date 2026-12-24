import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Clip } from "@/components/Clip";
import { RoleGate } from "@/components/work/RoleGate";
import { lookOf, projects, type Project } from "@/lib/projects";
import { smallBuilds } from "@/lib/site";
import { Stack } from "./Stack";
import s from "./Projects.module.css";

const cards = projects.filter((p) => p.featured);
const more = [
  ...projects.filter((p) => !p.featured).map((p) => ({ title: p.title, text: p.summary, href: `/work/${p.slug}`, image: p.shots[0]?.src, width: p.shots[0]?.width, height: p.shots[0]?.height })),
  ...smallBuilds,
];

function Media({ p }: { p: Project }) {
  if (p.clip) return <Clip {...p.clip} />;
  if (!p.shots.length) return <RoleGate rows={6} />;
  return (
    <div className={s.strip} style={{ "--n": Math.min(2, p.shots.length) } as CSSProperties}>
      {p.shots.slice(0, 2).map((shot) => (
        <Image key={shot.src} src={shot.src} width={shot.width} height={shot.height} alt={shot.alt} sizes="(max-width: 900px) 92vw, 860px" quality={88} />
      ))}
    </div>
  );
}

export function Projects() {
  return (
    <section id="work" className={s.work} data-tone="paper" aria-labelledby="work-title">
      <div className="wrap">
        <h2 id="work-title" className="sr">
          Work
        </h2>
        <Stack className={s.stack}>
          {cards.map((p, i) => (
            <article
              key={p.slug}
              className={`look ${s.card}`}
              data-card
              data-glow={p.look.glow}
              style={{ ...lookOf(p), "--i": Math.min(i, 5) } as CSSProperties}
            >
              <header className={s.head}>
                <h3>
                  <Link href={`/work/${p.slug}`}>{p.title}</Link>
                </h3>
                <p>{p.kind}</p>
              </header>
              <div className={s.text}>
                <p className={s.summary}>{p.summary}</p>
                <p className={`quiet ${s.made}`}>{p.stack.join(", ")}</p>
                <div className={`row ${s.links}`}>
                  <Link className="btn" href={`/work/${p.slug}`}>
                    Read about it<span className="sr">: {p.title}</span>
                  </Link>
                  <a className="btn line" href={p.live ?? p.code}>
                    {p.live ? "Open the site" : "See the code"}
                    <span className="sr">: {p.title}</span>
                  </a>
                </div>
              </div>
              <div className={s.media}>
                <Media p={p} />
              </div>
            </article>
          ))}
        </Stack>
        {more.length > 0 && (
          <div className={s.more}>
            <h2>More builds</h2>
            <ul>
              {more.map((b) => (
                <li key={b.title}>
                  <a href={b.href}>
                    <span className={s.name}>{b.title}</span>
                    <span className="quiet">{b.text}</span>
                    {b.image && (
                      <span className={s.thumb}>
                        <Image src={b.image} width={b.width} height={b.height} alt="" sizes="(max-width: 700px) 40vw, 320px" />
                      </span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
