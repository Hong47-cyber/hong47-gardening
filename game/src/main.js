// Boot and the one loop: input is read every frame and the renderer paints what is there.
// The garden is turn-based — days advance only when the gardener ends one — so the loop has no
// fixed-step simulation, only the clock that sways the plants and fades the toasts. The game
// moves between four screens: title, play, paused and the season summary.
//
// ?seed=N fixes the weather and weeds. ?shot=start|play|harvest|autumn (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady.
import { BEST_KEY, CROPS } from './config.js';
import { createRandom } from './random.js';
import { EVENT_DAY, EVENT_ERROR, EVENT_HARVEST, EVENT_OVER, EVENT_PLANT, EVENT_RAIN, EVENT_SELL, EVENT_WATER, EVENT_WEED, createWorld } from './world.js';
import { ACTION_CONFIRM, ACTION_PAUSE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  const ui = {
    hoverBed: null,
    mouseX: scene.mouse ? scene.mouse.x : null,
    mouseY: scene.mouse ? scene.mouse.y : null,
    toast: null,
    toastUntil: 0,
  };
  let painted = 0;
  function paint() {
    renderer.draw(world.state, SCREEN_PLAY, ui, 0, 1.2);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  const ui = { hoverBed: null, mouseX: null, mouseY: null, toast: null, toastUntil: 0 };

  function announce(message) {
    status.textContent = message;
  }

  function showToast(message) {
    ui.toast = message;
    ui.toastUntil = performance.now() + 3000;
  }

  function startGame() {
    world.reset();
    screen = SCREEN_PLAY;
    showToast('Spring Day 1 — plant your first seeds!');
    announce('Playing. Spring Day 1. Plant your first seeds.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.coins > best) {
      best = world.state.coins;
      saveBest(best);
    }
    announce(`Season over. ${world.state.coins} coins, ${world.state.harvested} crops harvested.`);
  }

  function playEvents(events) {
    if (events & EVENT_ERROR) audio.error();
    if (events & EVENT_PLANT) audio.plant();
    if (events & EVENT_WATER) audio.water();
    if (events & EVENT_HARVEST) audio.harvest();
    if (events & EVENT_SELL) {
      audio.coin();
      showToast(`Sold the basket for ${world.state.earned} coins in all.`);
    }
    if (events & EVENT_WEED) audio.weed();
    if (events & EVENT_RAIN) audio.rain();
    if (events & EVENT_DAY) {
      audio.day();
      if (world.state.over) endGame();
      else if (world.state.lastEvents.length > 0) showToast(world.state.lastEvents[0]);
    }
  }

  function handleClick(click) {
    const state = world.state;
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      if (click.kind === 'center') {
        audio.unlock();
        startGame();
      }
      return;
    }
    if (screen === SCREEN_PAUSED) {
      if (click.kind === 'pause' || click.kind === 'center') screen = SCREEN_PLAY;
      return;
    }
    switch (click.kind) {
      case 'bed': {
        const events = world.applyToBed(click.index);
        playEvents(events);
        if (events & EVENT_ERROR) showToast('That will not work here.');
        else if (events & EVENT_PLANT) showToast('Planted! Keep the soil damp.');
        else if (events & EVENT_HARVEST) showToast('Harvested! Sell the basket when it is full.');
        break;
      }
      case 'seed': {
        const crop = CROPS[click.index];
        if (state.seeds[crop.id] > 0) {
          world.selectTool(`seed:${crop.id}`);
          showToast(`Planting ${crop.name} — click a bed.`);
        } else {
          const bought = world.buySeed(crop.id);
          if (bought & EVENT_ERROR) {
            audio.error();
            showToast('Not enough coins for that seed.');
          } else {
            audio.coin();
            world.selectTool(`seed:${crop.id}`);
            showToast(`Bought ${crop.name} seed — click a bed to plant it.`);
          }
        }
        break;
      }
      case 'buy': {
        const crop = CROPS[click.index];
        const bought = world.buySeed(crop.id);
        if (bought & EVENT_ERROR) {
          audio.error();
          showToast('Not enough coins for that seed.');
        } else audio.coin();
        break;
      }
      case 'tool':
        world.selectTool(click.tool);
        break;
      case 'well': {
        const events = world.refillCan();
        if (events & EVENT_ERROR) showToast('The can is already full.');
        else {
          audio.water();
          showToast('Can refilled at the well.');
        }
        break;
      }
      case 'sell': {
        const events = world.sellBasket();
        playEvents(events);
        if (events & EVENT_ERROR) showToast('The basket is empty — harvest something first.');
        break;
      }
      case 'endday': {
        const events = world.endDay();
        playEvents(events);
        break;
      }
      case 'pause':
        screen = SCREEN_PAUSED;
        announce('Paused.');
        break;
      default:
        break;
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM) {
      audio.unlock();
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
      else if (screen === SCREEN_PLAY) playEvents(world.endDay());
      else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
    }
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      } else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
    }
  }

  function frame() {
    requestAnimationFrame(frame);
    handleActions();
    for (const click of input.takeClicks()) handleClick(click);
    ui.hoverBed = screen === SCREEN_PLAY ? input.hoverBed : null;
    ui.mouseX = input.mouseX;
    ui.mouseY = input.mouseY;
    renderer.draw(world.state, screen, ui, best, performance.now() / 1000);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Sunpatch Garden. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
