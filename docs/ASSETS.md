# FERM — Ассеты, источники и лицензии

Обновляется при добавлении любого ассета. Без источника и лицензии ассет
в проект не попадает.

## 1. Структура

```
public/assets/
  placeholder/    временные SVG/PNG с финальными ключами
  ui/             панели, кнопки, иконки
  world/          фон, дом, грядки
  crops/          культуры по стадиям
  audio/          sfx, музыка
  fonts/          шрифты (если не через CDN)
```

Имена файлов — `snake_case`, ключи в `src/game/assets/manifest.ts` совпадают
с именами.

## 2. Плейсхолдеры MVP

| Ключ | Файл | Автор | Лицензия | Статус |
| --- | --- | --- | --- | --- |
| `bg_farm` | `placeholder/bg_farm.svg` | проект | CC0 | план |
| `house` | `placeholder/house.svg` | проект | CC0 | план |
| `plot_empty` | `placeholder/plot_empty.svg` | проект | CC0 | план |
| `plot_tilled` | `placeholder/plot_tilled.svg` | проект | CC0 | план |
| `plot_locked` | `placeholder/plot_locked.svg` | проект | CC0 | план |
| `crop_radish` | `placeholder/crop_radish.svg` | проект | CC0 | план |
| `crop_carrot` | `placeholder/crop_carrot.svg` | проект | CC0 | план |
| `crop_wheat` | `placeholder/crop_wheat.svg` | проект | CC0 | план |
| `icon_coin` | `placeholder/icon_coin.svg` | проект | CC0 | план |
| `icon_xp` | `placeholder/icon_xp.svg` | проект | CC0 | план |
| `ui_panel` | `placeholder/ui_panel.svg` | проект | CC0 | план |
| `ui_button` | `placeholder/ui_button.svg` | проект | CC0 | план |
| `fx_coin` | `placeholder/fx_coin.svg` | проект | CC0 | план |
| `fx_sparkle` | `placeholder/fx_sparkle.svg` | проект | CC0 | план |

Плейсхолдеры создаются вручную/скриптом в репозитории. Они простые, но
соблюдают палитру и масштаб из `ART_DIRECTION.md`.

## 3. Шрифты

| Шрифт | Лицензия | Источник | Статус |
| --- | --- | --- | --- |
| Nunito | OFL 1.1 | Google Fonts | кандидат |
| Rubik | OFL 1.1 | Google Fonts | кандидат |

Для офлайна и стабильности шрифт лучше положить в `public/assets/fonts`
и подключить локально.

## 4. Инструменты и библиотеки

| Компонент | Лицензия | Примечание |
| --- | --- | --- |
| Phaser 4 | MIT | движок |
| phaser4-gamedev (навыки) | MIT | `skills-lock.json`, автор Yakoub-ai |
| Superpowers | см. репозиторий obra/superpowers | опциональный плагин |
| Vite | MIT | сборка |
| Vitest | MIT | тесты |
| Playwright | Apache-2.0 | тесты |

## 5. Кандидаты на финальный арт

| Источник | Лицензия | Что взять | Проверено |
| --- | --- | --- | --- |
| Kenney (kenney.nl) | CC0 | тайлы, UI, иконки, звуки | нет |
| OpenGameArt | разная | фермерские тайлсеты | нет |
| itch.io (free assets) | разная | атмосферные паки | нет |
| Lucide | ISC | UI-иконки | нет |

Перед использованием: скачать, проверить лицензию, записать сюда автора и ссылку,
положить лицензию рядом с ассетом.

## 6. Аудио

| Звук | Источник | Лицензия | Статус |
| --- | --- | --- | --- |
| `sfx_plant` | Kenney (CC0) | CC0 | план |
| `sfx_harvest` | Kenney (CC0) | CC0 | план |
| `sfx_sell` | Kenney (CC0) | CC0 | план |
| `sfx_levelup` | Kenney (CC0) | CC0 | план |
| `music_farm` | — | — | не входит в 0.1 |

Формат: `.ogg` + `.mp3` для совместимости; короткие SFX можно собрать в audio sprite.

## 7. Правила

- CC0 — приоритет.
- CC-BY / CC-BY-SA — только с указанием автора в этом файле и в кредитах игры.
- Нельзя: ассеты без лицензии, «нашёл в интернете», чужие персонажи и логотипы.
- Не смешивать стили и масштабы без решения в `DECISIONS.md`.
- Плейсхолдеры не удалять, пока финальный арт не проверен в игре.
