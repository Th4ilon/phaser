import Phaser from "phaser";

import { StartScene } from "../scenes/StartScene";
import { GameScene } from "../scenes/GameScene";

export function createGame() {
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: "app",
    width: 800,
    height: 600,
    backgroundColor: "#0b1020",
    physics: {
      default: "arcade",
      arcade: {
        gravity: { x: 0, y: 900 },
        debug: false,
      },
    },
    scene: [StartScene, GameScene],
  };

  return new Phaser.Game(config);
}
