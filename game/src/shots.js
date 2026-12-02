// Deterministic screenshot presets showing visible multi-day growth, watering can in hand, companion synergies, and calendar.

import { endCurrentDay, spawnNote, spawnSplash } from './garden.js';

function populateDay4Garden(state) {
  state.mode = 'playing';
  state.day = 4;
  state.gold = 164;
  state.waterLevel = 9;
  state.compostCharges = 3;
  state.activeTool = 'water';
  state.seeds = { radish: 3, saffron: 2, sunberry: 1, lavender: 2, pumpkin: 1 };
  state.harvest = { radish: 4, saffron: 1, sunberry: 0, lavender: 1, pumpkin: 0 };
  state.time = 4.2;

  const layout = [
    // Bed 0 (top-left): Radishes & Saffron at mixed stages
    { crop: 'radish', g: 2, m: 2, f: 2 },
    { crop: 'radish', g: 2, m: 1, f: 1 },
    { crop: 'radish', g: 1, m: 2, f: 1 },
    { crop: 'saffron', g: 3, m: 2, f: 2 },
    { crop: 'saffron', g: 2, m: 1, f: 1 },
    { crop: 'saffron', g: 0, m: 0, f: 1 },
    // Bed 1 (top-right): Sunberry & Lavender growing (with companion synergy!)
    { crop: 'sunberry', g: 2, m: 2, f: 2 },
    { crop: 'sunberry', g: 1, m: 1, f: 2 },
    { crop: 'sunberry', g: 0, m: 0, f: 1 },
    { crop: 'lavender', g: 3, m: 1, f: 1 },
    { crop: 'lavender', g: 2, m: 2, f: 1 },
    { crop: 'lavender', g: 1, m: 1, f: 1 },
    // Bed 2 (bottom-left): Pumpkins sprouting & rich soil
    { crop: 'pumpkin', g: 2, m: 2, f: 2 },
    { crop: 'pumpkin', g: 1, m: 1, f: 2 },
    { crop: 'radish', g: 2, m: 1, f: 1 },
    { crop: 'pumpkin', g: 0, m: 1, f: 1 },
    { crop: 'saffron', g: 1, m: 0, f: 1 },
    { crop: null, g: 0, m: 0, f: 1 },
    // Bed 3 (bottom-right): Mixed kitchen bed
    { crop: 'saffron', g: 2, m: 2, f: 2 },
    { crop: 'sunberry', g: 3, m: 1, f: 1 },
    { crop: 'radish', g: 1, m: 1, f: 1 },
    { crop: 'lavender', g: 2, m: 2, f: 1 },
    { crop: 'pumpkin', g: 2, m: 1, f: 2 },
    { crop: null, g: 0, m: 0, f: 1 },
  ];

  layout.forEach((cfg, idx) => {
    const p = state.plots[idx];
    p.cropId = cfg.crop;
    p.growth = cfg.g;
    p.moisture = cfg.m;
    p.fertility = cfg.f;
  });

  // Watering can actively pouring on Bed 0 bottom-middle plot!
  const target = state.plots[4];
  state.hoverPlot = target;
  state.cursorX = target.x + target.size * 0.58;
  state.cursorY = target.y + target.size * 0.52;
  state.pouringTimer = 0.25;
  spawnSplash(state, target.x + 54, target.y + 66, '#5bc0f8', 10);
  spawnNote(state, target.x + 54, target.y + 16, 'SOAKED', '#2475b0');
}

export function setupGardenShot(state, shotName) {
  populateDay4Garden(state);

  if (shotName === 'day4') {
    return;
  }

  if (shotName === 'day7') {
    // Advance the EXACT SAME garden by 3 days so visible growth is unmistakable!
    state.day = 7;
    state.gold = 342;
    state.waterLevel = 7;
    state.harvest = { radish: 3, saffron: 5, sunberry: 4, lavender: 2, pumpkin: 0 };
    for (const p of state.plots) {
      if (p.cropId) {
        p.growth += 4;
      }
      if (p.bedId === 2 && p.row === 1 && p.col === 2) {
        p.cropId = 'saffron';
        p.growth = 3;
        p.moisture = 2;
      }
    }
    state.activeTool = 'harvest';
    const target = state.plots[12];
    state.hoverPlot = target;
    state.cursorX = target.x + 68;
    state.cursorY = target.y + 66;
    state.pouringTimer = 0;
    state.splashParticles.length = 0;
    state.floatingNotes.length = 0;
    // Float cleanly centered above the tile with zero border or tool collision!
    spawnNote(state, target.x + 54, target.y + 16, 'RIPE PUMPKIN!', '#b84b10');
    return;
  }

  if (shotName === 'ledger') {
    state.day = 7;
    state.gold = 342;
    state.splashParticles.length = 0;
    state.floatingNotes.length = 0;
    endCurrentDay(state, null);
    return;
  }

  if (shotName === 'title') {
    state.mode = 'title';
    state.splashParticles.length = 0;
    state.floatingNotes.length = 0;
  }
}
