import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config.ts';
import { KINGDOMS, type Kingdom } from '../kingdoms.ts';

const CARD_W = 160;
const CARD_H = 220;
const GAP = 20;

export class KingdomSelectScene extends Phaser.Scene {
  private selectedKingdom: Kingdom | null = null;
  private confirmPanel!: Phaser.GameObjects.Container;

  constructor() {
    super({ key: 'KingdomSelect' });
  }

  create(): void {
    // Background
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x1a1a2e);

    // Title
    this.add.text(GAME_WIDTH / 2, 60, 'HANEDANINIZI SEÇİN', {
      fontSize: '30px',
      color: '#ffd700',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 105, 'Yedi Krallıktan birini seçerek sefere çıkın', {
      fontSize: '15px',
      color: '#aaaaaa',
    }).setOrigin(0.5);

    // Row 1: 4 cards, Row 2: 3 cards (centred)
    const row1X = (GAME_WIDTH - 4 * CARD_W - 3 * GAP) / 2 + CARD_W / 2;
    const row2X = (GAME_WIDTH - 3 * CARD_W - 2 * GAP) / 2 + CARD_W / 2;
    const row1Y = 270;
    const row2Y = 530;

    KINGDOMS.forEach((kingdom, i) => {
      const row = i < 4 ? 0 : 1;
      const col = i < 4 ? i : i - 4;
      const baseX = row === 0 ? row1X : row2X;
      const x = baseX + col * (CARD_W + GAP);
      const y = row === 0 ? row1Y : row2Y;
      this.createCard(x, y, kingdom);
    });

    // Confirm panel (hidden initially)
    this.confirmPanel = this.createConfirmPanel();
    this.confirmPanel.setVisible(false);
  }

  private createCard(x: number, y: number, kingdom: Kingdom): void {
    const container = this.add.container(x, y);

    // Card background
    const bg = this.add.rectangle(0, 0, CARD_W, CARD_H, 0x111122)
      .setStrokeStyle(2, 0x444466);
    container.add(bg);

    // Coat-of-arms symbol
    const symbol = this.createSymbol(kingdom);
    container.add(symbol);

    // Color swatch
    const swatch = this.add.rectangle(0, -32, CARD_W - 20, 12, kingdom.primary)
      .setStrokeStyle(1, kingdom.secondary);
    container.add(swatch);

    // Kingdom name
    const nameText = this.add.text(0, -12, kingdom.name, {
      fontSize: '13px',
      color: '#ffd700',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0);
    container.add(nameText);

    // Lore text
    const loreText = this.add.text(0, 18, kingdom.lore, {
      fontSize: '10px',
      color: '#aaaaaa',
      wordWrap: { width: CARD_W - 16 },
      align: 'center',
    }).setOrigin(0.5, 0);
    container.add(loreText);

    // Interaction
    bg.setInteractive({ useHandCursor: true });

    bg.on('pointerover', () => {
      this.tweens.add({ targets: container, scaleX: 1.06, scaleY: 1.06, duration: 80, ease: 'Linear' });
      bg.setStrokeStyle(2, kingdom.secondary);
    });

    bg.on('pointerout', () => {
      this.tweens.add({ targets: container, scaleX: 1.0, scaleY: 1.0, duration: 80, ease: 'Linear' });
      bg.setStrokeStyle(2, 0x444466);
    });

    bg.on('pointerdown', () => {
      this.selectedKingdom = kingdom;
      this.tweens.add({ targets: container, alpha: 0.6, duration: 80, yoyo: true, onComplete: () => {
        this.showConfirmPanel(kingdom);
      }});
    });
  }

  private createSymbol(kingdom: Kingdom): Phaser.GameObjects.Container {
    const c = this.add.container(0, -80);
    const g = this.add.graphics();

    switch (kingdom.id) {
      case 'stark': {
        // Direwolf: circle head + two ear triangles
        const head = this.add.circle(0, 0, 18, kingdom.secondary);
        const earL = this.add.triangle(-10, -14, -7, 0, 0, -12, 7, 0, kingdom.secondary);
        const earR = this.add.triangle(10, -14, -7, 0, 0, -12, 7, 0, kingdom.secondary);
        c.add([head, earL, earR]);
        break;
      }
      case 'lannister': {
        // Lion: circle + mane lines
        const mane = this.add.circle(0, 0, 22, kingdom.secondary);
        const face = this.add.circle(0, 0, 14, kingdom.primary);
        c.add([mane, face]);
        break;
      }
      case 'targaryen': {
        // Dragon: triangle body + wing rectangles
        const body = this.add.triangle(0, 4, -14, 14, 0, -14, 14, 14, kingdom.primary);
        const wingL = this.add.rectangle(-18, 0, 14, 6, kingdom.secondary).setAngle(-30);
        const wingR = this.add.rectangle(18, 0, 14, 6, kingdom.secondary).setAngle(30);
        c.add([wingL, wingR, body]);
        break;
      }
      case 'baratheon': {
        // Stag antlers: two angled rectangles
        const antlerL = this.add.rectangle(-10, -6, 6, 22, kingdom.secondary).setAngle(-20);
        const antlerR = this.add.rectangle(10, -6, 6, 22, kingdom.secondary).setAngle(20);
        const base = this.add.rectangle(0, 10, 10, 8, kingdom.primary);
        c.add([antlerL, antlerR, base]);
        break;
      }
      case 'tyrell': {
        // Rose: centre circle + 4 petals
        const petalN = this.add.ellipse(0, -14, 10, 16, kingdom.secondary);
        const petalS = this.add.ellipse(0, 14, 10, 16, kingdom.secondary);
        const petalE = this.add.ellipse(14, 0, 16, 10, kingdom.secondary);
        const petalW = this.add.ellipse(-14, 0, 16, 10, kingdom.secondary);
        const centre = this.add.circle(0, 0, 9, kingdom.flag);
        c.add([petalN, petalS, petalE, petalW, centre]);
        break;
      }
      case 'martell': {
        // Sun: circle + 8 radial lines
        const sun = this.add.circle(0, 0, 12, kingdom.primary);
        g.lineStyle(3, kingdom.secondary, 1);
        for (let i = 0; i < 8; i++) {
          const angle = (i * Math.PI) / 4;
          g.lineBetween(
            Math.cos(angle) * 15, Math.sin(angle) * 15,
            Math.cos(angle) * 24, Math.sin(angle) * 24,
          );
        }
        c.add([g, sun]);
        break;
      }
      case 'greyjoy': {
        // Kraken: vertical body + tentacles
        const trunk = this.add.rectangle(0, -4, 5, 20, kingdom.primary);
        g.lineStyle(2, kingdom.secondary, 1);
        const tentacleOffsets = [-8, -4, 4, 8];
        for (const ox of tentacleOffsets) {
          g.lineBetween(ox, 6, ox - (ox < 0 ? 4 : -4), 20);
          g.lineBetween(-ox, 6, -ox + (ox < 0 ? 4 : -4), 20);
        }
        c.add([g, trunk]);
        break;
      }
    }

    return c;
  }

  private createConfirmPanel(): Phaser.GameObjects.Container {
    const panel = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2);

    const bg = this.add.rectangle(0, 0, 420, 260, 0x0d0d1e)
      .setStrokeStyle(2, 0x8855cc);
    panel.add(bg);

    const nameText = this.add.text(0, -90, '', {
      fontSize: '22px',
      color: '#ffd700',
      fontStyle: 'bold',
    }).setOrigin(0.5).setName('nameText');
    panel.add(nameText);

    const loreText = this.add.text(0, -50, '', {
      fontSize: '13px',
      color: '#cccccc',
      wordWrap: { width: 380 },
      align: 'center',
    }).setOrigin(0.5).setName('loreText');
    panel.add(loreText);

    const swatch = this.add.rectangle(0, 0, 200, 16, 0xffffff).setName('swatch');
    panel.add(swatch);

    // Confirm button
    const btnBg = this.add.rectangle(0, 70, 220, 44, 0x8844aa)
      .setStrokeStyle(2, 0xddaaff)
      .setInteractive({ useHandCursor: true });
    const btnText = this.add.text(0, 70, '⚔  SEFER BAŞLAT', {
      fontSize: '16px',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    btnBg.on('pointerover', () => btnBg.setFillStyle(0xaa66cc));
    btnBg.on('pointerout', () => btnBg.setFillStyle(0x8844aa));
    btnBg.on('pointerdown', () => {
      if (!this.selectedKingdom) return;
      const k = this.selectedKingdom;
      this.scene.stop();
      this.scene.start('Game', { kingdom: k });
      this.scene.launch('HUD', { kingdom: k });
    });

    panel.add([btnBg, btnText]);

    // Close button
    const closeBtn = this.add.text(190, -110, '✕', {
      fontSize: '18px',
      color: '#888888',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    closeBtn.on('pointerover', () => closeBtn.setColor('#ffffff'));
    closeBtn.on('pointerout', () => closeBtn.setColor('#888888'));
    closeBtn.on('pointerdown', () => panel.setVisible(false));
    panel.add(closeBtn);

    panel.setDepth(50);
    return panel;
  }

  private showConfirmPanel(kingdom: Kingdom): void {
    const nameText = this.confirmPanel.getByName('nameText') as Phaser.GameObjects.Text;
    const loreText = this.confirmPanel.getByName('loreText') as Phaser.GameObjects.Text;
    const swatch = this.confirmPanel.getByName('swatch') as Phaser.GameObjects.Rectangle;

    nameText.setText(kingdom.name);
    loreText.setText(kingdom.lore);
    swatch.setFillStyle(kingdom.primary).setStrokeStyle(1, kingdom.secondary);

    this.confirmPanel.setVisible(true);
    this.confirmPanel.setAlpha(0);
    this.tweens.add({ targets: this.confirmPanel, alpha: 1, duration: 200 });
  }
}
