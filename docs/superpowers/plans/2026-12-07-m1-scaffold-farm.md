# M1 — Scaffold and Empty Farm Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A verified Phaser 4 project that boots into a 360 × 640 pixel-art farm with a house, six plots (three unlocked), a HUD, and a smoke playtest.

**Architecture:** Scaffold with `phaser-init`, then replace the template game with a domain-driven slice: pure TypeScript state (`src/domain`), a tiny store (`src/core`), and scenes that only render and route input. Placeholder textures are generated in `PreloaderScene` with the final texture keys.

**Tech Stack:** Phaser 4.2.1, TypeScript 7 (strict), Vite 8, Vitest 5, Playwright.

**Spec:** `docs/GDD.md`, `docs/ARCHITECTURE.md`, `docs/ART_DIRECTION.md`

## Global Constraints

- Base resolution 360 × 640; `Scale.FIT`; `pixelArt: true`; `roundPixels: true`.
- No physics in M1 (`--physics none`).
- `src/domain` and `src/config` must not import Phaser.
- All balance values live in `src/config/balance/*`; no magic numbers in scenes.
- Code identifiers in English; UI text in Russian.
- Save key is `ferm:save:v1`; schema version is `1`.
- Every task ends with a commit.

## Review Focus

- **Tall-phone scaling:** 360 × 640 fitted into 390 × 844 must not blur the canvas or misplace taps. Test: playtest at `--device iphone` in Task 6.
- **Scene registration:** a missing scene key yields a black screen that type-checks. Test: `waitFor(FarmScene)` in Task 6.
- **Layout overlap:** the third plot row must not collide with the bottom panel. Test: assert last plot bottom `< 568` in Task 5.
- **Corrupt save:** a malformed localStorage value must not crash boot. Test: `SaveManager.load()` returns `null` on bad JSON in Task 3.
- **Negative/zero timestamps:** growth math must not produce negative progress. Test: `growthProgress` clamps to 0 in Task 2.

---

### Task 1: Scaffold and baseline verification

**Files:**
- Create: scaffold output (`package.json`, `index.html`, `src/`, `tests/`, `playtest/`, `tools/`, `.github/`, `.gitignore`)
- Modify: `.gitignore` (merge)

**Interfaces:**
- Produces: npm scripts `dev`, `build`, `typecheck`, `test`, `playtest`, `playtest:build`, `verify`.

- [ ] **Step 1: Move the existing ignore file aside**

```bash
mv .gitignore .gitignore.local
```

- [ ] **Step 2: Run the scaffold**

```bash
node .agents/skills/phaser-init/scripts/scaffold.mjs . \
  --name ferm --title Ferm \
  --width 360 --height 640 \
  --pixel-art --physics none
```

Expected: files created, `npm install` succeeds.

- [ ] **Step 3: Merge ignore rules**

Append the contents of `.gitignore.local` to the generated `.gitignore`, then remove the temp file.

- [ ] **Step 4: Install Chromium for the playtest**

```bash
npx playwright install chromium
```

- [ ] **Step 5: Run the scaffold gate**

Run: `npm run verify`
Expected: typecheck + tests + production playtest pass (the template game is still in place).

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: scaffold Phaser 4 project"
```

---

### Task 2: Config, theme, domain state, growth math

**Files:**
- Create: `src/config/game.ts`, `src/config/theme.ts`, `src/config/balance/crops.ts`, `src/domain/types.ts`, `src/domain/createInitialState.ts`, `src/domain/farm.ts`
- Test: `tests/unit/farm.test.ts`
- Delete: `src/logic/score.ts`, `tests/score.test.ts`

**Interfaces:**
- Produces:
  - `GAME_WIDTH: 360`, `GAME_HEIGHT: 640`
  - `PALETTE` and `LAYOUT` constants
  - `CROPS: Record<CropId, CropConfig>`
  - `GameState`, `PlotState`, `CropId`
  - `createInitialState(now?: number): GameState`
  - `readyAt(plot: PlotState): number | null`
  - `isRipe(plot: PlotState, now: number): boolean`
  - `growthProgress(plot: PlotState, now: number): number`

- [ ] **Step 1: Write failing tests**

```ts
import { describe, expect, it } from 'vitest';
import { createInitialState } from '../../src/domain/createInitialState';
import { growthProgress, isRipe, readyAt } from '../../src/domain/farm';

const planted = (plantedAt: number) => ({
  id: 0, unlocked: true, cropId: 'radish' as const, plantedAt,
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
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- tests/unit/farm.test.ts`
Expected: FAIL — modules not found.

- [ ] **Step 3: Implement types and config**

`src/domain/types.ts`:

```ts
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
  stats: { totalHarvested: number; totalEarned: number; totalPlanted: number };
  settings: { sound: boolean; music: boolean };
  flags: { offlineSummarySeen: boolean; starterGrantAt: number | null };
};
```

`src/config/balance/crops.ts`:

```ts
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
  radish: { id: 'radish', name: 'Редис', seedCost: 5, growMs: 45_000, sellPrice: 9, xp: 2, unlockLevel: 1 },
  carrot: { id: 'carrot', name: 'Морковь', seedCost: 12, growMs: 120_000, sellPrice: 25, xp: 5, unlockLevel: 2 },
  wheat: { id: 'wheat', name: 'Пшеница', seedCost: 25, growMs: 300_000, sellPrice: 65, xp: 10, unlockLevel: 3 },
};
```

`src/config/theme.ts`: export `PALETTE` (16 hex numbers) and `LAYOUT`:

```ts
export const LAYOUT = {
  width: 360, height: 640,
  hudHeight: 64, bottomHeight: 72,
  plotSize: 96, plotGap: 16,
  gridX: 76, gridY: 200,
} as const;
```

- [ ] **Step 4: Implement initial state and growth math**

`createInitialState(now = Date.now())` returns coins 50, xp 0, level 1, six plots (first three unlocked), zero inventory, stats zero, `settings.sound = true`, version 1.

`farm.ts` uses `CROPS[plot.cropId].growMs`; `growthProgress` returns `clamp((now - plantedAt) / growMs, 0, 1)`; `readyAt` returns `plantedAt + growMs`; `isRipe` compares `now >= readyAt`.

- [ ] **Step 5: Run tests and typecheck**

Run: `npm test -- tests/unit/farm.test.ts && npm run typecheck`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: add domain state, balance config and growth math"
```

---

### Task 3: Store, EventBus, SaveManager stub

**Files:**
- Create: `src/core/EventBus.ts`, `src/core/Store.ts`, `src/core/SaveManager.ts`
- Test: `tests/unit/store.test.ts`, `tests/unit/save.test.ts`

**Interfaces:**
- Produces:
  - `class EventBus<E>` with `on(event, fn): () => void`, `emit(event, payload)`
  - `class Store` with `get(): GameState`, `set(next: GameState): void`, `subscribe(fn): () => void`
  - `store` singleton
  - `class SaveManager` with `constructor(storage?: KeyValueStorage | null)`, `load(): GameState | null`, `save(state: GameState): void`
  - `saveManager` singleton

- [ ] **Step 1: Write failing tests**

```ts
import { describe, expect, it } from 'vitest';
import { createInitialState } from '../../src/domain/createInitialState';
import { Store } from '../../src/core/Store';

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
```

```ts
import { describe, expect, it } from 'vitest';
import { SaveManager, type KeyValueStorage } from '../../src/core/SaveManager';
import { createInitialState } from '../../src/domain/createInitialState';

function memoryStorage(): KeyValueStorage {
  const data = new Map<string, string>();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => { data.set(k, v); } };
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
    storage.setItem('ferm:save:v1', '{nope');
    expect(new SaveManager(storage).load()).toBeNull();
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- tests/unit/store.test.ts tests/unit/save.test.ts`
Expected: FAIL — modules not found.

- [ ] **Step 3: Implement EventBus and Store**

`EventBus` stores handlers in a `Map<keyof E, Set<(payload: unknown) => void>>`; `on` returns an unsubscribe function; `Store` owns a bus and exposes `subscribe` that forwards `state:changed`.

- [ ] **Step 4: Implement SaveManager**

`KeyValueStorage` is `{ getItem(key: string): string | null; setItem(key: string, value: string): void }`.
`load()` parses `{ version, savedAt, state }`, returns `state` only when `version === 1` and `state.plots` is an array; otherwise `null` (and never throws).
`save()` writes `{ version: state.version, savedAt: Date.now(), state }` and swallows storage errors.
Default storage: `typeof localStorage === 'undefined' ? null : localStorage`. A `null` storage makes `load()` return `null` and `save()` a no-op.

- [ ] **Step 5: Run tests and typecheck**

Run: `npm test -- tests/unit/store.test.ts tests/unit/save.test.ts && npm run typecheck`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: add store, event bus and save stub"
```

---

### Task 4: Boot/Preloader with pixel placeholder textures

**Files:**
- Modify: `src/scenes/BootScene.ts`, `src/scenes/PreloaderScene.ts`, `src/main.ts`
- Delete: `src/scenes/MainMenuScene.ts`, `src/scenes/GameScene.ts`, `src/scenes/GameOverScene.ts`

**Interfaces:**
- Produces texture keys: `plot_soil`, `plot_locked`, `house`, `coin`, `lock`.
- `main.ts` scene array: `[BootScene, PreloaderScene, FarmScene, UIScene]`.

- [ ] **Step 1: Replace `main.ts` config and scenes**

Use `width: GAME_WIDTH`, `height: GAME_HEIGHT`, `pixelArt: true`, `roundPixels: true`, `backgroundColor: '#29366F'`, `scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }`, no physics. Keep the `__PHASER_GAME__` hook.

- [ ] **Step 2: Implement BootScene**

`create()` sets the camera background to `#29366F` and starts `PreloaderScene`.

- [ ] **Step 3: Implement PreloaderScene**

`create()` generates the five textures with `Graphics` rectangles only (no circles, no anti-aliasing), then starts `FarmScene`:

- `plot_soil` 96 × 96: fill `#8F563B`, 4 px border `#663931`, horizontal furrows.
- `plot_locked` 96 × 96: fill `#566C86`, 4 px border `#333C57`, gold lock.
- `house` 128 × 96: walls `#EF7D57`, roof `#B13E53`, door `#663931`, window `#FFCD75`.
- `coin` 16 × 16: gold `#FFCD75` with `#EF7D57` border.
- `lock` 16 × 16: `#FFCD75` body and shackle.

- [ ] **Step 4: Typecheck**

Run: `npm run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add boot and preloader with pixel placeholder textures"
```

---

### Task 5: FarmScene, PlotView and UIScene

**Files:**
- Create: `src/game/objects/PlotView.ts`, `src/game/scenes/FarmScene.ts`, `src/game/scenes/UIScene.ts`
- Test: `tests/unit/layout.test.ts`

**Interfaces:**
- `PlotView extends Phaser.GameObjects.Container` with public `plot: PlotState`.
- `FarmScene` exposes `plotViews: PlotView[]`.
- `UIScene` renders coins, level, XP and the sell button placeholder.

- [ ] **Step 1: Write the layout test**

```ts
import { describe, expect, it } from 'vitest';
import { LAYOUT } from '../../src/config/theme';

describe('farm layout', () => {
  it('places the last plot row above the bottom panel', () => {
    const lastRowY = LAYOUT.gridY + 2 * (LAYOUT.plotSize + LAYOUT.plotGap);
    expect(lastRowY + LAYOUT.plotSize).toBeLessThan(LAYOUT.height - LAYOUT.bottomHeight);
  });

  it('fits two columns inside the screen', () => {
    expect(LAYOUT.gridX + 2 * LAYOUT.plotSize + LAYOUT.plotGap).toBeLessThanOrEqual(LAYOUT.width);
  });
});
```

- [ ] **Step 2: Run the test**

Run: `npm test -- tests/unit/layout.test.ts`
Expected: PASS with the values above.

- [ ] **Step 3: Implement PlotView**

Container at `(x, y)` with the texture image at origin `(0, 0)`, `setSize(96, 96)`, and a rectangular hit area. Locked plots dim and show the price text `80` / `200` / `500` from `PLOT_COSTS` (add `src/config/balance/plots.ts` with `[0, 0, 0, 80, 200, 500]`). No click behavior in M1.

- [ ] **Step 4: Implement FarmScene**

Draw the grass background (`#38B764`) with a few darker patches, place the house at `(180, 120)`, create six `PlotView`s from `store.get().plots` in a 2 × 3 grid, then `this.scene.launch('UIScene')`. Store `plotViews` as a public field.

- [ ] **Step 5: Implement UIScene**

Top panel `#333C57` 360 × 64, coin icon at `(16, 32)`, coins text at `(36, 24)`, level text right-aligned. Bottom panel at `y = 568`, height 72, sell button `#EF7D57` with text `Продать всё: 0`. Text uses `fontFamily: 'monospace'`, `fontSize: '16px'`, white. Subscribe to `store` and clean up on `shutdown`.

- [ ] **Step 6: Verify build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: render empty farm with six plots and HUD"
```

---

### Task 6: Smoke playtest, docs, full gate

**Files:**
- Modify: `playtest/smoke.mjs`
- Modify: `docs/PROGRESS.md`, `docs/TASKS.md`

- [ ] **Step 1: Replace the template scenario**

```js
export default [
  {
    name: 'farm scene starts',
    action: 'waitFor',
    expression: `game.scene.isActive('FarmScene')`,
    timeout: 10000,
  },
  {
    name: 'canvas is 360x640',
    action: 'expect',
    expect: { expression: `game.canvas.width + 'x' + game.canvas.height`, equals: '360x640' },
  },
  {
    name: 'six plots exist',
    action: 'expect',
    expect: { expression: `scene('FarmScene').plotViews.length`, equals: 6 },
  },
  {
    name: 'three plots are unlocked',
    action: 'expect',
    expect: { expression: `scene('FarmScene').plotViews.filter((p) => p.plot.unlocked).length`, equals: 3 },
  },
  {
    name: 'HUD scene is active',
    action: 'waitFor',
    expression: `game.scene.isActive('UIScene')`,
    timeout: 3000,
  },
  { name: 'farm', action: 'screenshot' },
];
```

- [ ] **Step 2: Run the full gate**

Run: `npm run verify`
Expected: typecheck, unit tests and production playtest PASS.

- [ ] **Step 3: Run the mobile viewport check**

Run: `node tools/playtest.mjs --project . --mode build --scenario playtest --device iphone`
Expected: PASS, screenshot without cropped UI.

- [ ] **Step 4: Update docs**

Mark M1 items done in `docs/TASKS.md`; update status and journal in `docs/PROGRESS.md`; note the actual Phaser version.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "test: add farm smoke playtest and close M1"
```

---

## Self-Review

- Spec coverage: scaffold, 360 × 640 pixel config, six plots, three unlocked, house, HUD, save stub, smoke test — all mapped to tasks.
- Type consistency: `plotViews` is `PlotView[]` in Task 5 and used in Task 6; `PLOT_COSTS` is defined in Task 5 before use; `KeyValueStorage` is exported in Task 3.
- Review Focus: tall-phone check (Task 6), scene registration (Task 6), layout overlap (Task 5), corrupt save (Task 3), negative progress (Task 2).
