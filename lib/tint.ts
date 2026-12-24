/** Colour the project on screen lends to the ground. components/land.ts eases towards it. */
export const tint = { rgb: [0, 0, 0] as [number, number, number], strength: 0 };

export function setTint(hex: string | null) {
  if (!hex) {
    tint.strength = 0;
    return;
  }
  tint.rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
  tint.strength = 1;
}
