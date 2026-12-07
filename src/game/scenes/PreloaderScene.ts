import Phaser from 'phaser';
import { PALETTE } from '../../config/theme';

/**
 * Loads assets (none yet) and builds pixel placeholder textures with the final
 * texture keys. Replacing a placeholder later means swapping the PNG only.
 */
export class PreloaderScene extends Phaser.Scene {
  constructor() {
    super('PreloaderScene');
  }

  create(): void {
    this.buildPlaceholders();
    this.scene.start('FarmScene');
  }

  private buildPlaceholders(): void {
    this.makePlotSoil();
    this.makePlotLocked();
    this.makeHouse();
    this.makeCoin();
    this.makeLock();
  }

  private generate(
    key: string,
    width: number,
    height: number,
    draw: (g: Phaser.GameObjects.Graphics) => void,
  ): void {
    if (this.textures.exists(key)) return;
    const g = this.add.graphics();
    draw(g);
    g.generateTexture(key, width, height);
    g.destroy();
  }

  private makePlotSoil(): void {
    this.generate('plot_soil', 96, 96, (g) => {
      g.fillStyle(PALETTE.ink, 1).fillRect(0, 0, 96, 96);
      g.fillStyle(PALETTE.soil, 1).fillRect(4, 4, 88, 88);
      g.fillStyle(PALETTE.soilDark, 1);
      for (let y = 20; y < 88; y += 20) g.fillRect(8, y, 80, 4);
    });
  }

  private makePlotLocked(): void {
    this.generate('plot_locked', 96, 96, (g) => {
      g.fillStyle(PALETTE.ink, 1).fillRect(0, 0, 96, 96);
      g.fillStyle(PALETTE.stone, 1).fillRect(4, 4, 88, 88);
      g.fillStyle(PALETTE.stoneLight, 1).fillRect(8, 8, 80, 80);
      g.fillStyle(PALETTE.gold, 1).fillRect(36, 44, 24, 22);
      g.fillStyle(PALETTE.night, 1).fillRect(46, 52, 4, 8);
      g.fillStyle(PALETTE.night, 1).fillRect(44, 38, 2, 8);
      g.fillStyle(PALETTE.night, 1).fillRect(50, 38, 2, 8);
      g.fillStyle(PALETTE.night, 1).fillRect(44, 36, 8, 2);
    });
  }

  private makeHouse(): void {
    this.generate('house', 128, 96, (g) => {
      g.fillStyle(PALETTE.ink, 1).fillRect(0, 0, 128, 96);
      g.fillStyle(PALETTE.red, 1);
      g.fillRect(32, 0, 64, 12);
      g.fillRect(16, 12, 96, 12);
      g.fillRect(0, 24, 128, 20);
      g.fillStyle(PALETTE.terracotta, 1).fillRect(8, 44, 112, 48);
      g.fillStyle(PALETTE.gold, 1);
      g.fillRect(20, 52, 16, 16);
      g.fillRect(92, 52, 16, 16);
      g.fillStyle(PALETTE.soilDark, 1).fillRect(54, 60, 20, 32);
      g.fillStyle(PALETTE.gold, 1).fillRect(70, 76, 2, 2);
    });
  }

  private makeCoin(): void {
    this.generate('coin', 16, 16, (g) => {
      g.fillStyle(PALETTE.ink, 1).fillRect(0, 0, 16, 16);
      g.fillStyle(PALETTE.gold, 1).fillRect(2, 2, 12, 12);
      g.fillStyle(PALETTE.terracotta, 1).fillRect(6, 6, 4, 4);
    });
  }

  private makeLock(): void {
    this.generate('lock', 16, 16, (g) => {
      g.fillStyle(PALETTE.ink, 1).fillRect(0, 0, 16, 16);
      g.fillStyle(PALETTE.gold, 1).fillRect(3, 7, 10, 8);
      g.fillRect(5, 3, 2, 4);
      g.fillRect(9, 3, 2, 4);
      g.fillRect(5, 3, 6, 2);
      g.fillStyle(PALETTE.ink, 1).fillRect(7, 9, 2, 3);
    });
  }
}
