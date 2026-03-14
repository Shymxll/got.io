import Phaser from 'phaser';
import { SOLDIER_COST, GAME_WIDTH, GAME_HEIGHT } from '../config.ts';
import type { Kingdom } from '../kingdoms.ts';

export class HUD extends Phaser.Scene {
  private kingdom!: Kingdom;
  private goldText!: Phaser.GameObjects.Text;
  private recruitBtn!: Phaser.GameObjects.Container;
  private recruitBtnBg!: Phaser.GameObjects.Rectangle;
  private unitCountText!: Phaser.GameObjects.Text;
  private selectedText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'HUD' });
  }

  init(data: { kingdom: Kingdom }): void {
    this.kingdom = data.kingdom;
  }

  create(): void {
    // === Top bar background ===
    const topBar = this.add.rectangle(0, 0, GAME_WIDTH, 40, 0x1a1a2e, 0.85)
      .setOrigin(0, 0);
    topBar.setScrollFactor(0);

    // Gold icon + text
    const goldIcon = this.add.rectangle(20, 20, 18, 18, 0xffd700)
      .setStrokeStyle(1, 0xaa8800);
    goldIcon.setScrollFactor(0);

    this.goldText = this.add.text(36, 12, 'Altın: 150', {
      fontSize: '16px',
      color: '#ffd700',
      fontStyle: 'bold',
    });
    this.goldText.setScrollFactor(0);

    this.unitCountText = this.add.text(200, 12, 'Asker: 0', {
      fontSize: '16px',
      color: '#88ccff',
    });
    this.unitCountText.setScrollFactor(0);

    // Kingdom indicator
    const kingdomSwatch = this.add.rectangle(320, 20, 14, 14, this.kingdom.primary)
      .setStrokeStyle(1, this.kingdom.secondary)
      .setScrollFactor(0);
    kingdomSwatch.setScrollFactor(0);
    this.add.text(334, 12, this.kingdom.name, {
      fontSize: '13px',
      color: '#dddddd',
    }).setScrollFactor(0);

    this.selectedText = this.add.text(530, 12, '👑 Tıkla → Komutan oraya gider', {
      fontSize: '13px',
      color: '#ffdd88',
    });
    this.selectedText.setScrollFactor(0);

    // Help text top right
    const helpText = this.add.text(GAME_WIDTH - 10, 12, 'WASD: Komutan hareket | Askerler takip eder', {
      fontSize: '12px',
      color: '#888888',
    }).setOrigin(1, 0);
    helpText.setScrollFactor(0);

    // === Recruit button (bottom left) ===
    this.recruitBtn = this.add.container(10, GAME_HEIGHT - 10);
    this.recruitBtn.setScrollFactor(0);

    this.recruitBtnBg = this.add.rectangle(0, 0, 180, 40, 0x4444aa)
      .setStrokeStyle(2, 0x8888ff)
      .setOrigin(0, 1);

    const btnText = this.add.text(90, -20, `⚔ Asker Al (${SOLDIER_COST}g)`, {
      fontSize: '13px',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);

    this.recruitBtn.add([this.recruitBtnBg, btnText]);
    this.recruitBtnBg.setInteractive({ useHandCursor: true });

    this.recruitBtnBg.on('pointerover', () => {
      this.recruitBtnBg.setFillStyle(0x6666cc);
    });
    this.recruitBtnBg.on('pointerout', () => {
      this.recruitBtnBg.setFillStyle(0x4444aa);
    });
    this.recruitBtnBg.on('pointerdown', () => {
      this.game.events.emit('recruit-soldier');
    });

    // === Event listeners ===
    this.game.events.on('gold-changed', (amount: number) => {
      this.goldText.setText(`Altın: ${amount}`);
      const canAfford = amount >= SOLDIER_COST;
      this.recruitBtnBg.setFillStyle(canAfford ? 0x4444aa : 0x333355);
      this.recruitBtnBg.setAlpha(canAfford ? 1 : 0.5);
      this.recruitBtnBg.setInteractive(canAfford ? { useHandCursor: true } : false);
    });

    this.game.events.on('unit-count-changed', (count: number) => {
      this.unitCountText.setText(`Asker: ${count}`);
    });

    // unit-selected eventi artık kullanılmıyor (komutan otomatik seçili)
  }
}
