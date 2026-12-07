import type { GameState } from '../domain/types';

export const SAVE_KEY = 'ferm:save:v1';

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

type SaveEnvelope = {
  version: number;
  savedAt: number;
  state: GameState;
};

function defaultStorage(): KeyValueStorage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/**
 * M1 save layer: JSON round-trip and a corrupt-data guard.
 * Migrations and validation land in M4.
 */
export class SaveManager {
  constructor(private readonly storage: KeyValueStorage | null = defaultStorage()) {}

  load(): GameState | null {
    if (!this.storage) return null;
    try {
      const raw = this.storage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<SaveEnvelope>;
      const state = parsed.state;
      if (parsed.version !== 1 || !state || !Array.isArray(state.plots)) {
        return null;
      }
      return state;
    } catch {
      return null;
    }
  }

  save(state: GameState): void {
    if (!this.storage) return;
    try {
      const envelope: SaveEnvelope = {
        version: state.version,
        savedAt: Date.now(),
        state,
      };
      this.storage.setItem(SAVE_KEY, JSON.stringify(envelope));
    } catch {
      // Storage may be full or blocked; the game keeps running.
    }
  }
}

export const saveManager = new SaveManager();
