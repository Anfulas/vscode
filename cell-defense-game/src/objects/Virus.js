export default class Virus extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, type) {
      super(scene, x, y, type);
      scene.add.existing(this);
      scene.physics.add.existing(this);
  
      // 病毒属性
      this.health = 100;
      this.speed = 50;
    }
  
    takeDamage(amount) {
      this.health -= amount;
      if (this.health <= 0) {
        this.destroy();
      }
    }
  
    update() {
      // 向核心移动
      this.setVelocityX(-this.speed);
    }
  }