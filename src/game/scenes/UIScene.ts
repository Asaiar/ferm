import Phaser from 'phaser';
import { xpToNextLevel } from '../../config/balance/progression';
import { LAYOUT, PALETTE, cssColor } from '../../config/theme';
import { store } from '../../core/Store';
import type { GameState } from '../../domain/types';

/** HUD overlay: coins, level, XP and the sell button placeholder. */
export class UIScene extends Phaser.Scene {
  private coinsText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;
  private xpText!: Phaser.GameObjects.Text;
  private sellText!: Phaser.GameObjects.Text;
  private unsubscribe: (() => void) | null = null;

  constructor() {
    super('UIScene');
  }

  create(): void {
    const ink = cssColor(PALETTE.white);
    const label = {
      fontFamily: 'monospace',
      fontSize: '16px',
      color: ink,
    };
    const small = { ...label, fontSize: '8px' };

    this.add
      .rectangle(0, 0, LAYOUT.width, LAYOUT.hudHeight, PALETTE.night)
      .setOrigin(0);
    this.add.image(20, 32, 'coin').setOrigin(0.5);
    this.coinsText = this.add.text(34, 24, '0', {
      ...label,
      fontStyle: 'bold',
    });
    this.levelText = this.add
      .text(LAYOUT.width - 16, 20, 'Ур. 1', label)
      .setOrigin(1, 0);
    this.xpText = this.add
      .text(LAYOUT.width - 16, 42, 'XP 0/30', small)
      .setOrigin(1, 0);

    this.add
      .rectangle(
        0,
        LAYOUT.height - LAYOUT.bottomHeight,
        LAYOUT.width,
        LAYOUT.bottomHeight,
        PALETTE.night,
      )
      .setOrigin(0);
    this.add
      .rectangle(
        16,
        LAYOUT.height - LAYOUT.bottomHeight + 12,
        LAYOUT.width - 32,
        48,
        PALETTE.terracotta,
      )
      .setOrigin(0);
    this.sellText = this.add
      .text(
        LAYOUT.width / 2,
        LAYOUT.height - LAYOUT.bottomHeight + 36,
        'Продать всё: 0',
        label,
      )
      .setOrigin(0.5);

    this.render(store.get());
    this.unsubscribe = store.subscribe((state) => this.render(state));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubscribe?.();
      this.unsubscribe = null;
    });
  }

  private render(state: GameState): void {
    this.coinsText.setText(String(state.coins));
    this.levelText.setText(`Ур. ${state.level}`);

    const nextXp = xpToNextLevel(state.level);
    this.xpText.setText(
      nextXp === null ? 'XP MAX' : `XP ${state.xp}/${nextXp}`,
    );

    const harvestTotal =
      state.inventory.radish + state.inventory.carrot + state.inventory.wheat;
    this.sellText.setText(`Продать всё: ${harvestTotal}`);
  }
}
