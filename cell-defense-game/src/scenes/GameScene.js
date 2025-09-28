export default class GameScene extends Phaser.Scene {
    constructor() {
      super('GameScene');
    }
  
    create() {
      // 初始化背景
      this.add.image(400, 300, 'background');
  
      // 加载关卡数据
      const levelData = this.cache.json.get('level1');
  
      // 初始化病毒生成器
      this.virusManager = new VirusManager(this, levelData.virusWaves);
  
      // 初始化细胞塔
      this.towers = this.physics.add.group();
      this.input.on('pointerdown', (pointer) => {
        const tower = new TCellTower(this, pointer.x, pointer.y);
        this.towers.add(tower);
      });
  
      // 初始化游戏状态
      this.score = 0;
      this.scoreText = this.add.text(10, 10, `Score: ${this.score}`, {
        fontSize: '32px',
        fill: '#fff',
      });
    }
  
    update() {
      // 更新病毒和塔的逻辑
      this.virusManager.update();
      this.towers.getChildren().forEach(tower => tower.update());
    }
  }