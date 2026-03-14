import Phaser from 'phaser';
import { MAP_WIDTH, MAP_HEIGHT, TILE_SIZE } from '../config.ts';
import { TerrainType, TERRAIN_WALKABLE, TERRAIN_COLOR } from './TerrainTypes.ts';

export class TileMap {
  private grid: TerrainType[][] = [];
  walkabilityGrid: boolean[][] = [];
  private graphics!: Phaser.GameObjects.Graphics;

  create(scene: Phaser.Scene): void {
    this.grid = this.generateMap();
    this.walkabilityGrid = this.grid.map(row =>
      row.map(cell => TERRAIN_WALKABLE[cell])
    );

    this.graphics = scene.add.graphics();
    this.render();
  }

  private generateMap(): TerrainType[][] {
    const grid: TerrainType[][] = [];

    for (let y = 0; y < MAP_HEIGHT; y++) {
      grid[y] = [];
      for (let x = 0; x < MAP_WIDTH; x++) {
        // Border water
        if (x === 0 || y === 0 || x === MAP_WIDTH - 1 || y === MAP_HEIGHT - 1) {
          grid[y][x] = TerrainType.Water;
        } else {
          grid[y][x] = TerrainType.Grass;
        }
      }
    }

    // Place forest clusters
    const forestSeeds = [
      { x: 5, y: 5 }, { x: 15, y: 8 }, { x: 30, y: 5 },
      { x: 8, y: 20 }, { x: 25, y: 22 }, { x: 35, y: 18 },
      { x: 12, y: 14 }, { x: 20, y: 4 }, { x: 33, y: 26 },
    ];

    for (const seed of forestSeeds) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const nx = seed.x + dx;
          const ny = seed.y + dy;
          if (nx > 1 && ny > 1 && nx < MAP_WIDTH - 2 && ny < MAP_HEIGHT - 2) {
            if (Math.abs(dx) + Math.abs(dy) <= 2) {
              grid[ny][nx] = TerrainType.Forest;
            }
          }
        }
      }
    }

    // Horizontal road near center
    for (let x = 2; x < MAP_WIDTH - 2; x++) {
      grid[14][x] = TerrainType.Road;
    }
    // Vertical road
    for (let y = 2; y < MAP_HEIGHT - 2; y++) {
      grid[y][20] = TerrainType.Road;
    }

    return grid;
  }

  private render(): void {
    this.graphics.clear();
    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        const terrain = this.grid[y][x];
        const color = TERRAIN_COLOR[terrain];
        this.graphics.fillStyle(color);
        this.graphics.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);

        // Subtle grid lines
        this.graphics.lineStyle(0.5, 0x000000, 0.15);
        this.graphics.strokeRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }
    }
  }

  isWalkable(tileX: number, tileY: number): boolean {
    if (tileX < 0 || tileY < 0 || tileX >= MAP_WIDTH || tileY >= MAP_HEIGHT) return false;
    return this.walkabilityGrid[tileY][tileX];
  }

  setTileBlocked(tileX: number, tileY: number): void {
    if (tileX >= 0 && tileY >= 0 && tileX < MAP_WIDTH && tileY < MAP_HEIGHT) {
      this.walkabilityGrid[tileY][tileX] = false;
    }
  }

  worldToTile(worldX: number, worldY: number): { x: number; y: number } {
    return {
      x: Math.floor(worldX / TILE_SIZE),
      y: Math.floor(worldY / TILE_SIZE),
    };
  }

  tileToWorld(tileX: number, tileY: number): { x: number; y: number } {
    return {
      x: tileX * TILE_SIZE + TILE_SIZE / 2,
      y: tileY * TILE_SIZE + TILE_SIZE / 2,
    };
  }
}
