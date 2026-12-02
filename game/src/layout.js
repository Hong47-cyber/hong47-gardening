// Where everything sits on the 1280x720 logical field. render.js draws here and input.js
// hit-tests here, so the two can never disagree about a button's place.
import { BEDS } from './config.js';

export const TOP_BAR = { x: 0, y: 0, width: 1280, height: 58 };
export const END_DAY_BUTTON = { x: 1108, y: 10, width: 158, height: 38 };
export const PAUSE_BUTTON = { x: 1046, y: 10, width: 52, height: 38 };

export const LEFT_PANEL = { x: 12, y: 66, width: 226, height: 646 };
export const GARDEN = { x: 250, y: 66, width: 760, height: 646 };
export const RIGHT_PANEL = { x: 1022, y: 66, width: 246, height: 646 };

/** One seed row in the shop: icon, name, price and how many the gardener owns. */
export function seedRowRect(index) {
  return { x: LEFT_PANEL.x + 10, y: 96 + index * 54, width: LEFT_PANEL.width - 20, height: 48 };
}

/** The three tool buttons under the shop. */
export function toolRect(index) {
  const w = (LEFT_PANEL.width - 20 - 2 * 8) / 3;
  return { x: LEFT_PANEL.x + 10 + index * (w + 8), y: 452, width: w, height: 56 };
}

export const WELL_BUTTON = { x: LEFT_PANEL.x + 10, y: 522, width: LEFT_PANEL.width - 20, height: 40 };
export const SELL_BUTTON = { x: RIGHT_PANEL.x + 10, y: 512, width: RIGHT_PANEL.width - 20, height: 40 };

/** One garden bed, by index (row-major: 0-3 top row, 4-7 middle, 8-11 bottom). */
export function bedRect(index) {
  const gap = 14;
  const w = (GARDEN.width - (BEDS.cols - 1) * gap) / BEDS.cols;
  const h = (GARDEN.height - (BEDS.rows - 1) * gap) / BEDS.rows;
  const col = index % BEDS.cols;
  const row = Math.floor(index / BEDS.cols);
  return { x: GARDEN.x + col * (w + gap), y: GARDEN.y + row * (h + gap), width: w, height: h };
}

/** The close/restart button on the title and summary screens. */
export function centerButtonRect() {
  return { x: 540, y: 470, width: 200, height: 52 };
}

export function pointIn(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.width && y >= rect.y && y < rect.y + rect.height;
}
