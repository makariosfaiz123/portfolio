/** The one clock the loader and the hero share, in seconds. `END` means the page is simply open. */
export const END = 5.44;
/** The blocks start to fall away here. */
export const OPEN = 3;

type Listener = (t: number) => void;
const listeners = new Set<Listener>();
let now = END;
let arrive = () => {};
const portrait = new Promise<void>((done) => {
  arrive = done;
});

export const stage = {
  get time() {
    return now;
  },
  set(t: number) {
    now = t;
    listeners.forEach((f) => f(t));
  },
  watch(f: Listener) {
    listeners.add(f);
    f(now);
    return () => {
      listeners.delete(f);
    };
  },
  /** The hero says its pictures are ready, or that they are not coming. */
  arrive: () => arrive(),
  /** The loader waits for that before it opens, but never longer than `limit`. */
  ready: (limit = 6000) => Promise.race([portrait, new Promise<void>((done) => setTimeout(done, limit))]),
};
