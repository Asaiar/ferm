import Phaser from 'phaser';
import { PLOT_COSTS } from '../../config/balance/plots';
import { LAYOUT, PALETTE, cssColor } from '../../config/theme';
import type { PlotState } from '../../domain/types';

/** Renders one plot. M1 has no tap behavior; planting arrives in M2. */
export class PlotView extends Phaser.GameObjects.Container {
  constructor(
    scene: Phaser.Scene,
    public readonly plot: PlotState,
    x: number,
    y: number,
  ) {
    super(scene, x, y);

    const texture = plot.unlocked ? 'plot_soil' : 'plot_locked';
    this.add(scene.add.image(0, 0, texture).setOrigin(0));

    if (!plot.unlocked) {
      const cost = PLOT_COSTS[plot.id] ?? 0;
      const priceBackground = scene.add
        .rectangle(LAYOUT.plotSize / 2, 78, 44, 20, PALETTE.ink)
        .setOrigin(0.5);
      this.add(priceBackground);
      const label = scene.add
        .text(LAYOUT.plotSize / 2, 78, String(cost), {
          fontFamily: 'monospace',
          fontSize: '12px',
          fontStyle: 'bold',
          color: cssColor(PALETTE.gold),
        })
        .setOrigin(0.5);
      this.add(label);
    }

    this.setSize(LAYOUT.plotSize, LAYOUT.plotSize);
    this.setInteractive(
      new Phaser.Geom.Rectangle(0, 0, LAYOUT.plotSize, LAYOUT.plotSize),
      Phaser.Geom.Rectangle.Contains,
    );

    scene.add.existing(this);
  }
}
