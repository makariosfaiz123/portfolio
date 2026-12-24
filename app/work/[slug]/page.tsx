import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clip } from "@/components/Clip";
import { Glow } from "@/components/work/Glow";
import { Contact } from "@/components/home/Contact";
import { LexDetails } from "@/components/work/LexDetails";
import { RoleGate } from "@/components/work/RoleGate";
import { lookOf, projectBySlug, projects, type Shot } from "@/lib/projects";
import s from "./page.module.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = projectBySlug((await params).slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.summary,
    openGraph: { title: `${p.title}, by Makarios Faiz`, description: p.summary, url: `/work/${p.slug}`, images: p.shots[0] ? [p.shots[0].src] : undefined },
  };
}

function Picture({ shot }: { shot: Shot }) {
  return (
    <figure className={s.shot}>
      <Image src={shot.src} width={shot.width} height={shot.height} alt={shot.alt} sizes="(max-width: 1440px) 92vw, 1296px" quality={88} />
      {shot.caption && <figcaption className="quiet">{shot.caption}</figcaption>}
    </figure>
  );
}

export default async function ProjectPage({ params }: Props) {
  const p = projectBySlug((await params).slug);
  if (!p) notFound();
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  const [first, ...others] = p.shots;

  return (
    <>
      <main id="main">
        <Glow color={p.look.glow} />
        {/* data-tone is for the nav bar above it; the ground around the sheet stays paper. */}
        <div data-tone={p.look.dark ? "night" : "paper"} data-ground="paper">
          <header className={`look ${s.open}`} style={lookOf(p)}>
            <h1>{p.title}</h1>
            <div className={s.about}>
              <p className={s.kind}>{p.kind}</p>
              <p className={s.intro}>{p.intro}</p>
              <p className="quiet">{p.stack.join(", ")}</p>
              <div className={`row ${s.links}`}>
                {p.live && (
                  <a className="btn" href={p.live}>
                    Open the site
                  </a>
                )}
                <a className={p.live ? "btn line" : "btn"} href={p.code}>
                  See the code
                </a>
              </div>
            </div>
            <div className={s.media} data-long={!p.clip && !first ? "" : undefined}>
              {p.clip ? (
                <Clip {...p.clip} />
              ) : first ? (
                <Image src={first.src} width={first.width} height={first.height} alt={first.alt} sizes="(max-width: 900px) 100vw, 62vw" quality={88} preload />
              ) : (
                <>
                  <RoleGate wide />
                  <p className={`quiet ${s.note}`}>These rules are read from the project’s code. &ldquo;Allowed&rdquo; means the request gets past the role check.</p>
                </>
              )}
            </div>
          </header>
        </div>

        <div data-tone="paper">
          <section className={`wrap ${s.did}`} aria-labelledby="did">
            <h2 id="did">How it was built</h2>
            <ul>
              {p.did.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </section>

          {p.slug === "lex" && <LexDetails />}

          {others.length > 0 && (
            <div className={`wrap ${s.shots}`}>
              {others.map((o) => (
                <Picture key={o.src} shot={o} />
              ))}
            </div>
          )}

          <nav className={`wrap ${s.next}`} aria-label="Next project">
            <Link href={`/work/${next.slug}`} className={`look ${s.nextCard}`} style={lookOf(next)}>
              <span className="quiet">Next project</span>
              <span className={s.nextTitle}>{next.title}</span>
              <span>{next.kind}</span>
            </Link>
            <Link className="btn line" href="/#work">
              All projects
            </Link>
          </nav>
        </div>
      </main>
      <Contact />
    </>
  );
}
