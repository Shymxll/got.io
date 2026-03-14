import Phaser from 'phaser';
import { WORLD_WIDTH, WORLD_HEIGHT, TILE_SIZE, SOLDIER_COST, SOLDIER_SPEED } from '../config.ts';
import { TileMap } from '../map/TileMap.ts';
import { Player } from '../player/Player.ts';
import { Unit } from '../entities/Unit.ts';
import { Building } from '../entities/Building.ts';
import { ResourceNode } from '../entities/ResourceNode.ts';
import { PathfindingSystem } from '../systems/PathfindingSystem.ts';
import { ResourceSystem } from '../systems/ResourceSystem.ts';
import { SelectionSystem } from '../systems/SelectionSystem.ts';
import type { Kingdom } from '../kingdoms.ts';

const FOLLOW_INTERVAL = 600;
const FOLLOW_RADIUS = 2;

export class GameScene extends Phaser.Scene {
  private kingdom!: Kingdom;
  private tileMap!: TileMap;
  private player!: Player;
  private commander!: Unit;
  private pathfinding!: PathfindingSystem;
  private resourceSystem!: ResourceSystem;
  private selectionSystem!: SelectionSystem;
  private wasd!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };
  private followTimer = 0;
  // Collision yarıçapı (piksel) — tile kenarına çarpmamak için
  private readonly COLL_R = TILE_SIZE * 0.35;

  constructor() {
    super({ key: 'Game' });
  }

  init(data: { kingdom: Kingdom }): void {
    this.kingdom = data.kingdom;
  }

  create(): void {
    this.tileMap = new TileMap();
    this.tileMap.create(this);

    this.player = new Player('player');

    const castleTX = 20;
    const castleTY = 15;
    const castle = new Building(this, castleTX, castleTY, 'player', this.kingdom);
    this.player.addBuilding(castle);
    this.tileMap.setTileBlocked(castleTX, castleTY);

    for (const pos of [{ x: 8, y: 7 }, { x: 32, y: 8 }, { x: 10, y: 22 }, { x: 30, y: 24 }]) {
      if (this.tileMap.isWalkable(pos.x, pos.y)) {
        const mine = new ResourceNode(this, pos.x, pos.y);
        this.player.addMine(mine);
        this.tileMap.setTileBlocked(pos.x, pos.y);
      }
    }

    this.commander = new Unit(this, castleTX + 2, castleTY, 'player', 'commander', this.kingdom);
    this.player.addUnit(this.commander);

    this.pathfinding = new PathfindingSystem(this.tileMap.walkabilityGrid);
    this.resourceSystem = new ResourceSystem();
    this.selectionSystem = new SelectionSystem(this);
    this.selectionSystem.setCommander(this.commander);

    // Kamera komutanı takip eder
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.startFollow(this.commander, true, 0.1, 0.1);

    this.input.keyboard!.enableGlobalCapture();
    this.wasd = {
      up: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };

    this.game.events.on('recruit-soldier', () => this.recruitSoldier());
    this.game.events.emit('gold-changed', this.player.gold);
    this.game.events.emit('unit-count-changed', 0);
  }

  update(_time: number, delta: number): void {
    this.moveCommander(delta);
    this.resourceSystem.update(delta, this.player, (amount) => {
      this.game.events.emit('gold-changed', amount);
    });
    this.selectionSystem.update();

    this.followTimer += delta;
    if (this.followTimer >= FOLLOW_INTERVAL) {
      this.followTimer = 0;
      this.updateSoldierFollow();
    }
  }

  private moveCommander(delta: number): void {
    const speed = SOLDIER_SPEED * 1.4; // komutan askerlerden biraz hızlı
    const dt = delta / 1000;
    let vx = 0, vy = 0;

    if (this.wasd.left.isDown) vx -= 1;
    if (this.wasd.right.isDown) vx += 1;
    if (this.wasd.up.isDown) vy -= 1;
    if (this.wasd.down.isDown) vy += 1;

    if (vx === 0 && vy === 0) return;

    // Diyagonal normalizasyon
    if (vx !== 0 && vy !== 0) {
      vx *= 0.7071;
      vy *= 0.7071;
    }

    const dx = vx * speed * dt;
    const dy = vy * speed * dt;

    const newX = this.commander.x + dx;
    const newY = this.commander.y + dy;

    // Eksen bazlı collision (köşelere takılmamak için X ve Y ayrı kontrol)
    const canX = this.canMoveTo(newX, this.commander.y);
    const canY = this.canMoveTo(this.commander.x, newY);

    if (canX) this.commander.x = newX;
    if (canY) this.commander.y = newY;

    // tileX/tileY güncelle (asker takibi için)
    this.commander.tileX = Math.floor(this.commander.x / TILE_SIZE);
    this.commander.tileY = Math.floor(this.commander.y / TILE_SIZE);
  }

  // Verilen dünya koordinatında collision var mı? (sprite köşelerini kontrol et)
  private canMoveTo(wx: number, wy: number): boolean {
    const r = this.COLL_R;
    const checks = [
      { x: wx - r, y: wy - r },
      { x: wx + r, y: wy - r },
      { x: wx - r, y: wy + r },
      { x: wx + r, y: wy + r },
    ];
    for (const p of checks) {
      const tile = this.tileMap.worldToTile(p.x, p.y);
      if (!this.tileMap.isWalkable(tile.x, tile.y)) return false;
    }
    return true;
  }

  private updateSoldierFollow(): void {
    const cx = this.commander.tileX;
    const cy = this.commander.tileY;

    const claimed = new Set<string>();
    claimed.add(`${cx},${cy}`);

    const soldiers = this.player.units.filter(u => u.unitType === 'soldier');

    for (const soldier of soldiers) {
      const dist = Math.abs(soldier.tileX - cx) + Math.abs(soldier.tileY - cy);

      if (dist <= FOLLOW_RADIUS && !soldier.isMoving) {
        claimed.add(`${soldier.tileX},${soldier.tileY}`);
        continue;
      }
      if (soldier.isMoving) {
        if (soldier.targetTile) claimed.add(`${soldier.targetTile.x},${soldier.targetTile.y}`);
        continue;
      }

      const slot = this.findFollowSlot(cx, cy, claimed);
      if (!slot) continue;

      const path = this.pathfinding.findPath(soldier.tileX, soldier.tileY, slot.x, slot.y);
      if (path) {
        soldier.walkPath(path, false);
        claimed.add(`${slot.x},${slot.y}`);
      }
    }
  }

  private findFollowSlot(cx: number, cy: number, claimed: Set<string>): { x: number; y: number } | null {
    for (let r = 1; r <= FOLLOW_RADIUS + 1; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.abs(dx) + Math.abs(dy) !== r) continue;
          const tx = cx + dx;
          const ty = cy + dy;
          const key = `${tx},${ty}`;
          if (!claimed.has(key) && this.tileMap.isWalkable(tx, ty)) {
            return { x: tx, y: ty };
          }
        }
      }
    }
    return null;
  }

  private recruitSoldier(): void {
    if (!this.player.spendGold(SOLDIER_COST)) return;

    const castle = this.player.buildings[0];
    if (!castle) return;

    const adjacent = castle.getAdjacentTiles();
    const freeTile = adjacent.find(t =>
      this.tileMap.isWalkable(t.tileX, t.tileY) &&
      !this.player.units.some(u => u.tileX === t.tileX && u.tileY === t.tileY)
    );

    if (!freeTile) {
      this.player.addGold(SOLDIER_COST);
      return;
    }

    const soldier = new Unit(this, freeTile.tileX, freeTile.tileY, 'player', 'soldier', this.kingdom);
    this.player.addUnit(soldier);
    this.game.events.emit('gold-changed', this.player.gold);
    this.game.events.emit('unit-count-changed', this.player.units.filter(u => u.unitType === 'soldier').length);

    soldier.setAlpha(0);
    this.tweens.add({ targets: soldier, alpha: 1, duration: 300 });
  }
}
