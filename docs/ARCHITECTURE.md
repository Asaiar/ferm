# FERM — Техническая архитектура (MVP 0.1)

Статус: черновик на согласовании
Дата: 2026-12-07

## 1. Принципы

1. **Домен отдельно от Phaser.** Вся игровая логика — чистый TypeScript без
   импортов Phaser. Её можно тестировать в Vitest без браузера.
2. **Scene — это представление.** Сцена читает состояние, рисует и принимает ввод.
   Она не хранит баланс и не решает правила.
3. **Один источник истины.** `GameState` — сериализуемый объект. Все изменения —
   через команды домена.
4. **Конфиг вместо магических чисел.** Баланс — в `src/config/balance`.
5. **Время абсолютное.** Рост считается от `Date.now()`, а не от кадров.
6. **Сохранение версионируется** и переживает обновления игры.

## 2. Стек

| Слой | Технология |
| --- | --- |
| Игровой движок | Phaser 4.2.x |
| Язык | TypeScript, `strict: true` |
| Сборка | Vite |
| Тесты | Vitest (домен), Playwright (сценарии) |
| Хранение | localStorage через адаптер |
| Деплой | статический хостинг (Vercel / GitHub Pages), позже |

Версии фиксируются в `package.json` на этапе M1. Перед использованием API
сверяться с `node_modules/phaser/types/phaser.d.ts` и Context7.

## 3. Структура проекта

```
src/
  main.ts                     создание Phaser.Game
  config/
    game.ts                   GameConfig, размеры, scale
    theme.ts                  цвета, шрифты, отступы
    balance/
      crops.ts                культуры
      plots.ts                цены грядок
      progression.ts          уровни и опыт
      economy.ts              стартовые значения, страховка
  core/
    EventBus.ts               типизированная шина событий
    Store.ts                  состояние + подписки
    SaveManager.ts            сериализация, версии, миграции
    storage/
      StorageAdapter.ts       интерфейс хранилища
      LocalStorageAdapter.ts  реализация для браузера
    PlatformAdapter.ts        обёртка платформы (Telegram позже)
    time.ts                   now(), форматирование длительности
  domain/
    types.ts                  GameState, Plot, CropId, Result
    createInitialState.ts     новое состояние
    farm.ts                   plant / harvest / readyAt / progress
    economy.ts                sellAll / unlockPlot / canAfford
    progression.ts            addXp / levelForXp / unlocks
    offline.ts                applyOfflineProgress
    commands.ts               единая точка мутаций
  game/
    scenes/
      BootScene.ts
      PreloadScene.ts
      FarmScene.ts
      UIScene.ts
    objects/
      PlotView.ts
      CropView.ts
      DayNightOverlay.ts
      CoinBurst.ts
    ui/
      Hud.ts
      SeedPicker.ts
      OfflineSummary.ts
      Button.ts
      ProgressBar.ts
    assets/
      manifest.ts             ключи и пути ассетов
  styles/
    main.css                  html/body, safe-area, orientation
public/
  assets/
    placeholder/              временный арт
tests/
  unit/                       Vitest
  playtest/                   сценарии Playwright
```

Правило зависимостей:

```
config ← domain ← core ← game
```

`domain` не импортирует `game`, `core` не импортирует `game`,
`game` может импортировать всё.

## 4. Модель состояния

```ts
type CropId = 'radish' | 'carrot' | 'wheat';

type PlotState = {
  id: number;              // 0..5
  unlocked: boolean;
  cropId: CropId | null;   // null — пусто
  plantedAt: number | null; // Unix ms
};

type GameState = {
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
```

Состояние не содержит Phaser-объектов, функций, `Map`, `Set`, `Date`.
Только JSON-совместимые значения.

## 5. Команды и события

Команды — чистые функции `(state, input, now) => Result<GameState>`:

| Команда | Проверки | Результат |
| --- | --- | --- |
| `plant(state, plotId, cropId)` | грядка открыта и пуста, культура открыта, хватает монет (или доступна бесплатная посадка) | списание, `plantedAt` |
| `harvest(state, plotId)` | грядка созрела | +урожай в инвентарь, +опыт, очистка грядки |
| `sellAll(state)` | инвентарь не пуст | +монеты, очистка инвентаря |
| `unlockPlot(state, plotId)` | грядка закрыта, хватает монет | списание, `unlocked` |

Бесплатная посадка — не отдельная команда: `plant` проверяет условие страховки
(см. `ECONOMY.md` §9) и, если оно выполнено, ставит цену 0.

`Result<T> = { ok: true; state: T } | { ok: false; error: GameError }`.
Сцена показывает ошибку, но не меняет состояние напрямую.

События шины:

```
state:changed
plot:planted      { plotId, cropId }
plot:harvested    { plotId, cropId, amount }
coins:changed     { delta, total }
level:up          { level }
save:written
offline:summary   { awayMs, ripePlots }
```

## 6. Поток данных

```
Pointer / таймер
      ↓
FarmScene / UIScene
      ↓ dispatch
commands.ts  →  domain/*
      ↓
Store.setState(newState)  →  EventBus 'state:changed'
      ↓
PlotView / Hud / SeedPicker обновляются
      ↓ (после транзакции)
SaveManager.save()
```

Сцена не вызывает `SaveManager` напрямую — это делает подписчик на
`state:changed` с дебаунсом.

## 7. Сцены

```
BootScene
  ├─ настройка Scale, ориентации, safe-area
  ├─ загрузка сохранения и миграции
  └─ расчёт офлайн-прогресса
        ↓
PreloadScene
  ├─ загрузка ассетов и шрифтов
  └─ прогресс-бар
        ↓
FarmScene  ──launch──►  UIScene
  │                         ├─ HUD (монеты, уровень, опыт)
  │                         ├─ нижняя панель (продажа, магазин)
  │                         └─ модалы (выбор семян, сводка офлайна)
  └─ мир: фон, дом, грядки, день/ночь
```

- `FarmScene` и `UIScene` работают параллельно.
- Модалы — часть `UIScene`, чтобы не останавливать таймеры роста.
- `FarmScene` останавливается только по `shutdown` (уход со страницы).

## 8. Отрисовка фермы

- Базовое разрешение: 360 × 640, `Scale.FIT`, `autoCenter.BOTH`,
  `pixelArt: true`, `roundPixels: true`.
- Спрайты рисуются в 1x и не масштабируются в файлах.
- Сетка грядок: 2 колонки × 3 ряда.
- Каждая грядка — `Container`: фон, культура, прогресс-бар, зона нажатия.
- Позиции и размеры — из `config/theme.ts`, не «на глаз» в сцене.
- Прогресс роста обновляется одним таймером 250 мс, а не в `update()` каждой
  грядки.
- Созревшая грядка: твин масштаба и подсветка.
- День/ночь: полноэкранный прямоугольник с alpha по фазе цикла.
- Частицы/монеты — с ограничением количества.

## 9. Ввод

- Основной ввод — `pointerdown` по грядке и кнопкам.
- Нажатия на UI не должны «проваливаться» на ферму.
- Отключить контекстное меню, выделение текста, double-tap zoom.
- Минимальная зона нажатия 88 × 88 дизайн-px.
- На desktop работает мышь; клавиатура в MVP не обязательна.

## 10. Сохранение

Ключ: `ferm:save:v1`.
Формат: JSON с `version`.

```ts
type SaveEnvelope = {
  version: number;
  savedAt: number;
  state: GameState;
};
```

Правила:

- Автосохранение: после каждой успешной команды (дебаунс 500 мс),
  каждые 15 секунд при изменениях, на `pagehide` и `visibilitychange`.
- Загрузка: проверить версию → миграции → валидация → при ошибке новый старт.
- Невалидное сохранение не удаляется сразу: копия кладётся в
  `ferm:save:v1:broken` для диагностики.
- Миграции — массив функций `vN -> vN+1`.
- В сохранении нет UI-состояния (открытые модалы, выбранная культура).

## 11. Офлайн-прогресс

```ts
function applyOfflineProgress(state: GameState, now: number): GameState {
  const elapsed = Math.max(0, now - state.lastSavedAt);
  // рост не требует симуляции: он вычисляется из plantedAt
  // здесь обновляем lastSavedAt и собираем статистику для сводки
}
```

- Созревание определяется формулой
  `now >= plantedAt + growMs(crop)`.
- Отрицательный `elapsed` (часы назад) = 0.
- Сводка: сколько времени прошло, сколько грядок созрело.
- Пассивного дохода нет, поэтому cap не нужен.

## 12. Платформенный адаптер

```ts
interface PlatformAdapter {
  storage: StorageAdapter;
  haptics?: (type: 'light' | 'medium') => void;
  getStartParam?: () => string | null;
}
```

Сейчас: `LocalStorageAdapter` + `navigator.vibrate` (если есть).
Позже: `TelegramAdapter` с CloudStorage и HapticFeedback.
Домен и сцены не знают, какая платформа используется.

## 13. Производительность

- Цель: 60 FPS, минимум 55 FPS в плейтесте.
- Один таймер обновления прогресса на всю ферму.
- Никаких `new` в `update()`.
- Статичные объекты — `setScrollFactor(0)` или отдельные контейнеры.
- Частицы: не более 64 одновременно.
- Ассеты: атлас для культур и UI, WebP/PNG, размер по бюджету.
- Не держать в памяти неиспользуемые сцены после `shutdown`.

## 14. Тестирование

**Юнит (Vitest):**

- экономика: прибыль > 0, кривая уровней, цены;
- рост: `readyAt`, прогресс, границы;
- офлайн: обычный, отрицательный, большой elapsed;
- сохранение: сериализация, миграция, повреждённые данные;
- страховка от тупика.

**Плейтест (Playwright / `phaser-playtest`):**

- загрузка без ошибок и пустого канваса;
- посадка → ожидание (искусственное ускорение через состояние) → сбор;
- продажа;
- перезагрузка и восстановление;
- мобильные viewport.

**Ручная проверка:** iOS Safari и Android Chrome на реальном телефоне.
Владелец открывает публичную ссылку и подтверждает safe-area и отсутствие
ошибок; Playwright проверяет эмуляцию до этого.

## 15. Сборка и запуск

```
npm run dev        Vite dev server
npm run build      production build
npm run preview    предпросмотр сборки
npm run typecheck  tsc --noEmit
npm run test       Vitest
npm run playtest   Playwright-сценарий
```

Публикация 0.1: GitHub-репозиторий + Vercel (статический `dist`).
Деплой выполняется только по команде владельца и только после зелёных проверок.
Для 0.1 публичная ссылка согласована.

CI (позже): typecheck + test + build + playtest на pull request.

## 16. Что осознанно не делаем в MVP

- Сервер, аккаунты, облачные сохранения.
- Мультиплеер, аналитика, A/B-тесты.
- ECS и сложные паттерны: для 6 грядок достаточно Store + команды.
- Полноценный магазин: покупка происходит при посадке.
