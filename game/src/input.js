// Mouse and keyboard, turned into clicks the game understands. A click is classified by
// where it lands — a bed, a seed row (or its Buy pill), a tool, the well, the basket's Sell
// button, End Day, Pause, or the big centre button — so main.js never does hit-testing.
import { CROPS, FIELD } from './config.js';
import { END_DAY_BUTTON, PAUSE_BUTTON, SELL_BUTTON, WELL_BUTTON, bedRect, centerButtonRect, pointIn, seedRowRect, toolRect } from './layout.js';
import { TOOL_CAN, TOOL_HARVEST, TOOL_SHOVEL } from './world.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

export function createInput(canvas) {
  let mouseX = null;
  let mouseY = null;
  let hoverBed = null;
  const clicks = [];
  let actions = 0;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (FIELD.width / rect.width),
      y: (event.clientY - rect.top) * (FIELD.height / rect.height),
    };
  }

  function classify(x, y) {
    for (let i = 0; i < 12; i += 1) {
      if (pointIn(bedRect(i), x, y)) return { kind: 'bed', index: i };
    }
    for (let i = 0; i < CROPS.length; i += 1) {
      const row = seedRowRect(i);
      if (pointIn(row, x, y)) {
        const buy = { x: row.x + row.width - 52, y: row.y + 10, width: 46, height: 28 };
        if (pointIn(buy, x, y)) return { kind: 'buy', index: i };
        return { kind: 'seed', index: i };
      }
    }
    const tools = [TOOL_CAN, TOOL_HARVEST, TOOL_SHOVEL];
    for (let i = 0; i < tools.length; i += 1) {
      if (pointIn(toolRect(i), x, y)) return { kind: 'tool', tool: tools[i] };
    }
    if (pointIn(WELL_BUTTON, x, y)) return { kind: 'well' };
    if (pointIn(SELL_BUTTON, x, y)) return { kind: 'sell' };
    if (pointIn(END_DAY_BUTTON, x, y)) return { kind: 'endday' };
    if (pointIn(PAUSE_BUTTON, x, y)) return { kind: 'pause' };
    if (pointIn(centerButtonRect(), x, y)) return { kind: 'center' };
    return { kind: 'none' };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toLogical(event);
    mouseX = p.x;
    mouseY = p.y;
    hoverBed = null;
    for (let i = 0; i < 12; i += 1) {
      if (pointIn(bedRect(i), p.x, p.y)) hoverBed = i;
    }
  });
  canvas.addEventListener('mouseleave', () => {
    mouseX = null;
    mouseY = null;
    hoverBed = null;
  });
  canvas.addEventListener('click', (event) => {
    const p = toLogical(event);
    clicks.push(classify(p.x, p.y));
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === ' ' || key === 'enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (key === 'p' || key === 'escape') {
      actions |= ACTION_PAUSE;
    } else if (key >= '1' && key <= '6') {
      clicks.push({ kind: 'seed', index: Number(key) - 1 });
    } else if (key === 'w') clicks.push({ kind: 'tool', tool: TOOL_CAN });
    else if (key === 'h') clicks.push({ kind: 'tool', tool: TOOL_HARVEST });
    else if (key === 's') clicks.push({ kind: 'tool', tool: TOOL_SHOVEL });
  });

  return {
    get mouseX() { return mouseX; },
    get mouseY() { return mouseY; },
    get hoverBed() { return hoverBed; },
    takeClicks() { return clicks.splice(0, clicks.length); },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
