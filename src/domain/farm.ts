import { CROPS } from '../config/balance/crops';
import type { PlotState } from './types';

/** Unix ms when the plot becomes ripe, or null when nothing is planted. */
export function readyAt(plot: PlotState): number | null {
  if (plot.cropId === null || plot.plantedAt === null) return null;
  return plot.plantedAt + CROPS[plot.cropId].growMs;
}

export function isRipe(plot: PlotState, now: number): boolean {
  const ready = readyAt(plot);
  return ready !== null && now >= ready;
}

/** Growth progress in [0, 1]; 0 for an empty plot. */
export function growthProgress(plot: PlotState, now: number): number {
  if (plot.cropId === null || plot.plantedAt === null) return 0;
  const growMs = CROPS[plot.cropId].growMs;
  const elapsed = now - plot.plantedAt;
  return Math.min(1, Math.max(0, elapsed / growMs));
}
