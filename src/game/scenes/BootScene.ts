import Phaser from 'phaser';
import { GAME_BACKGROUND } from '../../config/game';

/** Tiny boot scene: configure the camera and hand off to the preloader. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create(): void {
    this.cameras.main.setBackgroundColor(GAME_BACKGROUND);
    this.scene.start('PreloaderScene');
  }
}
