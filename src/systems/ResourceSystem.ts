import { GOLD_TICK_MS } from '../config.ts';
import type { Player } from '../player/Player.ts';

export class ResourceSystem {
  private accumulator: number = 0;

  update(delta: number, player: Player, emitGoldChanged: (amount: number) => void): void {
    this.accumulator += delta;

    if (this.accumulator >= GOLD_TICK_MS) {
      this.accumulator -= GOLD_TICK_MS;

      let total = 0;
      for (const mine of player.mines) {
        total += mine.onTick();
      }

      if (total > 0) {
        player.addGold(total);
        emitGoldChanged(player.gold);
      }
    }
  }
}
