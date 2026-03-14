import { MAP_WIDTH, MAP_HEIGHT } from '../config.ts';

interface Tile { x: number; y: number }

const SQRT2 = Math.SQRT2;

// Min-heap için basit priority queue
class MinHeap {
  private data: Array<{ cost: number; x: number; y: number }> = [];

  push(item: { cost: number; x: number; y: number }): void {
    this.data.push(item);
    this.bubbleUp(this.data.length - 1);
  }

  pop(): { cost: number; x: number; y: number } | undefined {
    const top = this.data[0];
    const last = this.data.pop()!;
    if (this.data.length > 0) {
      this.data[0] = last;
      this.sinkDown(0);
    }
    return top;
  }

  get size(): number { return this.data.length; }

  private bubbleUp(i: number): void {
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.data[parent].cost <= this.data[i].cost) break;
      [this.data[parent], this.data[i]] = [this.data[i], this.data[parent]];
      i = parent;
    }
  }

  private sinkDown(i: number): void {
    const n = this.data.length;
    while (true) {
      let smallest = i;
      const l = 2 * i + 1, r = 2 * i + 2;
      if (l < n && this.data[l].cost < this.data[smallest].cost) smallest = l;
      if (r < n && this.data[r].cost < this.data[smallest].cost) smallest = r;
      if (smallest === i) break;
      [this.data[smallest], this.data[i]] = [this.data[i], this.data[smallest]];
      i = smallest;
    }
  }
}

export class PathfindingSystem {
  private walkabilityGrid: boolean[][];

  constructor(walkabilityGrid: boolean[][]) {
    this.walkabilityGrid = walkabilityGrid;
  }

  findPath(fromX: number, fromY: number, toX: number, toY: number): Tile[] | null {
    if (!this.isWalkable(toX, toY)) return null;
    if (fromX === toX && fromY === toY) return [{ x: fromX, y: fromY }];

    // A* ile 8 yönlü hareket
    const gCost = new Map<string, number>();
    const cameFrom = new Map<string, string>();
    const open = new MinHeap();

    const startKey = `${fromX},${fromY}`;
    gCost.set(startKey, 0);
    open.push({ cost: this.heuristic(fromX, fromY, toX, toY), x: fromX, y: fromY });

    const dirs = [
      { dx: 1, dy: 0, cost: 1 }, { dx: -1, dy: 0, cost: 1 },
      { dx: 0, dy: 1, cost: 1 }, { dx: 0, dy: -1, cost: 1 },
      { dx: 1, dy: 1, cost: SQRT2 }, { dx: -1, dy: 1, cost: SQRT2 },
      { dx: 1, dy: -1, cost: SQRT2 }, { dx: -1, dy: -1, cost: SQRT2 },
    ];

    while (open.size > 0) {
      const current = open.pop()!;
      const { x, y } = current;

      if (x === toX && y === toY) {
        return this.smooth(this.reconstructPath(cameFrom, fromX, fromY, toX, toY));
      }

      const curKey = `${x},${y}`;
      const curG = gCost.get(curKey) ?? Infinity;

      for (const { dx, dy, cost } of dirs) {
        const nx = x + dx;
        const ny = y + dy;
        if (!this.isWalkable(nx, ny)) continue;

        // Diagonal hareket: her iki komşu tile da geçilebilir olmalı (köşeden geçişi engelle)
        if (dx !== 0 && dy !== 0) {
          if (!this.isWalkable(x + dx, y) || !this.isWalkable(x, y + dy)) continue;
        }

        const neighborKey = `${nx},${ny}`;
        const newG = curG + cost;

        if (newG < (gCost.get(neighborKey) ?? Infinity)) {
          gCost.set(neighborKey, newG);
          cameFrom.set(neighborKey, curKey);
          open.push({ cost: newG + this.heuristic(nx, ny, toX, toY), x: nx, y: ny });
        }
      }
    }

    return null;
  }

  // Octile distance — A* heuristic for 8-directional grid
  private heuristic(ax: number, ay: number, bx: number, by: number): number {
    const dx = Math.abs(ax - bx);
    const dy = Math.abs(ay - by);
    return (dx + dy) + (SQRT2 - 2) * Math.min(dx, dy);
  }

  private reconstructPath(
    cameFrom: Map<string, string>,
    fromX: number, fromY: number,
    toX: number, toY: number,
  ): Tile[] {
    const path: Tile[] = [];
    let key = `${toX},${toY}`;
    const startKey = `${fromX},${fromY}`;

    while (key !== startKey) {
      const [x, y] = key.split(',').map(Number);
      path.unshift({ x, y });
      key = cameFrom.get(key)!;
    }
    path.unshift({ x: fromX, y: fromY });
    return path;
  }

  // Path smoothing: görüş hattı varsa ara noktaları atla
  private smooth(path: Tile[]): Tile[] {
    if (path.length <= 2) return path;

    const result: Tile[] = [path[0]];
    let i = 0;

    while (i < path.length - 1) {
      let j = path.length - 1;
      // En uzak görülebilen noktayı bul
      while (j > i + 1 && !this.hasLOS(path[i], path[j])) {
        j--;
      }
      result.push(path[j]);
      i = j;
    }

    return result;
  }

  // Bresenham line-of-sight: iki tile arasındaki tüm tile'lar geçilebilir mi?
  private hasLOS(a: Tile, b: Tile): boolean {
    let x0 = a.x, y0 = a.y;
    const x1 = b.x, y1 = b.y;
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;

    while (true) {
      if (!this.isWalkable(x0, y0)) return false;
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
    return true;
  }

  private isWalkable(x: number, y: number): boolean {
    if (x < 0 || y < 0 || x >= MAP_WIDTH || y >= MAP_HEIGHT) return false;
    return this.walkabilityGrid[y][x];
  }
}
