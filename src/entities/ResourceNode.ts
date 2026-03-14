import Phaser from 'phaser';
import { TILE_SIZE, GOLD_PER_MINE } from '../config.ts';

export class ResourceNode extends Phaser.GameObjects.Container {
  tileX: number;
  tileY: number;
  goldPerTick: number;

  constructor(scene: Phaser.Scene, tileX: number, tileY: number) {
    const worldX = tileX * TILE_SIZE + TILE_SIZE / 2;
    const worldY = tileY * TILE_SIZE + TILE_SIZE / 2;
    super(scene, worldX, worldY);

    this.tileX = tileX;
    this.tileY = tileY;
    this.goldPerTick = GOLD_PER_MINE;

    // Mine base
    const base = scene.add.rectangle(0, 0, TILE_SIZE - 4, TILE_SIZE - 4, 0xffcc00);
    base.setStrokeStyle(2, 0xaa8800);
    this.add(base);

    // Gold coin symbol
    const coin = scene.add.rectangle(0, -4, 12, 12, 0xffd700);
    coin.setStrokeStyle(1, 0xaa8800);
    this.add(coin);

    const text = scene.add.text(0, -4, 'G', {
      fontSize: '10px',
      color: '#333',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);
    this.add(text);

    scene.add.existing(this);
    this.setDepth(8);
  }

  onTick(): number {
    return this.goldPerTick;
  }
}
