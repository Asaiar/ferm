import { createInitialState } from '../domain/createInitialState';
import type { GameState } from '../domain/types';
import { EventBus } from './EventBus';

export type AppEvents = {
  'state:changed': GameState;
};

/**
 * Single source of truth for UI and scenes.
 * Domain commands produce the next state; the store publishes it.
 */
export class Store {
  readonly bus = new EventBus<AppEvents>();
  private state: GameState;

  constructor(initial: GameState = createInitialState()) {
    this.state = initial;
  }

  get(): GameState {
    return this.state;
  }

  set(next: GameState): void {
    this.state = next;
    this.bus.emit('state:changed', next);
  }

  subscribe(handler: (state: GameState) => void): () => void {
    return this.bus.on('state:changed', handler);
  }
}

export const store = new Store();
