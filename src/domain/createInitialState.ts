import { PLOT_COSTS } from '../config/balance/plots';
import type { GameState, PlotState } from './types';

export const SAVE_VERSION = 1;

export function createInitialState(now = Date.now()): GameState {
  const plots: PlotState[] = PLOT_COSTS.map((cost, id) => ({
    id,
    unlocked: cost === 0,
    cropId: null,
    plantedAt: null,
  }));

  return {
    version: SAVE_VERSION,
    createdAt: now,
    lastSavedAt: now,
    coins: 50,
    xp: 0,
    level: 1,
    plots,
    inventory: { radish: 0, carrot: 0, wheat: 0 },
    stats: {
      totalHarvested: 0,
      totalEarned: 0,
      totalPlanted: 0,
    },
    settings: {
      sound: true,
      music: false,
    },
    flags: {
      offlineSummarySeen: false,
      starterGrantAt: null,
    },
  };
}
