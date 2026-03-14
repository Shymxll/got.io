import Phaser from 'phaser';
import { TILE_SIZE, SOLDIER_SPEED } from '../config.ts';
import type { Kingdom } from '../kingdoms.ts';

export type UnitType = 'commander' | 'soldier';

export class Unit extends Phaser.GameObjects.Container {
  tileX: number;
  tileY: number;
  ownerId: string;
  unitType: UnitType;
  isMoving: boolean = false;
  targetTile: { x: number; y: number } | null = null; // for follow slot claiming
  private path: Array<{ x: number; y: number }> = [];
  private body_sprite: Phaser.GameObjects.Rectangle;
  private direction: 'n' | 's' | 'e' | 'w' = 's';

  constructor(scene: Phaser.Scene, tileX: number, tileY: number, ownerId: string, type: UnitType = 'soldier', kingdom?: Kingdom) {
    const worldX = tileX * TILE_SIZE + TILE_SIZE / 2;
    const worldY = tileY * TILE_SIZE + TILE_SIZE / 2;
    super(scene, worldX, worldY);

    this.tileX = tileX;
    this.tileY = tileY;
    this.ownerId = ownerId;
    this.unitType = type;

    if (type === 'commander') {
      // Komutan: altın renkli, biraz büyük
      this.body_sprite = scene.add.rectangle(0, 0, TILE_SIZE - 2, TILE_SIZE - 2, 0xffcc00);
      this.body_sprite.setStrokeStyle(2, 0xaa8800);
      this.add(this.body_sprite);
      // Taç
      const crown = scene.add.triangle(0, -14, -7, 0, 0, -8, 7, 0, 0xffdd55);
      this.add(crown);
      this.setDepth(12);
    } else {
      // Asker: krallık rengi
      this.body_sprite = scene.add.rectangle(0, 0, TILE_SIZE - 8, TILE_SIZE - 8, kingdom?.primary ?? 0x4488ff);
      this.add(this.body_sprite);
      // Yön göstergesi
      const dot = scene.add.rectangle(0, -(TILE_SIZE / 2 - 7), 3, 3, 0xffffff);
      this.add(dot);
      this.setDepth(10);
    }

    scene.add.existing(this);
  }

  // Yeni yol ver — komutan için mevcut hareketi keser, asker için sadece duruyorsa kabul eder
  walkPath(path: Array<{ x: number; y: number }>, force: boolean = false): void {
    if (path.length === 0) return;
    if (this.isMoving && !force) return;

    if (force) {
      this.scene.tweens.killTweensOf(this);
      this.isMoving = false;
    }

    this.path = path.slice(1);
    if (this.path.length === 0) return;

    this.isMoving = true;
    this.targetTile = this.path[this.path.length - 1] ?? null;
    this.walkNext();
  }

  private walkNext(): void {
    if (this.path.length === 0) {
      this.isMoving = false;
      this.targetTile = null;
      return;
    }

    const next = this.path.shift()!;
    const dx = next.x - this.tileX;
    const dy = next.y - this.tileY;

    if (dx > 0) this.direction = 'e';
    else if (dx < 0) this.direction = 'w';
    else if (dy > 0) this.direction = 's';
    else this.direction = 'n';

    this.updateDirectionIndicator();

    const worldX = next.x * TILE_SIZE + TILE_SIZE / 2;
    const worldY = next.y * TILE_SIZE + TILE_SIZE / 2;

    // Gerçek piksel mesafesine göre süre (path smoothing sonrası diyagonal segmentler için)
    const pixelDist = Math.hypot(worldX - this.x, worldY - this.y);
    const duration = (pixelDist / SOLDIER_SPEED) * 1000;

    this.tileX = next.x;
    this.tileY = next.y;

    this.scene.tweens.add({
      targets: this,
      x: worldX,
      y: worldY,
      duration,
      ease: 'Linear',
      onComplete: () => this.walkNext(),
    });
  }

  private updateDirectionIndicator(): void {
    if (this.unitType === 'commander') return;
    const dot = this.getAt(1) as Phaser.GameObjects.Rectangle;
    if (!dot) return;
    const off = TILE_SIZE / 2 - 7;
    switch (this.direction) {
      case 'n': dot.setPosition(0, -off); break;
      case 's': dot.setPosition(0, off); break;
      case 'e': dot.setPosition(off, 0); break;
      case 'w': dot.setPosition(-off, 0); break;
    }
  }

  stopMovement(): void {
    this.scene.tweens.killTweensOf(this);
    this.path = [];
    this.isMoving = false;
    this.targetTile = null;
  }
}
