import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, TILE_SIZE, SOLDIER_COST } from '../config.ts';
import { TileMap } from '../map/TileMap.ts';
import { Player } from '../player/Player.ts';
import { Unit } from '../entities/Unit.ts';
import { Building } from '../entities/Building.ts';
import { ResourceNode } from '../entities/ResourceNode.ts';
import { PathfindingSystem } from '../systems/PathfindingSystem.ts';
import { ResourceSystem } from '../systems/ResourceSystem.ts';
import { SelectionSystem } from '../systems/SelectionSystem.ts';

const FOLLOW_INTERVAL = 600; // ms — askerler bu sıklıkta komutanı kontrol eder
const FOLLOW_RADIUS = 2;     // tile — bu mesafeden uzaksa takibe geç

export class GameScene extends Phaser.Scene {
  private tileMap!: TileMap;
  private player!: Player;
  private commander!: Unit;
  private pathfinding!: PathfindingSystem;
  private resourceSystem!: ResourceSystem;
  private selectionSystem!: SelectionSystem;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };
  private readonly CAM_SPEED = 320;
  private followTimer = 0;

  constructor() {
    super({ key: 'Game' });
  }

  create(): void {
    // 1. Harita
    this.tileMap = new TileMap();
    this.tileMap.create(this);

    // 2. Oyuncu
    this.player = new Player('player');

    // 3. Kale
    const castleTX = 20;
    const castleTY = 15;
    const castle = new Building(this, castleTX, castleTY, 'player');
    this.player.addBuilding(castle);
    this.tileMap.setTileBlocked(castleTX, castleTY);

    // 4. Altın madenleri
    for (const pos of [{ x: 8, y: 7 }, { x: 32, y: 8 }, { x: 10, y: 22 }, { x: 30, y: 24 }]) {
      if (this.tileMap.isWalkable(pos.x, pos.y)) {
        const mine = new ResourceNode(this, pos.x, pos.y);
        this.player.addMine(mine);
        this.tileMap.setTileBlocked(pos.x, pos.y);
      }
    }

    // 5. Komutan — kalenin sağına yerleştir
    this.commander = new Unit(this, castleTX + 2, castleTY, 'player', 'commander');
    this.player.addUnit(this.commander);

    // 6. Sistemler
    this.pathfinding = new PathfindingSystem(this.tileMap.walkabilityGrid);
    this.resourceSystem = new ResourceSystem();
    this.selectionSystem = new SelectionSystem(this, this.tileMap, this.pathfinding);
    this.selectionSystem.setCommander(this.commander);

    // 7. Kamera
    this.cameras.main.setBounds(0, 0, GAME_WIDTH, GAME_HEIGHT);
    this.cameras.main.scrollX = castleTX * TILE_SIZE - this.scale.width / 2;
    this.cameras.main.scrollY = castleTY * TILE_SIZE - this.scale.height / 2;

    // 8. Klavye
    this.input.keyboard!.enableGlobalCapture();
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = {
      up: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };

    // 9. Olaylar
    this.game.events.on('recruit-soldier', () => this.recruitSoldier());

    // 10. HUD başlangıç
    this.game.events.emit('gold-changed', this.player.gold);
    this.game.events.emit('unit-count-changed', 0);
  }

  update(_time: number, delta: number): void {
    // Kamera
    const cam = this.cameras.main;
    const speed = this.CAM_SPEED * (delta / 1000);
    if (this.cursors.left.isDown || this.wasd.left.isDown) cam.scrollX -= speed;
    if (this.cursors.right.isDown || this.wasd.right.isDown) cam.scrollX += speed;
    if (this.cursors.up.isDown || this.wasd.up.isDown) cam.scrollY -= speed;
    if (this.cursors.down.isDown || this.wasd.down.isDown) cam.scrollY += speed;

    // Sistemler
    this.resourceSystem.update(delta, this.player, (amount) => {
      this.game.events.emit('gold-changed', amount);
    });
    this.selectionSystem.update();

    // Asker takip kontrolü
    this.followTimer += delta;
    if (this.followTimer >= FOLLOW_INTERVAL) {
      this.followTimer = 0;
      this.updateSoldierFollow();
    }
  }

  // Askerler komutanın etrafında bir boş tile'a yönlenir
  private updateSoldierFollow(): void {
    const cx = this.commander.tileX;
    const cy = this.commander.tileY;

    // Bu tick'te hedeflenen tile'ları kaydet (çakışmayı önle)
    const claimed = new Set<string>();
    claimed.add(`${cx},${cy}`); // komutanın tile'ı daima reserved

    const soldiers = this.player.units.filter(u => u.unitType === 'soldier');

    for (const soldier of soldiers) {
      const dist = Math.abs(soldier.tileX - cx) + Math.abs(soldier.tileY - cy);

      if (dist <= FOLLOW_RADIUS && !soldier.isMoving) {
        // Zaten yakında, tile'ını reserved'a ekle
        claimed.add(`${soldier.tileX},${soldier.tileY}`);
        continue;
      }

      if (soldier.isMoving) {
        // Zaten hareket ediyor, hedef tile'ını reserved'a ekle
        if (soldier.targetTile) {
          claimed.add(`${soldier.targetTile.x},${soldier.targetTile.y}`);
        }
        continue;
      }

      // Komutan etrafında boş slot bul
      const slot = this.findFollowSlot(cx, cy, claimed);
      if (!slot) continue;

      const path = this.pathfinding.findPath(soldier.tileX, soldier.tileY, slot.x, slot.y);
      if (path) {
        soldier.walkPath(path, false);
        claimed.add(`${slot.x},${slot.y}`);
      }
    }
  }

  // Komutan çevresinde (radius içinde) boş ve walk edilebilir tile bulur
  private findFollowSlot(
    cx: number, cy: number,
    claimed: Set<string>,
  ): { x: number; y: number } | null {
    for (let r = 1; r <= FOLLOW_RADIUS + 1; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.abs(dx) + Math.abs(dy) !== r) continue; // sadece bu r'nin kabuk tile'ları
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

    const soldier = new Unit(this, freeTile.tileX, freeTile.tileY, 'player', 'soldier');
    this.player.addUnit(soldier);
    this.game.events.emit('gold-changed', this.player.gold);
    this.game.events.emit('unit-count-changed', this.player.units.filter(u => u.unitType === 'soldier').length);

    soldier.setAlpha(0);
    this.tweens.add({ targets: soldier, alpha: 1, duration: 300 });
  }
}
