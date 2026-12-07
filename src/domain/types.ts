export type CropId = 'radish' | 'carrot' | 'wheat';

export type PlotState = {
  id: number;
  unlocked: boolean;
  cropId: CropId | null;
  plantedAt: number | null;
};

export type GameState = {
  version: number;
  createdAt: number;
  lastSavedAt: number;
  coins: number;
  xp: number;
  level: number;
  plots: PlotState[];
  inventory: Record<CropId, number>;
  stats: {
    totalHarvested: number;
    totalEarned: number;
    totalPlanted: number;
  };
  settings: {
    sound: boolean;
    music: boolean;
  };
  flags: {
    offlineSummarySeen: boolean;
    starterGrantAt: number | null;
  };
};

export type Result<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };
