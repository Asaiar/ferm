import { describe, expect, it } from 'vitest';
import { Store } from '../../src/core/Store';
import { createInitialState } from '../../src/domain/createInitialState';

describe('Store', () => {
  it('emits state changes and unsubscribes', () => {
    const store = new Store(createInitialState(0));
    const seen: number[] = [];
    const off = store.subscribe((s) => seen.push(s.coins));
    store.set({ ...store.get(), coins: 99 });
    off();
    store.set({ ...store.get(), coins: 10 });
    expect(seen).toEqual([99]);
  });
});
