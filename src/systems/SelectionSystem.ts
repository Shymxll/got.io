import Phaser from 'phaser';
import type { Unit } from '../entities/Unit.ts';
import { TILE_SIZE } from '../config.ts';

// Artık sadece komutan etrafında görsel halka çizer — input yok
export class SelectionSystem {
  private commander: Unit | null = null;
  private indicator: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene) {
    this.indicator = scene.add.graphics();
    this.indicator.setDepth(20);
  }

  setCommander(unit: Unit): void {
    this.commander = unit;
  }

  update(): void {
    if (!this.commander) return;
    this.indicator.clear();
    this.indicator.lineStyle(2, 0xffcc00, 0.9);
    this.indicator.strokeCircle(this.commander.x, this.commander.y, TILE_SIZE / 2 + 3);
  }
}
