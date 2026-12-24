import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { icons } from "@/lib/icons";
import { endpoints, tables } from "@/lib/lex";
import { projectBySlug } from "@/lib/projects";
import { skills } from "@/lib/site";
import { Layers } from "./Layers";
import s from "./Skills.module.css";

const shop = projectBySlug("e-commerce")!;

/** The list scrolls on the left; on the right one web app comes apart into the layers the list talks about. */
export function Skills() {
  return (
    <section id="skills" className={`wrap ${s.skills}`} aria-labelledby="skills-title">
      <h2 id="skills-title">What I work with</h2>
      <Layers
        className={s.split}
        stage={
          <div className={s.scene}>
            <div className={`${s.sheet} ${s.data}`} data-sheet="data">
              <p className={s.tab}>LEX database</p>
              <ul>
                {tables.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <div className={`${s.sheet} ${s.api}`} data-sheet="api">
              <p className={s.tab}>LEX API</p>
              <ul>
                {endpoints.slice(0, 6).map((e) => (
                  <li key={e.path}>
                    <b>{e.method}</b> {e.path}
                  </li>
                ))}
              </ul>
            </div>
            <div className={`${s.sheet} ${s.page}`} data-sheet="page">
              <Image src={shop.shots[0].src} width={shop.shots[0].width} height={shop.shots[0].height} alt="" sizes="(max-width: 900px) 70vw, 560px" />
            </div>
          </div>
        }
      >
        {skills.map((g) => (
          <div key={g.title} className={s.group} data-layer={g.sheet}>
            <h3>{g.title}</h3>
            <p className={s.line}>{g.line}</p>
            <ul className={s.tools}>
              {g.tools.map((t) => (
                <li key={t}>
                  <Icon name={t} className={s.icon} />
                  {icons[t].label}
                </li>
              ))}
            </ul>
            <p className={`quiet ${s.also}`}>{g.also}</p>
            {g.seen.length > 0 && (
              <p className={s.seen}>
                <span className="quiet">See it in </span>
                {g.seen.map((slug, i) => (
                  <span key={slug}>
                    {i > 0 && ", "}
                    <Link href={`/work/${slug}`}>{projectBySlug(slug)!.title}</Link>
                  </span>
                ))}
              </p>
            )}
          </div>
        ))}
      </Layers>
    </section>
  );
}
