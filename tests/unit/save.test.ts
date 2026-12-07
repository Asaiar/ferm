import { describe, expect, it } from 'vitest';
import {
  SaveManager,
  SAVE_KEY,
  type KeyValueStorage,
} from '../../src/core/SaveManager';
import { createInitialState } from '../../src/domain/createInitialState';

function memoryStorage(): KeyValueStorage {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

describe('SaveManager', () => {
  it('round-trips state', () => {
    const storage = memoryStorage();
    const saves = new SaveManager(storage);
    const state = { ...createInitialState(0), coins: 77 };
    saves.save(state);
    expect(saves.load()?.coins).toBe(77);
  });

  it('returns null for corrupt data', () => {
    const storage = memoryStorage();
    storage.setItem(SAVE_KEY, '{nope');
    expect(new SaveManager(storage).load()).toBeNull();
  });

  it('returns null when the schema version is unknown', () => {
    const storage = memoryStorage();
    storage.setItem(SAVE_KEY, JSON.stringify({ version: 99, state: {} }));
    expect(new SaveManager(storage).load()).toBeNull();
  });
});
