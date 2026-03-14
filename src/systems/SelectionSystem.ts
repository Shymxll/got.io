import Phaser from 'phaser';
import type { Unit } from '../entities/Unit.ts';
import type { TileMap } from '../map/TileMap.ts';
import type { PathfindingSystem } from './PathfindingSystem.ts';
import { TILE_SIZE } from '../config.ts';

export class SelectionSystem {
  private commander: Unit | null = null;
  private indicator: Phaser.GameObjects.Graphics;
  private moveMarker: Phaser.GameObjects.Graphics;
  private tileMap: TileMap;
  private pathfinding: PathfindingSystem;

  constructor(
    scene: Phaser.Scene,
    tileMap: TileMap,
    pathfinding: PathfindingSystem,
  ) {
    this.tileMap = tileMap;
    this.pathfinding = pathfinding;

    this.indicator = scene.add.graphics();
    this.indicator.setDepth(20);

    this.moveMarker = scene.add.graphics();
    this.moveMarker.setDepth(19);

    scene.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.handleClick(pointer.worldX, pointer.worldY);
    });
  }

  setCommander(unit: Unit): void {
    this.commander = unit;
  }

  private handleClick(worldX: number, worldY: number): void {
    if (!this.commander) return;

    const tile = this.tileMap.worldToTile(worldX, worldY);
    if (!this.tileMap.isWalkable(tile.x, tile.y)) return;

    const path = this.pathfinding.findPath(
      this.commander.tileX,
      this.commander.tileY,
      tile.x,
      tile.y,
    );

    if (path) {
      this.commander.walkPath(path, true); // force=true → yeni tıklama mevcut hareketi keser
      this.showMoveMarker(tile.x, tile.y);
    }
  }

  private showMoveMarker(tileX: number, tileY: number): void {
    const wx = tileX * TILE_SIZE + TILE_SIZE / 2;
    const wy = tileY * TILE_SIZE + TILE_SIZE / 2;
    this.moveMarker.clear();
    this.moveMarker.lineStyle(2, 0xffcc00, 0.8);
    this.moveMarker.strokeCircle(wx, wy, 8);
    // Kısa süre sonra sil
    const scene = this.commander!.scene;
    scene.time.delayedCall(600, () => this.moveMarker.clear());
  }

  update(): void {
    if (!this.commander) return;
    this.indicator.clear();
    // Komutan etrafında altın halka
    this.indicator.lineStyle(2, 0xffcc00, 0.9);
    this.indicator.strokeCircle(this.commander.x, this.commander.y, TILE_SIZE / 2 + 3);
  }
}
