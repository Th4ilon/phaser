import Phaser from "phaser";

export class StartScene extends Phaser.Scene {
  constructor() {
    super("start");
  }

  preload() {
    this.load.image("bgSky", "/assets/sky.svg");
    this.load.image("maduro", "/assets/maduro.svg");
  }

  create() {
    const { width, height } = this.scale;

    this.add.image(width / 2, height / 2, "bgSky").setDisplaySize(width, height);

    this.add
      .image(width / 2, height / 2 - 140, "maduro")
      .setScale(1.2)
      .setRotation(-0.1);

    const title = this.add
      .text(width / 2, height / 2 - 40, "Flappy Maduro", {
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
        fontSize: "56px",
        color: "#0b1020",
      })
      .setOrigin(0.5);

    title.setShadow(0, 2, "rgba(255,255,255,0.65)", 2, false, true);

    const cta = this.add
      .text(width / 2, height / 2 + 40, "Click or press ENTER to start", {
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
        fontSize: "18px",
        color: "#0b1020",
        backgroundColor: "rgba(255,255,255,0.75)",
      })
      .setOrigin(0.5)
      .setPadding(14, 10, 14, 10)
      .setInteractive({ useHandCursor: true });

    cta.setShadow(0, 2, "rgba(255,255,255,0.65)", 2, false, true);

    const start = () => {
      this.scene.start("game");
    };

    cta.on("pointerup", start);
    this.input.keyboard?.once("keydown-ENTER", start);

    this.tweens.add({
      targets: [title, cta],
      alpha: { from: 0, to: 1 },
      duration: 300,
      ease: "Sine.easeOut",
    });
  }
}
