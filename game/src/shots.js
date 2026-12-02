// The screenshot scenes behind ?shot=start|play|harvest|autumn. Each one plays the real rules
// forward from a fresh world, steered by a small autopilot that buys, plants, waters, harvests
// and sells like a sensible gardener, so the frame is what real play looks like and the same
// seed always gives the same frame.
import { CROPS } from './config.js';
import { TOOL_CAN, TOOL_HARVEST, isMature, toolForSeed } from './world.js';
import { bedRect } from './layout.js';

/** One day of sensible gardening: harvest what's ripe, sell, clear weeds, buy seeds, plant, water. */
function gardenDay(world) {
  const state = world.state;
  // Harvest every ripe bed, then sell the basket.
  world.selectTool(TOOL_HARVEST);
  for (let i = 0; i < state.beds.length; i += 1) {
    if (isMature(state.beds[i])) world.applyToBed(i);
  }
  world.sellBasket();
  // Clear every weed.
  world.selectTool('shovel');
  for (let i = 0; i < state.beds.length; i += 1) {
    if (state.beds[i].weed) world.applyToBed(i);
  }
  // Buy one of each seed we can afford and do not already hold three of.
  for (const crop of CROPS) {
    if (state.coins >= crop.seedPrice && state.seeds[crop.id] < 3) world.buySeed(crop.id);
  }
  // Plant the seeds we hold: slow growers first, but always keep four beds free for the
  // quick crops — that keeps all six crops on screen at once, at every stage.
  const slowFirst = [...CROPS].sort((a, b) => b.days - a.days);
  const quick = slowFirst.filter((c) => c.days <= 3);
  const slow = slowFirst.filter((c) => c.days > 3);
  const emptyBeds = () => state.beds.filter((bed) => bed.crop === null && !bed.weed);
  const plantOne = (crop) => {
    const empty = state.beds.findIndex((bed) => bed.crop === null && !bed.weed);
    if (empty === -1) return false;
    world.selectTool(toolForSeed(crop.id));
    return world.applyToBed(empty) !== 0;
  };
  for (const crop of slow) {
    while (state.seeds[crop.id] > 0 && emptyBeds().length > 4) plantOne(crop);
  }
  for (const crop of quick) {
    while (state.seeds[crop.id] > 0) {
      if (!plantOne(crop)) break;
    }
  }
  // Water every planted bed that is not full.
  world.selectTool(TOOL_CAN);
  for (let i = 0; i < state.beds.length; i += 1) {
    const bed = state.beds[i];
    if (!bed.crop || bed.moisture >= 100) continue;
    if (state.canUses <= 0) world.refillCan();
    world.applyToBed(i);
  }
}

/** Play `days` whole days from a fresh world. */
function playDays(world, days) {
  world.reset();
  for (let d = 0; d < days; d += 1) {
    gardenDay(world);
    world.endDay();
  }
}

/**
 * Set `world` to the named scene and return the screen to draw, the tool to hold, and where to
 * put the mouse so the watering can shows in hand. Scenes: start (Spring day 1, fresh beds),
 * play (Summer day 5, beds at every stage), harvest (ripe beds, full basket), autumn (Autumn,
 * pumpkins growing, rain on the way).
 */
export function stageShot(name, world) {
  if (name === 'start') {
    world.reset();
    // Plant a first row by hand, like a player starting out.
    world.buySeed('lettuce');
    world.buySeed('lettuce');
    world.buySeed('carrot');
    world.buySeed('carrot');
    world.buySeed('tomato');
    world.buySeed('sunflower');
    const plant = (cropId, bed) => {
      world.selectTool(toolForSeed(cropId));
      world.applyToBed(bed);
    };
    plant('lettuce', 0);
    plant('lettuce', 1);
    plant('carrot', 4);
    plant('carrot', 5);
    plant('tomato', 8);
    plant('sunflower', 2);
    world.selectTool(TOOL_CAN);
    for (const bed of [0, 1, 2, 4, 5, 8]) {
      if (world.state.canUses <= 0) world.refillCan();
      world.applyToBed(bed);
    }
    world.selectTool(toolForSeed('lettuce'));
    return { mouse: null, tool: toolForSeed('lettuce') };
  }
  if (name === 'harvest') {
    playDays(world, 8);
    // Harvest most ripe beds into the basket, but leave two ripe beds standing so the
    // frame shows both a full basket and crops ready to pick.
    const ripe = world.state.beds.map((bed, i) => (isMature(bed) ? i : -1)).filter((i) => i !== -1);
    const keep = ripe.slice(-2);
    world.selectTool(TOOL_HARVEST);
    for (const i of ripe) {
      if (!keep.includes(i)) world.applyToBed(i);
    }
    world.selectTool(TOOL_HARVEST);
    const firstRipe = world.state.beds.findIndex((bed) => isMature(bed));
    const mouse = firstRipe === -1 ? null : { x: bedRect(firstRipe).x + bedRect(firstRipe).width / 2, y: bedRect(firstRipe).y + 60 };
    return { mouse, tool: TOOL_HARVEST };
  }
  if (name === 'autumn') {
    playDays(world, 18);
    world.selectTool(TOOL_CAN);
    const bed = world.state.beds.findIndex((b) => b.crop !== null);
    const mouse = bed === -1 ? null : { x: bedRect(bed).x + bedRect(bed).width / 2, y: bedRect(bed).y + 60 };
    return { mouse, tool: TOOL_CAN };
  }
  // play: Summer day 5, the richest frame — beds at every stage of growth.
  playDays(world, 12);
  world.selectTool(TOOL_CAN);
  const bed = world.state.beds.findIndex((b) => b.crop !== null && b.moisture < 100);
  const mouse = bed === -1 ? { x: 640, y: 300 } : { x: bedRect(bed).x + bedRect(bed).width / 2, y: bedRect(bed).y + 60 };
  return { mouse, tool: TOOL_CAN };
}
