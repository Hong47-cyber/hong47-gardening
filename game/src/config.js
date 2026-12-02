// Every tuning number and colour in one place. The garden is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Garden beds: 4 columns by 3 rows. */
export const BEDS = { cols: 4, rows: 3 };

/** Days in one season; the game runs Spring, Summer, Autumn, then the season summary. */
export const SEASON_DAYS = 8;
export const SEASONS = ['Spring', 'Summer', 'Autumn'];
export const TOTAL_DAYS = SEASONS.length * SEASON_DAYS;

/** Coins the gardener starts with. */
export const START_COINS = 20;

/** Water: a watering fills a bed to 100; a sunny day drinks 40, a cloudy day 20, rain refills all. */
export const WATER = { full: 100, sunnyUse: 40, cloudyUse: 20, canUses: 4 };

/** Each day a weed may sprout on a random bed (at most this many weeds at once). */
export const WEED = { chance: 0.25, max: 3 };

/** A crop in its bonus season sells for this much more. */
export const SEASON_BONUS = 1.5;

/** Weather rolled each morning: sunny, cloudy, or rainy (rain waters every bed for free). */
export const WEATHER = [
  { id: 'sunny', label: 'Sunny', chance: 0.5, icon: '☀' },
  { id: 'cloudy', label: 'Cloudy', chance: 0.3, icon: '☁' },
  { id: 'rainy', label: 'Rainy', chance: 0.2, icon: '🌧' },
];

/**
 * The six crops. `days` is how many watered days it takes to ripen; `yield` is how many
 * fruits one harvest gives; `seasons` lists the seasons that pay the season bonus.
 */
export const CROPS = [
  { id: 'lettuce', name: 'Lettuce', days: 2, seedPrice: 2, sellPrice: 6, yield: 2, seasons: ['Spring', 'Summer', 'Autumn'], color: '#7dc242', dark: '#4e8f2a', fruit: '#a8d94e' },
  { id: 'carrot', name: 'Carrot', days: 3, seedPrice: 3, sellPrice: 10, yield: 2, seasons: ['Spring', 'Autumn'], color: '#e8823a', dark: '#b85c1e', fruit: '#f49a4b' },
  { id: 'sunflower', name: 'Sunflower', days: 3, seedPrice: 4, sellPrice: 12, yield: 1, seasons: ['Summer'], color: '#f2c230', dark: '#8a6d1f', fruit: '#ffd94d' },
  { id: 'tomato', name: 'Tomato', days: 4, seedPrice: 5, sellPrice: 16, yield: 3, seasons: ['Summer'], color: '#d94f3d', dark: '#8f2f24', fruit: '#e8604a' },
  { id: 'strawberry', name: 'Strawberry', days: 5, seedPrice: 8, sellPrice: 26, yield: 2, seasons: ['Spring'], color: '#e84a6f', dark: '#a12c46', fruit: '#ff5c7a' },
  { id: 'pumpkin', name: 'Pumpkin', days: 6, seedPrice: 10, sellPrice: 34, yield: 1, seasons: ['Autumn'], color: '#e87a24', dark: '#9a4d12', fruit: '#f08c30' },
];

export function cropById(id) {
  return CROPS.find((crop) => crop.id === id) ?? null;
}

/** The season of a day number (1-based), and the day inside that season. */
export function seasonOf(day) {
  const index = Math.min(SEASONS.length - 1, Math.floor((day - 1) / SEASON_DAYS));
  return { season: SEASONS[index], index, dayInSeason: day - index * SEASON_DAYS };
}

export const PALETTE = {
  sky: '#bfe3f0',
  skyWarm: '#ffe9b8',
  grass: '#8fce6e',
  grassDark: '#6db356',
  soil: '#7a5230',
  soilWet: '#5d3d22',
  soilDry: '#8a6844',
  bedEdge: '#5e3d20',
  panel: '#fff8e7',
  panelEdge: '#d9c39a',
  ink: '#3d2b1f',
  muted: '#8a7a68',
  gold: '#e8a91c',
  green: '#4e8f2a',
  red: '#d94f3d',
  blue: '#4a90d9',
  night: '#2c3e50',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Where the best season total is kept between visits (this browser only). */
export const BEST_KEY = 'sunpatch-garden.best';
