import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, GAME_BACKGROUND } from './config/game';
import { store } from './core/Store';
import { BootScene } from './game/scenes/BootScene';
import { FarmScene } from './game/scenes/FarmScene';
import { PreloaderScene } from './game/scenes/PreloaderScene';
import { UIScene } from './game/scenes/UIScene';
import './style.css';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: GAME_BACKGROUND,
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [BootScene, PreloaderScene, FarmScene, UIScene],
};

const game = new Phaser.Game(config);

// Playtest hook: present in dev and in playtest builds only.
if (import.meta.env.DEV || import.meta.env.VITE_PLAYTEST === 'true') {
  (window as unknown as { __PHASER_GAME__: Phaser.Game }).__PHASER_GAME__ = game;
  (window as unknown as { __FERM_STORE__: typeof store }).__FERM_STORE__ = store;
}
