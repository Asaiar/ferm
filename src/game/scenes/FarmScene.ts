import Phaser from 'phaser';
import { LAYOUT, PALETTE } from '../../config/theme';
import { store } from '../../core/Store';
import type { PlotState } from '../../domain/types';
import { PlotView } from '../objects/PlotView';

/** The farm world. M1 renders the static layout only. */
export class FarmScene extends Phaser.Scene {
  plotViews: PlotView[] = [];

  constructor() {
    super('FarmScene');
  }

  create(): void {
    this.drawGround();
    this.add.image(LAYOUT.width / 2, 124, 'house').setOrigin(0.5);

    this.plotViews = store.get().plots.map((plot) => this.createPlot(plot));
    this.scene.launch('UIScene');
  }

  private createPlot(plot: PlotState): PlotView {
    const column = plot.id % 2;
    const row = Math.floor(plot.id / 2);
    const x = LAYOUT.gridX + column * (LAYOUT.plotSize + LAYOUT.plotGap);
    const y = LAYOUT.gridY + row * (LAYOUT.plotSize + LAYOUT.plotGap);
    return new PlotView(this, plot, x, y);
  }

  private drawGround(): void {
    this.add
      .rectangle(0, 0, LAYOUT.width, LAYOUT.height, PALETTE.green)
      .setOrigin(0);

    const patches: ReadonlyArray<readonly [number, number]> = [
      [24, 184],
      [300, 184],
      [8, 544],
      [316, 536],
    ];
    for (const [x, y] of patches) {
      this.add.rectangle(x, y, 24, 12, PALETTE.greenLight).setOrigin(0);
    }

    this.add
      .rectangle(0, 176, LAYOUT.width, 8, PALETTE.greenLight)
      .setOrigin(0);
  }
}
