export default class PreloadScene extends Phaser.Scene {
    constructor() {
      super('PreloadScene');
    }
  
    preload() {
      // 加载图片资源
      this.load.image('background', 'assets/images/background.png');
      this.load.image('tcell', 'assets/images/tcell.png'); // T细胞塔
      this.load.image('virus', 'assets/images/virus.png'); // 病毒
  
      // 加载音效资源
      this.load.audio('attack', 'assets/sounds/attack.mp3'); // 攻击音效
  
      // 加载关卡数据
      this.load.json('level1', 'assets/data/level1.json');
    }
  
    create() {
      this.scene.start('GameScene');
    }
  }