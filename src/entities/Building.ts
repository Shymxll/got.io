import Phaser from 'phaser';
import { TILE_SIZE } from '../config.ts';
import type { Kingdom } from '../kingdoms.ts';

export class Building extends Phaser.GameObjects.Container {
  tileX: number;
  tileY: number;
  ownerId: string;
  type: 'castle';

  constructor(scene: Phaser.Scene, tileX: number, tileY: number, ownerId: string, kingdom: Kingdom) {
    const worldX = tileX * TILE_SIZE + TILE_SIZE / 2;
    const worldY = tileY * TILE_SIZE + TILE_SIZE / 2;
    super(scene, worldX, worldY);

    this.tileX = tileX;
    this.tileY = tileY;
    this.ownerId = ownerId;
    this.type = 'castle';

    // Castle body (slightly larger than a tile)
    const body = scene.add.rectangle(0, 0, TILE_SIZE + 8, TILE_SIZE + 8, kingdom.primary);
    body.setStrokeStyle(2, kingdom.secondary);
    this.add(body);

    // Tower tops
    const positions = [[-10, -10], [10, -10], [-10, 10], [10, 10]];
    for (const [dx, dy] of positions) {
      const tower = scene.add.rectangle(dx, dy, 8, 8, kingdom.secondary);
      this.add(tower);
    }

    // Flag
    const flag = scene.add.rectangle(0, -20, 4, 10, kingdom.flag);
    this.add(flag);

    scene.add.existing(this);
    this.setDepth(9);
  }

  getRecruitPosition(): { tileX: number; tileY: number } {
    // Prefer tile to the right, then below, left, above
    const offsets = [
      { dx: 1, dy: 0 }, { dx: 0, dy: 1 },
      { dx: -1, dy: 0 }, { dx: 0, dy: -1 },
    ];
    // Return first adjacent tile (caller checks walkability)
    return { tileX: this.tileX + offsets[0].dx, tileY: this.tileY + offsets[0].dy };
  }

  getAdjacentTiles(): Array<{ tileX: number; tileY: number }> {
    return [
      { tileX: this.tileX + 1, tileY: this.tileY },
      { tileX: this.tileX - 1, tileY: this.tileY },
      { tileX: this.tileX, tileY: this.tileY + 1 },
      { tileX: this.tileX, tileY: this.tileY - 1 },
      { tileX: this.tileX + 2, tileY: this.tileY },
      { tileX: this.tileX, tileY: this.tileY + 2 },
    ];
  }
}
