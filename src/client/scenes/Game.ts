import { Scene } from 'phaser';
import * as Phaser from 'phaser';

export class Game extends Scene {
  private raider!: Phaser.GameObjects.Arc;
  private defenders: Phaser.GameObjects.Arc[] = [];
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<string, Phaser.Input.Keyboard.Key>;
  private mobileDirection = new Phaser.Math.Vector2(0, 0);

  private court = {
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    center: 0,
  };

  constructor() {
    super('Game');
  }

  create() {
    const width = this.scale.width;
    const height = this.scale.height;

    this.cameras.main.setBackgroundColor('#173D35');

    // Court dimensions
    const courtX = width * 0.07;
    const courtY = height * 0.12;
    const courtWidth = width * 0.86;
    const courtHeight = height * 0.72;
    const centerX = courtX + courtWidth / 2;

    this.court = {
      x: courtX,
      y: courtY,
      width: courtWidth,
      height: courtHeight,
      left: courtX,
      right: courtX + courtWidth,
      top: courtY,
      bottom: courtY + courtHeight,
      center: centerX,
    };

    // Court background
    this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0x173d35
    );

    this.add.rectangle(
      width / 2,
      height / 2,
      courtWidth,
      courtHeight,
      0xc77b42
    );

    const lines = this.add.graphics();
    lines.lineStyle(4, 0xffffff, 1);

    // Court boundary
    lines.strokeRect(courtX, courtY, courtWidth, courtHeight);

    // Centre line
    lines.lineBetween(
      centerX,
      courtY,
      centerX,
      courtY + courtHeight
    );

    // Baulk line
    const baulkX = centerX + courtWidth * 0.18;
    lines.lineBetween(
      baulkX,
      courtY,
      baulkX,
      courtY + courtHeight
    );

    // Bonus line
    const bonusX = centerX + courtWidth * 0.27;
    lines.lineBetween(
      bonusX,
      courtY,
      bonusX,
      courtY + courtHeight
    );

    // Court labels
    this.add.text(
      courtX + courtWidth * 0.23,
      courtY + 12,
      'YOUR HALF',
      { fontSize: '18px', color: '#ffffff', fontStyle: 'bold' }
    ).setOrigin(0.5);

    this.add.text(
      courtX + courtWidth * 0.75,
      courtY + 12,
      'OPPONENT HALF',
      { fontSize: '18px', color: '#ffffff', fontStyle: 'bold' }
    ).setOrigin(0.5);

    this.add.text(
      baulkX,
      courtY + courtHeight + 10,
      'BAULK',
      { fontSize: '13px', color: '#ffffff' }
    ).setOrigin(0.5);

    this.add.text(
      bonusX,
      courtY + courtHeight + 10,
      'BONUS',
      { fontSize: '13px', color: '#ffffff' }
    ).setOrigin(0.5);

    // Raider
    this.raider = this.add.circle(
      courtX + courtWidth * 0.25,
      courtY + courtHeight / 2,
      19,
      0x27a9ff
    );

    this.add.circle(
      this.raider.x,
      this.raider.y,
      24
    ).setStrokeStyle(3, 0xffffff);

    this.add.text(
      this.raider.x,
      this.raider.y,
      'R',
      { fontSize: '18px', color: '#ffffff', fontStyle: 'bold' }
    ).setOrigin(0.5).setName('raiderLabel');

    // Seven defenders
    const positions: [number, number][] = [
      [0.62, 0.30],
      [0.75, 0.24],
      [0.87, 0.32],
      [0.66, 0.50],
      [0.82, 0.51],
      [0.70, 0.73],
      [0.86, 0.75],
    ];

    positions.forEach(([x, y], index) => {
      const defenderX = courtX + courtWidth * x;
      const defenderY = courtY + courtHeight * y;

      const defender = this.add.circle(
        defenderX,
        defenderY,
        17,
        0xe53935
      );

      defender.setStrokeStyle(2, 0xffffff);
      this.defenders.push(defender);

      this.add.text(
        defenderX,
        defenderY,
        String(index + 1),
        { fontSize: '15px', color: '#ffffff', fontStyle: 'bold' }
      ).setOrigin(0.5);
    });

    // Keyboard controls
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = this.input.keyboard.addKeys(
        'W,A,S,D'
      ) as Record<string, Phaser.Input.Keyboard.Key>;
    }

    // Mobile controls
    this.createMobileControls(width, height);

    this.add.text(
      width / 2,
      height * 0.93,
      'Move with WASD / Arrow Keys or the directional pad',
      {
        fontSize: '16px',
        color: '#ffffff',
        align: 'center',
      }
    ).setOrigin(0.5);
  }

  createMobileControls(width: number, height: number) {
    const centerX = Math.max(70, width * 0.08);
    const centerY = height * 0.91;
    const spacing = 48;
    const radius = 19;

    const directions = [
      { x: centerX, y: centerY - spacing, dx: 0, dy: -1, label: '↑' },
      { x: centerX, y: centerY + spacing, dx: 0, dy: 1, label: '↓' },
      { x: centerX - spacing, y: centerY, dx: -1, dy: 0, label: '←' },
      { x: centerX + spacing, y: centerY, dx: 1, dy: 0, label: '→' },
    ];

    directions.forEach((direction) => {
      const button = this.add.circle(
        direction.x,
        direction.y,
        radius,
        0x263238
      );

      button.setStrokeStyle(2, 0xffffff);
      button.setInteractive();

      button.on('pointerdown', () => {
        this.mobileDirection.set(direction.dx, direction.dy);
      });

      this.add.text(
        direction.x,
        direction.y,
        direction.label,
        { fontSize: '23px', color: '#ffffff' }
      ).setOrigin(0.5);
    });

    this.input.on('pointerup', () => {
      this.mobileDirection.set(0, 0);
    });
  }

  override update(_time: number, delta: number) {
    if (!this.raider) return;

    const direction = new Phaser.Math.Vector2(
      this.mobileDirection.x,
      this.mobileDirection.y
    );

    if (this.cursors?.left?.isDown || this.wasd?.A?.isDown) {
      direction.x -= 1;
    }

    if (this.cursors?.right?.isDown || this.wasd?.D?.isDown) {
      direction.x += 1;
    }

    if (this.cursors?.up?.isDown || this.wasd?.W?.isDown) {
      direction.y -= 1;
    }

    if (this.cursors?.down?.isDown || this.wasd?.S?.isDown) {
      direction.y += 1;
    }

    if (direction.length() > 0) {
      direction.normalize();

      const speed = 240;
      this.raider.x += direction.x * speed * (delta / 1000);
      this.raider.y += direction.y * speed * (delta / 1000);
    }

    // Keep raider inside the court
    this.raider.x = Phaser.Math.Clamp(
      this.raider.x,
      this.court.left + 20,
      this.court.right - 20
    );

    this.raider.y = Phaser.Math.Clamp(
      this.raider.y,
      this.court.top + 20,
      this.court.bottom - 20
    );

    // Move the raider label with the raider
    const label = this.children.getByName('raiderLabel') as Phaser.GameObjects.Text;

    if (label) {
      label.setPosition(this.raider.x, this.raider.y);
    }
  }
}
