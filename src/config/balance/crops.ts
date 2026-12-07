import type { CropId } from '../../domain/types';

export type CropConfig = {
  id: CropId;
  name: string;
  seedCost: number;
  growMs: number;
  sellPrice: number;
  xp: number;
  unlockLevel: number;
};

export const CROPS: Record<CropId, CropConfig> = {
  radish: {
    id: 'radish',
    name: 'Редис',
    seedCost: 5,
    growMs: 45_000,
    sellPrice: 9,
    xp: 2,
    unlockLevel: 1,
  },
  carrot: {
    id: 'carrot',
    name: 'Морковь',
    seedCost: 12,
    growMs: 120_000,
    sellPrice: 25,
    xp: 5,
    unlockLevel: 2,
  },
  wheat: {
    id: 'wheat',
    name: 'Пшеница',
    seedCost: 25,
    growMs: 300_000,
    sellPrice: 65,
    xp: 10,
    unlockLevel: 3,
  },
};
