import Phaser from "phaser";

export class GameScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Image;
  private pipes!: Phaser.Physics.Arcade.Group;
  private scoreText!: Phaser.GameObjects.Text;
  private score = 0;
  private isGameOver = false;
  private pipeTimer?: Phaser.Time.TimerEvent;

  private readonly playerX = 160;
  private readonly flapVelocity = -320;
  private readonly pipeSpeed = -220;
  private readonly pipeGap = 170;
  private readonly pipeWidth = 80;
  private readonly pipeIntervalMs = 1400;

  constructor() {
    super("game");
  }

  preload() {
    this.load.image("bgSky", "/assets/sky.svg");
    this.load.image("maduro", "/assets/maduro.svg");
  }

  create() {
    this.isGameOver = false;
    this.score = 0;

    const { width, height } = this.scale;

    this.add.image(width / 2, height / 2, "bgSky").setDisplaySize(width, height);

    this.scoreText = this.add
      .text(16, 16, "0", {
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
        fontSize: "28px",
        color: "#E6E6FF",
      })
      .setScrollFactor(0);

    const g = this.add.graphics();
    g.fillStyle(0x6ee7ff, 1);
    g.fillRect(0, 0, 1, 1);
    g.generateTexture("pipePixel", 1, 1);
    g.destroy();

    this.player = this.physics.add
      .image(this.playerX, height * 0.5, "maduro")
      .setOrigin(0.5);
    this.player.setScale(0.6);
    this.player.setCollideWorldBounds(false);
    this.player.setMaxVelocity(600, 600);

    if (this.player.body) {
      const body = this.player.body as Phaser.Physics.Arcade.Body;
      body.setSize(this.player.displayWidth * 0.6, this.player.displayHeight * 0.6, true);
    }

    this.pipes = this.physics.add.group({
      allowGravity: false,
      immovable: true,
    });

    this.physics.add.collider(this.player, this.pipes, () => {
      this.gameOver();
    });

    const doFlap = () => {
      if (this.isGameOver) return;
      this.player.setVelocityY(this.flapVelocity);
    };

    this.input.keyboard?.on("keydown-SPACE", doFlap);
    this.input.on("pointerdown", doFlap);

    this.pipeTimer = this.time.addEvent({
      delay: this.pipeIntervalMs,
      loop: true,
      callback: () => this.spawnPipePair(),
    });
    this.spawnPipePair();

    this.input.keyboard?.once("keydown-ESC", () => {
      this.scene.start("start");
    });
  }

  update() {
    if (this.isGameOver) return;

    const { width, height } = this.scale;

    if (!this.player.body) return;

    if (this.player.y < -40 || this.player.y > height + 40) {
      this.gameOver();
      return;
    }

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const targetAngle = Phaser.Math.Clamp(body.velocity.y / 500, -0.6, 0.9);
    this.player.setRotation(targetAngle);

    const pipes = this.pipes.getChildren() as Phaser.Physics.Arcade.Image[];
    for (const p of pipes) {
      if (p.x + this.pipeWidth < -20) {
        p.destroy();
        continue;
      }

      const scored = (p.getData("scored") as boolean | undefined) ?? false;
      const isTop = (p.getData("isTop") as boolean | undefined) ?? false;
      if (!isTop && !scored && p.x + this.pipeWidth / 2 < this.playerX) {
        p.setData("scored", true);
        this.score += 1;
        this.scoreText.setText(String(this.score));
      }
    }

    const next = this.pipes.getChildren().length;
    if (next === 0) {
      this.spawnPipePair(width + 40);
    }
  }

  private spawnPipePair(forcedX?: number) {
    if (this.isGameOver) return;

    const { width, height } = this.scale;
    const x = forcedX ?? width + 60;
    const margin = 70;

    const gapCenter = Phaser.Math.Between(margin + this.pipeGap / 2, height - margin - this.pipeGap / 2);

    const topHeight = Math.max(20, gapCenter - this.pipeGap / 2);
    const bottomY = gapCenter + this.pipeGap / 2;
    const bottomHeight = Math.max(20, height - bottomY);

    const topPipe = this.pipes
      .create(x, topHeight / 2, "pipePixel")
      .setOrigin(0.5)
      .setTint(0x6ee7ff) as Phaser.Physics.Arcade.Image;
    topPipe.setDisplaySize(this.pipeWidth, topHeight);
    topPipe.setVelocityX(this.pipeSpeed);
    topPipe.setData("isTop", true);

    const bottomPipe = this.pipes 
      .create(x, bottomY + bottomHeight / 2, "pipePixel")
      .setOrigin(0.5)
      .setTint(0x6ee7ff) as Phaser.Physics.Arcade.Image;
    bottomPipe.setDisplaySize(this.pipeWidth, bottomHeight);
    bottomPipe.setVelocityX(this.pipeSpeed);
    bottomPipe.setData("isTop", false);
    bottomPipe.setData("scored", false);

    
    if (topPipe.body) {
      this.fitBody(topPipe);
    }
    if (bottomPipe.body) {
      this.fitBody(bottomPipe);      
    }
  }

  private gameOver() {
    if (this.isGameOver) return;
    this.isGameOver = true;

    this.pipeTimer?.remove(false);
    this.player.setVelocity(0, 0);
    this.player.setTint(0xff5c7a);
    this.pipes.setVelocityX(0);

    const { width, height } = this.scale;

    this.add
      .rectangle(width / 2, height / 2, 520, 220, 0x0b1020, 0.9)
      .setStrokeStyle(2, 0xaab0ff, 0.6);

    this.add
      .text(width / 2, height / 2 - 40, "Game Over", {
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
        fontSize: "48px",
        color: "#E6E6FF",
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height / 2 + 20, `Score: ${this.score}`, {
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
        fontSize: "18px",
        color: "#AAB0FF",
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height / 2 + 60, "Press R to restart or ESC for menu", {
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
        fontSize: "16px",
        color: "#AAB0FF",
      })
      .setOrigin(0.5);

    this.input.keyboard?.once("keydown-R", () => {
      this.scene.restart();
    });
  }

  private fitBody(img: Phaser.Physics.Arcade.Image) {
    const body = img.body as Phaser.Physics.Arcade.Body;

    const w = img.displayWidth;
    const h = img.displayHeight;

    body.setAllowGravity(false);
    body.setImmovable(true);

    body.setSize(w, h, false);

    // Centra el body dentro del sprite (importante con origin 0.5 y textura 1x1)
    body.setOffset((img.width - w) / 2, (img.height - h) / 2);
  }
  
}
