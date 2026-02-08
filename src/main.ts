import Phaser from "phaser";

class MainScene extends Phaser.Scene {
  constructor() {
    super("main");
  }

  create() {
    const { width, height } = this.scale;

    this.add
      .text(width / 2, height / 2, "Phaser + Vite", {
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
        fontSize: "48px",
        color: "#E6E6FF",
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height / 2 + 60, "Press SPACE to change color", {
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
        fontSize: "18px",
        color: "#AAB0FF",
      })
      .setOrigin(0.5);

    const bgColors = [0x0b1020, 0x102010, 0x201010, 0x201a10, 0x101420];
    let idx = 0;

    this.input.keyboard?.on("keydown-SPACE", () => {
      idx = (idx + 1) % bgColors.length;
      this.cameras.main.setBackgroundColor(bgColors[idx]);
    });
  }
}

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: "app",
  width: 800,
  height: 600,
  backgroundColor: "#0b1020",
  scene: [MainScene],
};

new Phaser.Game(config);
