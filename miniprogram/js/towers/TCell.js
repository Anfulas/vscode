class TCell {
    constructor(position) {
        this.position = position;
        this.level = 1;
        this.attackPower = 10;
        this.range = 100;
        this.attackSpeed = 1;
        this.lastAttackTime = 0;
        
        // T细胞特有属性
        this.toxicParticles = 3; // 细胞毒颗粒数量
    }

    // 升级路径1：杀伤性T细胞
    upgradePath1() {
        if (this.level < 3) {
            this.level++;
            this.attackPower *= 1.5;
            this.splashRadius = 50; // 添加溅射效果
        }
    }

    // 升级路径2：记忆T细胞
    upgradePath2() {
        if (this.level < 3) {
            this.level++;
            this.memoryBonus = true; // 激活记忆效果
            this.targetedViruses = new Set(); // 记录已攻击过的病毒类型
        }
    }

    // 攻击逻辑
    attack(enemies) {
        const now = Date.now();
        if (now - this.lastAttackTime < 1000 / this.attackSpeed) return;

        const target = this.findTarget(enemies);
        if (target) {
            let damage = this.attackPower;
            
            // 记忆T细胞效果
            if (this.memoryBonus && this.targetedViruses.has(target.type)) {
                damage *= 2;
            }

            // 造成伤害
            target.takeDamage(damage);
            
            // 溅射效果
            if (this.splashRadius) {
                this.dealSplashDamage(enemies, target.position);
            }

            this.lastAttackTime = now;
            this.targetedViruses.add(target.type);
        }
    }
}