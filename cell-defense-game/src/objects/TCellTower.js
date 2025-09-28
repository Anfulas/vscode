export default class TCellTower extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
      super(scene, x, y, 'tcell');
      scene.add.existing(this);
      scene.physics.add.existing(this);
  
      // 塔属性
      this.attackRange = 200;
      this.attackSpeed = 1000; // 每1秒攻击一次
      this.lastAttackTime = 0;
  
      // 攻击目标
      this.target = null;
    }
  
    update() {
      const currentTime = this.scene.time.now;
  
      // 寻找目标
      if (!this.target) {
        this.target = this.findTarget();
      }
  
      // 攻击目标
      if (this.target && currentTime - this.lastAttackTime > this.attackSpeed) {
        this.attack(this.target);
        this.lastAttackTime = currentTime;
      }
    }
  
    findTarget() {
      // 在攻击范围内寻找最近的病毒
      const viruses = this.scene.virusManager.getViruses();
      return viruses.find(virus => Phaser.Math.Distance.Between(this.x, this.y, virus.x, virus.y) <= this.attackRange);
    }
  
    attack(target) {
      // 播放攻击音效
      this.scene.sound.play('attack');
  
      // 对目标造成伤害
      target.takeDamage(10);
    }
  }