import { layers, steps } from "@/lib/lex";
import s from "./LexDetails.module.css";

export function LexDetails() {
  return (
    <div className={`wrap ${s.details}`}>
      <section aria-labelledby="steps">
        <h2 id="steps">How a lawyer gets in</h2>
        <ol className={s.steps}>
          {steps.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="layers">
        <h2 id="layers">How the code is split</h2>
        <dl className={s.layers}>
          {layers.map((l) => (
            <div key={l.name}>
              <dt>{l.name}</dt>
              <dd className="quiet">{l.text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
