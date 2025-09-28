import Phaser from 'phaser';
import PreloadScene from './src/scenes/PreloadScene';
import GameScene from './src/scenes/GameScene';

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  scene: [PreloadScene, GameScene],
  physics: {
    default: 'arcade',
    arcade: {
      debug: false,
    },
  },
};

const game = new Phaser.Game(config);