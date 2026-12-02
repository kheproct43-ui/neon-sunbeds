// Entry point: interactive mouse/keyboard loop, instant plot actions, day cycle, and shot runner.

import { createGardenAudio } from './audio.js';
import { CROP_ORDER, HEIGHT, WIDTH } from './crops.js';
import {
  beginNextMorning,
  buySeedPack,
  createGardenState,
  endCurrentDay,
  getPlotAt,
  interactWithPlot,
  sellHarvestCrate,
  spawnNote,
  updateGardenFx,
} from './garden.js';
import { renderGarden, UI_HITBOXES } from './renderer.js';
import { setupGardenShot } from './shots.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
canvas.width = WIDTH;
canvas.height = HEIGHT;

const audio = createGardenAudio();
let state = createGardenState();

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

function toCanvasCoords(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * WIDTH,
    y: ((e.clientY - rect.top) / rect.height) * HEIGHT,
  };
}

function handleAction(id) {
  if (id === 'start_game') {
    state = createGardenState();
    state.mode = 'playing';
    audio.playDawn();
    return;
  }
  if (id === 'next_morning') {
    if (state.mode === 'season_end') {
      state = createGardenState();
      state.mode = 'playing';
    } else {
      beginNextMorning(state);
    }
    audio.playDawn();
    return;
  }
  if (id === 'end_day') {
    endCurrentDay(state, audio);
    return;
  }
  if (id === 'sell_crate') {
    sellHarvestCrate(state, audio);
    return;
  }
  if (id === 'refill_well') {
    state.waterLevel = state.waterMax;
    spawnNote(state, 442, 620, 'WATERING CAN FULL', '#2b7db8');
    audio.playWater();
    return;
  }
  if (id.startsWith('tool:')) {
    state.activeTool = id.slice(5);
    return;
  }
  if (id.startsWith('buy:')) {
    buySeedPack(state, id.slice(4), audio);
  }
}

canvas.addEventListener('mousemove', (e) => {
  const pos = toCanvasCoords(e);
  state.cursorX = pos.x;
  state.cursorY = pos.y;
  state.hoverPlot = state.mode === 'playing' ? getPlotAt(state, pos.x, pos.y) : null;
});

canvas.addEventListener('mousedown', (e) => {
  const pos = toCanvasCoords(e);
  state.cursorX = pos.x;
  state.cursorY = pos.y;

  // Check UI hitboxes first
  for (let i = UI_HITBOXES.length - 1; i >= 0; i--) {
    const box = UI_HITBOXES[i];
    if (pos.x >= box.x && pos.x <= box.x + box.w && pos.y >= box.y && pos.y <= box.y + box.h) {
      handleAction(box.id);
      return;
    }
  }

  if (state.mode === 'playing') {
    const plot = getPlotAt(state, pos.x, pos.y);
    if (plot) {
      interactWithPlot(state, plot, audio);
    }
  }
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    if (state.mode === 'title') handleAction('start_game');
    else if (state.mode === 'playing') handleAction('end_day');
    else if (state.mode === 'ledger' || state.mode === 'season_end') handleAction('next_morning');
  } else if (e.key === '1') state.activeTool = 'water';
  else if (e.key === '2') state.activeTool = 'harvest';
  else if (e.key === '3') state.activeTool = 'compost';
  else if (e.key >= '4' && e.key <= '8') {
    const idx = parseInt(e.key, 10) - 4;
    if (CROP_ORDER[idx]) state.activeTool = `seed:${CROP_ORDER[idx]}`;
  } else if (e.code === 'KeyF') {
    handleAction('refill_well');
  } else if (e.code === 'KeyM') {
    audio.toggleMute();
  }
});

if (shotName) {
  setupGardenShot(state, shotName);
  renderGarden(ctx, state);
  window.__SUNBEDS_SHOT_READY__ = true;
} else {
  setupGardenShot(state, 'title');
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    updateGardenFx(state, dt);
    renderGarden(ctx, state);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
