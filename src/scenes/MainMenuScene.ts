import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config.ts';

export class MainMenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MainMenu' });
  }

  create(): void {
    // Background
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x1a1a2e);

    // Title
    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 80, 'GAME OF THRONES IO', {
      fontSize: '36px',
      color: '#ffd700',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 30, 'Strateji & Savaş', {
      fontSize: '18px',
      color: '#aaaaaa',
    }).setOrigin(0.5);

    // Start button
    const btn = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 50, 220, 50, 0x8844aa)
      .setStrokeStyle(2, 0xddaaff)
      .setInteractive({ useHandCursor: true });

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 50, '⚔  OYUNU BAŞLAT', {
      fontSize: '18px',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    btn.on('pointerover', () => btn.setFillStyle(0xaa66cc));
    btn.on('pointerout', () => btn.setFillStyle(0x8844aa));
    btn.on('pointerdown', () => {
      this.scene.start('Game');
      this.scene.launch('HUD');
    });

    // Controls hint
    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 130, 'WASD: Kamera | Sol tık: Asker seç/hareket et', {
      fontSize: '13px',
      color: '#666666',
    }).setOrigin(0.5);
  }
}
