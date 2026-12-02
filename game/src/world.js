// The game's rules and state, with no drawing and no browser in it: the beds, the seeds and
// harvest the gardener owns, the water in the soil, the weeds, the days and the seasons.
// Every action returns what happened as bit flags, so the caller can play a sound or announce
// it without the world knowing about screens or sound.
import { BEDS, CROPS, SEASON_DAYS, SEASONS, SEASON_BONUS, START_COINS, TOTAL_DAYS, WATER, WEATHER, WEED, cropById, seasonOf } from './config.js';

export const EVENT_PLANT = 1;
export const EVENT_WATER = 2;
export const EVENT_HARVEST = 4;
export const EVENT_WEED = 8;
export const EVENT_ERROR = 16;
export const EVENT_SELL = 32;
export const EVENT_DAY = 64;
export const EVENT_RAIN = 128;
export const EVENT_OVER = 256;

export const TOOL_CAN = 'can';
export const TOOL_HARVEST = 'harvest';
export const TOOL_SHOVEL = 'shovel';

export function toolForSeed(cropId) {
  return `seed:${cropId}`;
}

export function stageOf(bed) {
  if (!bed.crop) return -1;
  const crop = cropById(bed.crop);
  if (bed.progress <= 0) return 0;
  if (bed.progress >= crop.days) return 3;
  return Math.min(2, 1 + Math.floor((bed.progress / crop.days) * 2));
}

export function isMature(bed) {
  return bed.crop !== null && stageOf(bed) === 3;
}

export function isBonusSeason(crop, season) {
  return crop.seasons.includes(season);
}

export function sellPriceFor(crop, count, season) {
  const unit = isBonusSeason(crop, season) ? Math.round(crop.sellPrice * SEASON_BONUS) : crop.sellPrice;
  return unit * count;
}

export function createWorld(random) {
  const beds = [];
  for (let index = 0; index < BEDS.cols * BEDS.rows; index += 1) {
    beds.push({ crop: null, progress: 0, moisture: 50, weed: false });
  }
  const state = {
    day: 1,
    coins: START_COINS,
    seeds: {},
    basket: {},
    beds,
    canUses: WATER.canUses,
    weather: 'sunny',
    forecast: 'sunny',
    tool: toolForSeed('lettuce'),
    harvested: 0,
    earned: 0,
    planted: 0,
    over: false,
    lastEvents: [],
  };
  for (const crop of CROPS) {
    state.seeds[crop.id] = 0;
    state.basket[crop.id] = 0;
  }

  function rollWeather() {
    const roll = random();
    let acc = 0;
    for (const w of WEATHER) {
      acc += w.chance;
      if (roll < acc) return w.id;
    }
    return 'sunny';
  }

  function weatherLabel(id) {
    return WEATHER.find((w) => w.id === id);
  }

  function reset() {
    state.day = 1;
    state.coins = START_COINS;
    state.canUses = WATER.canUses;
    state.tool = toolForSeed('lettuce');
    state.harvested = 0;
    state.earned = 0;
    state.planted = 0;
    state.over = false;
    state.lastEvents = [];
    for (const crop of CROPS) {
      state.seeds[crop.id] = 0;
      state.basket[crop.id] = 0;
    }
    for (const bed of state.beds) {
      bed.crop = null;
      bed.progress = 0;
      bed.moisture = 50;
      bed.weed = false;
    }
    state.weather = rollWeather();
    state.forecast = rollWeather();
  }

  function season() {
    return seasonOf(state.day).season;
  }

  function basketValue() {
    const now = season();
    let total = 0;
    for (const crop of CROPS) {
      if (state.basket[crop.id] > 0) total += sellPriceFor(crop, state.basket[crop.id], now);
    }
    return total;
  }

  function buySeed(cropId) {
    const crop = cropById(cropId);
    if (!crop || state.coins < crop.seedPrice) return EVENT_ERROR;
    state.coins -= crop.seedPrice;
    state.seeds[cropId] += 1;
    return 0;
  }

  function selectTool(tool) {
    state.tool = tool;
    return 0;
  }

  function applyToBed(index) {
    const bed = state.beds[index];
    if (!bed) return EVENT_ERROR;
    const tool = state.tool;
    if (tool === TOOL_CAN) {
      if (state.canUses <= 0) return EVENT_ERROR;
      if (bed.moisture >= WATER.full) return EVENT_ERROR;
      bed.moisture = WATER.full;
      state.canUses -= 1;
      return EVENT_WATER;
    }
    if (tool === TOOL_HARVEST) {
      if (!isMature(bed)) return EVENT_ERROR;
      const crop = cropById(bed.crop);
      state.basket[crop.id] += crop.yield;
      state.harvested += crop.yield;
      bed.crop = null;
      bed.progress = 0;
      bed.moisture = Math.max(0, bed.moisture - 20);
      return EVENT_HARVEST;
    }
    if (tool === TOOL_SHOVEL) {
      if (!bed.weed) return EVENT_ERROR;
      bed.weed = false;
      return EVENT_WEED;
    }
    if (tool.startsWith('seed:')) {
      const cropId = tool.slice(5);
      const crop = cropById(cropId);
      if (!crop || bed.crop !== null || bed.weed) return EVENT_ERROR;
      if (state.seeds[cropId] <= 0) return EVENT_ERROR;
      state.seeds[cropId] -= 1;
      bed.crop = cropId;
      bed.progress = 0;
      state.planted += 1;
      return EVENT_PLANT;
    }
    return EVENT_ERROR;
  }

  function sellBasket() {
    const total = basketValue();
    if (total <= 0) return EVENT_ERROR;
    for (const crop of CROPS) state.basket[crop.id] = 0;
    state.coins += total;
    state.earned += total;
    return EVENT_SELL;
  }

  function refillCan() {
    if (state.canUses >= WATER.canUses) return EVENT_ERROR;
    state.canUses = WATER.canUses;
    return EVENT_WATER;
  }

  /** End the day: crops drink and grow, rain falls, weeds may sprout, a new day dawns. */
  function endDay() {
    if (state.over) return EVENT_OVER;
    const events = [];
    const today = state.weather;
    let grew = 0;
    if (today === 'rainy') {
      for (const bed of state.beds) bed.moisture = WATER.full;
      events.push('Rain watered every bed.');
    }
    const use = today === 'sunny' ? WATER.sunnyUse : today === 'cloudy' ? WATER.cloudyUse : 0;
    for (const bed of state.beds) {
      if (!bed.crop || bed.weed) continue;
      if (bed.moisture > 0) {
        bed.progress += 1;
        grew += 1;
      }
      bed.moisture = Math.max(0, bed.moisture - use);
    }
    if (grew > 0) events.push(`${grew} crop${grew === 1 ? '' : 's'} grew.`);
    // A weed may sprout on a random bed that has none yet.
    const weeds = state.beds.filter((bed) => bed.weed).length;
    if (weeds < WEED.max && random() < WEED.chance) {
      const clear = state.beds.map((bed, i) => i).filter((i) => !state.beds[i].weed);
      const pick = clear[Math.floor(random() * clear.length)];
      state.beds[pick].weed = true;
      events.push('A weed sprouted — clear it with the shovel.');
    }
    state.day += 1;
    state.weather = state.forecast;
    state.forecast = rollWeather();
    state.canUses = WATER.canUses;
    if (state.day > TOTAL_DAYS) {
      state.over = true;
      state.lastEvents = ['The season is over.'];
      return EVENT_DAY | EVENT_OVER;
    }
    const info = seasonOf(state.day);
    if (info.dayInSeason === 1) events.push(`A new season begins: ${info.season}!`);
    if (state.weather === 'rainy') events.push('Rain is coming tomorrow.');
    state.lastEvents = events;
    return EVENT_DAY | (today === 'rainy' ? EVENT_RAIN : 0);
  }

  reset();

  return {
    state,
    reset,
    season,
    weatherLabel,
    basketValue,
    buySeed,
    selectTool,
    applyToBed,
    sellBasket,
    refillCan,
    endDay,
  };
}
