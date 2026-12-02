// Everything the player sees, and nothing else: the sky, the beds, the plants, the shop, the
// calendar, the basket, the toolbar, the watering can in hand, and the title, pause and
// summary screens. It reads the world, never changes it.
import { CROPS, FIELD, FONT, PALETTE, SEASONS, SEASON_DAYS, TOTAL_DAYS, WATER, cropById, seasonOf } from './config.js';
import { drawCrop, drawCropIcon } from './crops.js';
import { END_DAY_BUTTON, GARDEN, LEFT_PANEL, PAUSE_BUTTON, RIGHT_PANEL, SELL_BUTTON, TOP_BAR, WELL_BUTTON, bedRect, centerButtonRect, pointIn, seedRowRect, toolRect } from './layout.js';
import { TOOL_CAN, TOOL_HARVEST, TOOL_SHOVEL, isMature, sellPriceFor, stageOf } from './world.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;

const STAGE_NAMES = ['Seeds', 'Sprout', 'Growing', 'Ready!'];
const TIPS = [
  'Rain waters every bed for free.',
  'Pumpkins love Autumn: +50% sale price.',
  'Strawberries love Spring: +50% sale price.',
  'Tomatoes and sunflowers love Summer.',
  'A dry bed grows nothing — keep it watered.',
  'Weeds stop growth. Clear them with the shovel.',
  'Harvest goes to your basket — sell it for coins.',
  'Quick crops pay fast; slow crops pay big.',
];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, rect, title) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  if (title) {
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 17px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(title, rect.x + 12, rect.y + 24);
  }
}

function drawSunIcon(ctx, x, y, r) {
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2c230';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3));
    ctx.lineTo(x + Math.cos(a) * (r + 9), y + Math.sin(a) * (r + 9));
    ctx.stroke();
  }
}

function drawCloudIcon(ctx, x, y, s, color = '#ffffff') {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x - s * 0.4, y, s * 0.4, 0, Math.PI * 2);
  ctx.arc(x + s * 0.35, y - s * 0.1, s * 0.5, 0, Math.PI * 2);
  ctx.arc(x + s * 0.5, y + s * 0.15, s * 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - s * 0.8, y - s * 0.05, s * 1.6, s * 0.45);
}

function drawWeatherIcon(ctx, id, x, y, s) {
  if (id === 'sunny') drawSunIcon(ctx, x, y, s * 0.45);
  else if (id === 'cloudy') drawCloudIcon(ctx, x, y, s, '#e8eef2');
  else {
    drawCloudIcon(ctx, x, y - s * 0.15, s * 0.8, '#dfe7ec');
    ctx.fillStyle = '#4a90d9';
    for (const dx of [-0.4, 0, 0.4]) {
      ctx.beginPath();
      ctx.arc(x + dx * s, y + s * 0.55, s * 0.09, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawDroplet(ctx, x, y, s, color = '#4a90d9') {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x + s * 0.8, y + s * 0.1, x, y + s * 0.8);
  ctx.quadraticCurveTo(x - s * 0.8, y + s * 0.1, x, y - s);
  ctx.fill();
}

function drawBasketIcon(ctx, x, y, s) {
  ctx.strokeStyle = '#8a6844';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y - s * 0.2, s * 0.55, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#b07a3e';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.8, y - s * 0.2);
  ctx.lineTo(x + s * 0.8, y - s * 0.2);
  ctx.lineTo(x + s * 0.55, y + s * 0.7);
  ctx.lineTo(x - s * 0.55, y + s * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a6844';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.8, y + s * 0.15);
  ctx.lineTo(x + s * 0.8, y + s * 0.15);
  ctx.stroke();
}

function drawShovelIcon(ctx, x, y, s) {
  ctx.strokeStyle = '#8a6844';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.5, y + s * 0.6);
  ctx.lineTo(x + s * 0.3, y - s * 0.5);
  ctx.stroke();
  ctx.fillStyle = '#9aa5ad';
  ctx.beginPath();
  ctx.moveTo(x + s * 0.3, y - s * 0.5);
  ctx.lineTo(x + s * 0.85, y - s * 0.25);
  ctx.lineTo(x + s * 0.6, y + s * 0.15);
  ctx.lineTo(x + s * 0.15, y - s * 0.05);
  ctx.closePath();
  ctx.fill();
}

function drawWateringCan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#4a90d9';
  roundRect(ctx, -s * 0.55, -s * 0.35, s * 1.1, s * 0.7, s * 0.18);
  ctx.fill();
  ctx.fillStyle = '#3570ad';
  roundRect(ctx, -s * 0.55, -s * 0.35, s * 1.1, s * 0.22, s * 0.12);
  ctx.fill();
  ctx.strokeStyle = '#3570ad';
  ctx.lineWidth = s * 0.12;
  ctx.beginPath();
  ctx.moveTo(s * 0.5, -s * 0.1);
  ctx.lineTo(s * 1.05, -s * 0.55);
  ctx.stroke();
  ctx.fillStyle = '#3570ad';
  ctx.beginPath();
  ctx.arc(s * 1.08, -s * 0.58, s * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3570ad';
  ctx.lineWidth = s * 0.1;
  ctx.beginPath();
  ctx.arc(-s * 0.55, 0, s * 0.32, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

function drawCoin(ctx, x, y, r) {
  ctx.save();
  ctx.fillStyle = '#e8a91c';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b57d0d';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#b57d0d';
  ctx.font = `bold ${Math.round(r * 1.1)}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('C', x, y + 1);
  ctx.restore();
}

function drawWeed(ctx, x, y, s, time) {
  const sway = Math.sin(time * 2 + x) * 0.08;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  ctx.strokeStyle = '#2f6b2f';
  ctx.lineWidth = 3;
  for (const a of [-0.7, -0.3, 0.1, 0.5]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.sin(a) * s * 0.3, -s * 0.4, Math.sin(a) * s * 0.55, -s * 0.7);
    ctx.stroke();
  }
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let cloudX = 0;

  function drawSky(state, time) {
    const info = seasonOf(state.day);
    const sky = info.season === 'Summer' ? '#ffe9b8' : info.season === 'Autumn' ? '#ffd9a8' : PALETTE.sky;
    const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    grad.addColorStop(0, sky);
    grad.addColorStop(0.55, '#cfe8c0');
    grad.addColorStop(1, PALETTE.grass);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    drawSunIcon(ctx, 1180, 44, 22);
    cloudX = (cloudX + 0.08) % (FIELD.width + 260);
    drawCloudIcon(ctx, FIELD.width + 100 - cloudX, 90, 26, 'rgba(255,255,255,0.85)');
    drawCloudIcon(ctx, FIELD.width + 100 - ((cloudX + 500) % (FIELD.width + 260)), 150, 18, 'rgba(255,255,255,0.7)');
    if (state.weather === 'rainy') {
      ctx.strokeStyle = 'rgba(74,144,217,0.5)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 40; i += 1) {
        const x = ((i * 137 + time * 220) % (FIELD.width + 40)) - 20;
        const y = (i * 89 + time * 420) % FIELD.height;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 4, y + 12);
        ctx.stroke();
      }
    }
  }

  function drawTopBar(state) {
    ctx.fillStyle = 'rgba(255,248,231,0.95)';
    ctx.fillRect(0, 0, FIELD.width, TOP_BAR.height);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, TOP_BAR.height - 2, FIELD.width, 2);
    drawCropIcon(ctx, cropById('sunflower'), 34, 29, 15);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 26px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Sunpatch Garden', 58, 30);
    let x = 58 + ctx.measureText('Sunpatch Garden').width + 26;
    drawCoin(ctx, x + 13, 29, 13);
    x += 30;
    ctx.font = `bold 22px ${FONT}`;
    ctx.fillText(`${state.coins}`, x, 30);
    x += ctx.measureText(`${state.coins}`).width + 8;
    ctx.font = `16px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('coins', x, 31);
    x += ctx.measureText('coins').width + 28;
    const info = seasonOf(state.day);
    drawWeatherIcon(ctx, state.weather, x + 10, 29, 18);
    x += 34;
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 18px ${FONT}`;
    const weatherName = state.weather.charAt(0).toUpperCase() + state.weather.slice(1);
    ctx.fillText(`${weatherName}  •  ${info.season} Day ${info.dayInSeason} of ${SEASON_DAYS}  •  Day ${Math.min(state.day, TOTAL_DAYS)}/${TOTAL_DAYS}`, x, 30);
    ctx.fillStyle = PALETTE.green;
    roundRect(ctx, END_DAY_BUTTON.x, END_DAY_BUTTON.y, END_DAY_BUTTON.width, END_DAY_BUTTON.height, 9);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 17px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(state.over ? 'Season over' : 'End Day  (Space)', END_DAY_BUTTON.x + END_DAY_BUTTON.width / 2, END_DAY_BUTTON.y + 25);
    ctx.fillStyle = '#e8e0cf';
    roundRect(ctx, PAUSE_BUTTON.x, PAUSE_BUTTON.y, PAUSE_BUTTON.width, PAUSE_BUTTON.height, 9);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 16px ${FONT}`;
    ctx.fillText('II', PAUSE_BUTTON.x + PAUSE_BUTTON.width / 2, PAUSE_BUTTON.y + 25);
    ctx.textAlign = 'left';
  }

  function drawShop(state, ui) {
    panel(ctx, LEFT_PANEL, 'Seed Shop');
    CROPS.forEach((crop, index) => {
      const rect = seedRowRect(index);
      const selected = state.tool === `seed:${crop.id}`;
      const bonus = crop.seasons.includes(seasonOf(state.day).season);
      ctx.fillStyle = selected ? '#ffe9b8' : '#f7ecd4';
      roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.gold : '#e5d5b3';
      ctx.lineWidth = selected ? 2.5 : 1.5;
      ctx.stroke();
      drawCropIcon(ctx, crop, rect.x + 24, rect.y + 24, 15);
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `bold 15px ${FONT}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(crop.name + (bonus ? ' ★' : ''), rect.x + 46, rect.y + 17);
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `13px ${FONT}`;
      ctx.fillText(`${crop.days}d  •  sells ${crop.sellPrice}c`, rect.x + 46, rect.y + 35);
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `bold 14px ${FONT}`;
      ctx.textAlign = 'right';
      ctx.fillText(`×${state.seeds[crop.id]}`, rect.x + rect.width - 58, rect.y + 25);
      ctx.fillStyle = state.coins >= crop.seedPrice ? PALETTE.green : '#b0a08a';
      roundRect(ctx, rect.x + rect.width - 52, rect.y + 10, 46, 28, 7);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold 13px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(`Buy ${crop.seedPrice}c`, rect.x + rect.width - 29, rect.y + 25);
      ctx.textAlign = 'left';
    });
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 17px ${FONT}`;
    ctx.fillText('Tools', LEFT_PANEL.x + 12, 442);
    const tools = [
      { id: TOOL_CAN, label: 'Water', hint: 'W', draw: (x, y) => drawDroplet(ctx, x, y + 2, 11) },
      { id: TOOL_HARVEST, label: 'Harvest', hint: 'H', draw: (x, y) => drawBasketIcon(ctx, x, y, 13) },
      { id: TOOL_SHOVEL, label: 'Shovel', hint: 'S', draw: (x, y) => drawShovelIcon(ctx, x, y, 13) },
    ];
    tools.forEach((tool, index) => {
      const rect = toolRect(index);
      const active = state.tool === tool.id;
      ctx.fillStyle = active ? '#ffe9b8' : '#f7ecd4';
      roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 8);
      ctx.fill();
      ctx.strokeStyle = active ? PALETTE.gold : '#e5d5b3';
      ctx.lineWidth = active ? 2.5 : 1.5;
      ctx.stroke();
      tool.draw(rect.x + rect.width / 2, rect.y + 18);
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `bold 12px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(tool.label, rect.x + rect.width / 2, rect.y + 42);
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `10px ${FONT}`;
      ctx.fillText(`[${tool.hint}]`, rect.x + rect.width / 2, rect.y + 52);
      ctx.textAlign = 'left';
    });
    const selectedSeed = state.tool.startsWith('seed:') ? cropById(state.tool.slice(5)) : null;
    if (selectedSeed) {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `13px ${FONT}`;
      ctx.fillText(`Planting: ${selectedSeed.name}`, LEFT_PANEL.x + 12, 522 - 8);
    }
    ctx.fillStyle = state.canUses > 0 ? '#dff0fa' : '#f0e8dc';
    roundRect(ctx, WELL_BUTTON.x, WELL_BUTTON.y, WELL_BUTTON.width, WELL_BUTTON.height, 8);
    ctx.fill();
    ctx.strokeStyle = '#bcd8ea';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    drawDroplet(ctx, WELL_BUTTON.x + 24, WELL_BUTTON.y + 20, 9);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 14px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.canUses > 0 ? `Watering can: ${state.canUses}/${WATER.canUses} fills` : 'Can empty — click the well!', WELL_BUTTON.x + 42, WELL_BUTTON.y + 21);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `12px ${FONT}`;
    ctx.fillText('The can refills every morning.', LEFT_PANEL.x + 12, WELL_BUTTON.y + 62);
    ctx.fillText('Click a bed to use the selected tool.', LEFT_PANEL.x + 12, WELL_BUTTON.y + 80);
    ctx.fillText('Space ends the day. P pauses.', LEFT_PANEL.x + 12, WELL_BUTTON.y + 98);
  }

  function drawBed(state, index, time, ui) {
    const bed = state.beds[index];
    const rect = bedRect(index);
    const hovered = ui.hoverBed === index;
    const wet = bed.moisture >= 70;
    ctx.fillStyle = hovered ? '#a97e46' : PALETTE.bedEdge;
    roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 12);
    ctx.fill();
    ctx.fillStyle = bed.moisture > 0 ? (wet ? PALETTE.soilWet : PALETTE.soil) : PALETTE.soilDry;
    roundRect(ctx, rect.x + 6, rect.y + 6, rect.width - 12, rect.height - 12, 9);
    ctx.fill();
    // Soil rows.
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 2;
    for (let r = 1; r <= 2; r += 1) {
      const y = rect.y + 6 + ((rect.height - 12) / 3) * r;
      ctx.beginPath();
      ctx.moveTo(rect.x + 14, y);
      ctx.lineTo(rect.x + rect.width - 14, y);
      ctx.stroke();
    }
    const cx = rect.x + rect.width / 2;
    const baseY = rect.y + rect.height - 52;
    if (bed.crop) {
      const crop = cropById(bed.crop);
      drawCrop(ctx, crop, stageOf(bed), cx, baseY, 96, time, index * 1.7);
    }
    if (bed.weed) {
      drawWeed(ctx, rect.x + 34, baseY + 4, 26, time);
      drawWeed(ctx, rect.x + rect.width - 34, baseY + 2, 22, time + 2);
      ctx.fillStyle = '#d94f3d';
      ctx.font = `bold 13px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('WEED!', cx, rect.y + 24);
      ctx.textAlign = 'left';
    }
    // Moisture bar.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    roundRect(ctx, rect.x + 12, rect.y + rect.height - 30, rect.width - 24, 9, 4);
    ctx.fill();
    ctx.fillStyle = bed.moisture > 30 ? '#4a90d9' : '#e8a91c';
    if (bed.moisture > 0) {
      roundRect(ctx, rect.x + 12, rect.y + rect.height - 30, (rect.width - 24) * (bed.moisture / 100), 9, 4);
      ctx.fill();
    }
    ctx.fillStyle = '#fff8e7';
    ctx.font = `bold 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (bed.crop) {
      const crop = cropById(bed.crop);
      const stage = stageOf(bed);
      const label = stage === 3 ? `${crop.name} — Ready!` : `${crop.name} • ${bed.progress}/${crop.days} days`;
      ctx.fillText(label, cx, rect.y + rect.height - 44);
    } else if (!bed.weed) {
      ctx.fillStyle = 'rgba(255,248,231,0.75)';
      ctx.fillText('Empty bed', cx, rect.y + rect.height - 44);
    }
    ctx.textAlign = 'left';
    if (hovered) {
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 3;
      roundRect(ctx, rect.x - 2, rect.y - 2, rect.width + 4, rect.height + 4, 13);
      ctx.stroke();
    }
  }

  function drawCalendar(state) {
    panel(ctx, RIGHT_PANEL, 'Season Calendar');
    SEASONS.forEach((season, sIndex) => {
      const y = 108 + sIndex * 44;
      const info = seasonOf(state.day);
      ctx.fillStyle = info.index === sIndex ? PALETTE.ink : PALETTE.muted;
      ctx.font = `bold 14px ${FONT}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(season, RIGHT_PANEL.x + 12, y);
      for (let d = 0; d < SEASON_DAYS; d += 1) {
        const dayNumber = sIndex * SEASON_DAYS + d + 1;
        const x = RIGHT_PANEL.x + 92 + d * 18;
        const done = dayNumber < state.day;
        const today = dayNumber === state.day;
        ctx.fillStyle = done ? PALETTE.green : '#ffffff';
        ctx.beginPath();
        ctx.arc(x, y, today ? 8 : 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = today ? PALETTE.gold : '#c9b896';
        ctx.lineWidth = today ? 3 : 1.5;
        ctx.stroke();
        if (done) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x - 3, y);
          ctx.lineTo(x - 1, y + 3);
          ctx.lineTo(x + 3.5, y - 3);
          ctx.stroke();
        }
      }
    });
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `12px ${FONT}`;
    ctx.fillText('3 seasons • 24 days', RIGHT_PANEL.x + 12, 244);
    // Weather.
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 17px ${FONT}`;
    ctx.fillText('Weather', RIGHT_PANEL.x + 12, 276);
    drawWeatherIcon(ctx, state.weather, RIGHT_PANEL.x + 30, 302, 16);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `15px ${FONT}`;
    ctx.fillText(`Today: ${state.weather.charAt(0).toUpperCase() + state.weather.slice(1)}${state.weather === 'rainy' ? ' — free watering!' : ''}`, RIGHT_PANEL.x + 52, 307);
    drawWeatherIcon(ctx, state.forecast, RIGHT_PANEL.x + 30, 330, 16);
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`Tomorrow: ${state.forecast.charAt(0).toUpperCase() + state.forecast.slice(1)}`, RIGHT_PANEL.x + 52, 335);
    // Basket.
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 17px ${FONT}`;
    ctx.fillText('Harvest Basket', RIGHT_PANEL.x + 12, 372);
    let basketY = 396;
    let any = false;
    const now = seasonOf(state.day).season;
    for (const crop of CROPS) {
      const count = state.basket[crop.id];
      if (count <= 0) continue;
      any = true;
      drawCropIcon(ctx, crop, RIGHT_PANEL.x + 26, basketY, 11);
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `14px ${FONT}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const bonus = crop.seasons.includes(now);
      ctx.fillText(`${crop.name} ×${count}${bonus ? ' ★' : ''}`, RIGHT_PANEL.x + 44, basketY);
      basketY += 26;
    }
    if (!any) {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `13px ${FONT}`;
      ctx.fillText('Empty — harvest ripe crops!', RIGHT_PANEL.x + 12, basketY);
      basketY += 26;
    }
    const basketTotal = basketValueNow(state);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 15px ${FONT}`;
    ctx.fillText(`Basket value: ${basketTotal} coins`, RIGHT_PANEL.x + 12, 496);
    ctx.fillStyle = basketTotal > 0 ? PALETTE.gold : '#d8cbb2';
    roundRect(ctx, SELL_BUTTON.x, SELL_BUTTON.y, SELL_BUTTON.width, SELL_BUTTON.height, 8);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 15px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(basketTotal > 0 ? `Sell basket  (+${basketTotal}c)` : 'Sell basket', SELL_BUTTON.x + SELL_BUTTON.width / 2, SELL_BUTTON.y + 26);
    ctx.textAlign = 'left';
    // Tips.
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 17px ${FONT}`;
    ctx.fillText('Gardener’s Tip', RIGHT_PANEL.x + 12, 588);
    const tip = TIPS[(state.day - 1) % TIPS.length];
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `13px ${FONT}`;
    wrapText(tip, RIGHT_PANEL.x + 12, 608, RIGHT_PANEL.width - 24, 17);
  }

  function basketValueNow(state) {
  const now = seasonOf(state.day).season;
  let total = 0;
  for (const crop of CROPS) {
    if (state.basket[crop.id] > 0) total += sellPriceFor(crop, state.basket[crop.id], now);
  }
  return total;
}

function wrapText(text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let cy = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, cy);
        line = word;
        cy += lineHeight;
      } else line = test;
    }
    if (line) ctx.fillText(line, x, cy);
  }

  function drawTooltip(state, ui) {
    if (ui.hoverBed === null || ui.hoverBed === undefined) return;
    const bed = state.beds[ui.hoverBed];
    const lines = [];
    if (bed.crop) {
      const crop = cropById(bed.crop);
      const stage = stageOf(bed);
      lines.push(`${crop.name} — ${STAGE_NAMES[stage]}`);
      lines.push(stage === 3 ? 'Ripe! Click with Harvest.' : `${bed.progress}/${crop.days} watered days`);
      lines.push(`Sells for ${crop.sellPrice}c${crop.seasons.includes(seasonOf(state.day).season) ? ' ★ in season!' : ''}`);
    } else if (bed.weed) lines.push('Weedy bed — clear it with the shovel.');
    else lines.push('Empty bed — plant a seed here.');
    lines.push(`Soil water: ${Math.round(bed.moisture)}%`);
    const w = 230;
    const h = 22 + lines.length * 18;
    let x = Math.min(ui.mouseX + 16, FIELD.width - w - 8);
    let y = Math.min(ui.mouseY + 16, FIELD.height - h - 8);
    ctx.fillStyle = 'rgba(61,43,31,0.94)';
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.fillStyle = '#fff8e7';
    ctx.font = `13px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    lines.forEach((line, i) => ctx.fillText(line, x + 10, y + 20 + i * 18));
  }

  function drawToast(ui) {
    if (!ui.toast || !ui.toastUntil) return;
    const now = performance.now();
    if (now > ui.toastUntil) return;
    const alpha = Math.min(1, (ui.toastUntil - now) / 500);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `bold 15px ${FONT}`;
    const w = ctx.measureText(ui.toast).width + 32;
    const x = (FIELD.width - w) / 2;
    const y = FIELD.height - 46;
    ctx.fillStyle = 'rgba(61,43,31,0.92)';
    roundRect(ctx, x, y, w, 32, 16);
    ctx.fill();
    ctx.fillStyle = '#fff8e7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ui.toast, FIELD.width / 2, y + 17);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  function drawWateringCanCursor(state, ui) {
    if (state.tool !== TOOL_CAN || ui.mouseX === null || ui.mouseX === undefined) return;
    drawWateringCan(ctx, ui.mouseX, ui.mouseY - 10, 34);
    ctx.fillStyle = '#3570ad';
    for (let i = 0; i < 3; i += 1) {
      const dx = 44 + i * 9;
      const dy = 6 + Math.sin(performance.now() / 300 + i) * 2;
      ctx.beginPath();
      ctx.arc(ui.mouseX + dx, ui.mouseY + dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(44,62,80,0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 340, 110, 600, 470, 18);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 3;
    ctx.stroke();
    drawCropIcon(ctx, cropById('sunflower'), 640, 168, 30);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 44px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('Sunpatch Garden', 640, 232);
    ctx.font = `18px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Plant, water, harvest — and grow the richest', 640, 266);
    ctx.fillText('garden in three seasons.', 640, 292);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `15px ${FONT}`;
    ctx.textAlign = 'left';
    const lines = [
      '•  Click a seed in the shop, then a bed to plant it.',
      '•  Water with the can — crops only grow in damp soil.',
      '•  Harvest ripe crops into your basket, then sell them.',
      '•  In-season crops sell for +50%. Watch the calendar!',
      '•  Clear weeds with the shovel. Rain waters for free.',
      '•  Keys: 1–6 seeds • W water • H harvest • S shovel • Space end day',
    ];
    lines.forEach((line, i) => ctx.fillText(line, 400, 330 + i * 26));
    if (best > 0) {
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `bold 16px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(`Best season so far: ${best} coins`, 640, 330 + lines.length * 26 + 8);
    }
    const btn = centerButtonRect();
    ctx.fillStyle = PALETTE.green;
    roundRect(ctx, btn.x, btn.y, btn.width, btn.height, 12);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 20px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Start Gardening', btn.x + btn.width / 2, btn.y + 27);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(44,62,80,0.5)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 440, 280, 400, 160, 16);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 32px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('Paused', 640, 340);
    ctx.font = `16px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Press P or click to keep gardening.', 640, 380);
    ctx.textAlign = 'left';
  }

  function drawSummary(state, best) {
    ctx.fillStyle = 'rgba(44,62,80,0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 340, 110, 600, 470, 18);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 3;
    ctx.stroke();
    drawCropIcon(ctx, cropById('pumpkin'), 640, 168, 30);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 38px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('Autumn ends — Season Summary', 640, 232);
    const rating = state.earned >= 300 ? 'Master Gardener!' : state.earned >= 180 ? 'Fine Gardener!' : state.earned >= 80 ? 'Growing Gardener!' : 'Sprouting Gardener!';
    ctx.font = `bold 22px ${FONT}`;
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText(rating, 640, 272);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `18px ${FONT}`;
    const rows = [
      ['Coins in hand', `${state.coins}`],
      ['Coins earned from sales', `${state.earned}`],
      ['Crops harvested', `${state.harvested}`],
      ['Seeds planted', `${state.planted}`],
      ['Best season (this browser)', `${Math.max(best, state.coins)}`],
    ];
    rows.forEach(([label, value], i) => {
      const y = 320 + i * 32;
      ctx.textAlign = 'left';
      ctx.fillText(label, 440, y);
      ctx.textAlign = 'right';
      ctx.font = `bold 18px ${FONT}`;
      ctx.fillText(value, 840, y);
      ctx.font = `18px ${FONT}`;
    });
    ctx.textAlign = 'left';
    const btn = centerButtonRect();
    ctx.fillStyle = PALETTE.green;
    roundRect(ctx, btn.x, btn.y, btn.width, btn.height, 12);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 20px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Play Again', btn.x + btn.width / 2, btn.y + 27);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  function draw(state, screen, ui, best, time) {
    drawSky(state, time);
    drawTopBar(state);
    drawShop(state, ui);
    for (let i = 0; i < state.beds.length; i += 1) drawBed(state, i, time, ui);
    drawCalendar(state);
    if (screen === SCREEN_PLAY) {
      drawTooltip(state, ui);
      drawToast(ui);
      drawWateringCanCursor(state, ui);
    }
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    if (screen === SCREEN_PAUSED) drawPaused();
    if (screen === SCREEN_OVER) drawSummary(state, best);
  }

  return { draw };
}
