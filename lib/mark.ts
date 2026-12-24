/** The MF letters on a 38 by 18 grid. Every edge is straight or at 45 degrees, so each grid cell is either a full block or a half one. y points up. */
export type Point = [number, number];

export const M: Point[] = [[0, 0], [0, 18], [4, 18], [10, 12], [16, 18], [20, 18], [20, 0], [16, 0], [16, 12], [10, 6], [4, 12], [4, 0]];
export const F: Point[] = [[23, 0], [23, 18], [38, 18], [34, 14], [27, 14], [27, 11], [35, 11], [31, 7], [27, 7], [27, 0]];
export const COLS = 38;
export const ROWS = 18;

export const markPath = [M, F].map((shape) => "M" + shape.map(([x, y]) => `${x} ${ROWS - y}`).join("L") + "Z").join("");
