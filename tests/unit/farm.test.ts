import { describe, expect, it } from 'vitest';
import { createInitialState } from '../../src/domain/createInitialState';
import { growthProgress, isRipe, readyAt } from '../../src/domain/farm';

const planted = (plantedAt: number) => ({
  id: 0,
  unlocked: true,
  cropId: 'radish' as const,
  plantedAt,
});

describe('farm growth', () => {
  it('an empty plot has no ready time', () => {
    const plot = { id: 0, unlocked: true, cropId: null, plantedAt: null };
    expect(readyAt(plot)).toBeNull();
    expect(isRipe(plot, 1000)).toBe(false);
    expect(growthProgress(plot, 1000)).toBe(0);
  });

  it('radish is ripe after 45 seconds', () => {
    const plot = planted(1_000);
    expect(readyAt(plot)).toBe(46_000);
    expect(isRipe(plot, 45_999)).toBe(false);
    expect(isRipe(plot, 46_000)).toBe(true);
  });

  it('progress is clamped between 0 and 1', () => {
    expect(growthProgress(planted(1_000), 500)).toBe(0);
    expect(growthProgress(planted(1_000), 23_500)).toBeCloseTo(0.5, 2);
    expect(growthProgress(planted(1_000), 999_000)).toBe(1);
  });

  it('initial state has 6 plots and 3 unlocked', () => {
    const state = createInitialState(0);
    expect(state.coins).toBe(50);
    expect(state.plots).toHaveLength(6);
    expect(state.plots.filter((p) => p.unlocked)).toHaveLength(3);
    expect(state.version).toBe(1);
  });
});
