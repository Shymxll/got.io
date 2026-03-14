import { MAP_WIDTH, MAP_HEIGHT } from '../config.ts';

interface Tile { x: number; y: number }

export class PathfindingSystem {
  private walkabilityGrid: boolean[][];

  constructor(walkabilityGrid: boolean[][]) {
    this.walkabilityGrid = walkabilityGrid;
  }

  findPath(fromX: number, fromY: number, toX: number, toY: number): Tile[] | null {
    if (!this.isWalkable(toX, toY)) return null;
    if (fromX === toX && fromY === toY) return [{ x: fromX, y: fromY }];

    const visited = new Set<string>();
    const queue: Array<{ x: number; y: number; path: Tile[] }> = [
      { x: fromX, y: fromY, path: [{ x: fromX, y: fromY }] },
    ];

    visited.add(`${fromX},${fromY}`);

    const directions = [
      { dx: 0, dy: -1 }, { dx: 0, dy: 1 },
      { dx: -1, dy: 0 }, { dx: 1, dy: 0 },
    ];

    while (queue.length > 0) {
      const current = queue.shift()!;

      for (const { dx, dy } of directions) {
        const nx = current.x + dx;
        const ny = current.y + dy;
        const key = `${nx},${ny}`;

        if (visited.has(key)) continue;
        if (!this.isWalkable(nx, ny)) continue;

        const newPath = [...current.path, { x: nx, y: ny }];

        if (nx === toX && ny === toY) {
          return newPath;
        }

        visited.add(key);
        queue.push({ x: nx, y: ny, path: newPath });
      }
    }

    return null; // No path found
  }

  private isWalkable(x: number, y: number): boolean {
    if (x < 0 || y < 0 || x >= MAP_WIDTH || y >= MAP_HEIGHT) return false;
    return this.walkabilityGrid[y][x];
  }
}
