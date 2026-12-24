/**
 * The page is a column of bands, each with a tone: `paper` or `night`. Sections say theirs with data-tone.
 * Positions are measured when the layout changes, never while scrolling.
 */
export type Tone = "paper" | "night";
type Band = { el: HTMLElement; top: number };

let bands: Band[] = [];

export function measureBands() {
  bands = [...document.querySelectorAll<HTMLElement>("[data-tone]:not([data-header])")].map((el) => ({ el, top: el.getBoundingClientRect().top + scrollY }));
}

/** WORK changes the ground a little later than the nav bar, once the word covers the screen. */
const toneOf = (b: Band | undefined, forGround: boolean) => ((forGround && b?.el.dataset.ground) || b?.el.dataset.tone || "paper") as Tone;

/** Tone of the page at a height on the screen. */
export function toneAt(y: number, forGround = false): Tone {
  let at: Band | undefined = bands[0];
  for (const b of bands) if (b.top - scrollY <= y) at = b;
  return toneOf(at, forGround);
}

/** Heights on the screen where the ground changes tone. */
export function edges(height: number) {
  const out: number[] = [];
  let tone = toneAt(-60, true);
  for (const b of bands) {
    const y = b.top - scrollY;
    if (y <= -60 || y > height + 60) continue;
    const next = toneOf(b, true);
    if (next !== tone) out.push(y);
    tone = next;
  }
  return out;
}
