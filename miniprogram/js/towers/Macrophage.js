import { TOWER_TYPES } from '../utils/Constants';

class Macrophage {
    constructor(position) {
        this.position = position;
        this.type = TOWER_TYPES.MACROPHAGE;
        this.level = 1;
        
        // 基础属性
        this.attackRange = 120;
        this.attackDamage = 15;
        this.attackInterval = 2000; // 2秒攻击间隔
        this.lastAttackTime = 0;
        
        // 巨噬细胞特有属性
        this.maxTargets = 3; // 同时可吞噬的敌人数
        this.digestionTime = 3000; // 消化时间(ms)
        this.inflammatoryDamage = 5; // 炎症伤害
        
        // 当前状态
        this.digestingEnemies = new Set();
        this.isDigesting = false;
    }

    update(gameTime, enemies) {
        // 处理消化中的敌人
        if (this.isDigesting) {
            this.processDigestion(gameTime);
        }
        
        // 寻找新目标
        if (this.digestingEnemies.size < this.maxTargets) {
            this.findAndEngageTargets(enemies);
        }
    }

    findAndEngageTargets(enemies) {
        enemies.forEach(enemy => {
            if (this.digestingEnemies.size >= this.maxTargets) return;
            
            const distance = this.getDistance(enemy.position);
            if (distance <= this.attackRange && !this.digestingEnemies.has(enemy)) {
                this.engageEnemy(enemy);
            }
        });
    }

    engageEnemy(enemy) {
        this.digestingEnemies.add(enemy);
        enemy.isBeingDigested = true;
        this.isDigesting = true;
        
        // 创建消化效果粒子
        this.createDigestionParticles(enemy.position);
    }

    processDigestion(gameTime) {
        this.digestingEnemies.forEach(enemy => {
            enemy.takeDamage(this.inflammatoryDamage);
            
            // 消化完成后释放炎症因子
            if (gameTime - enemy.digestionStartTime >= this.digestionTime) {
                this.releaseInflammatoryFactors(enemy.position);
                this.digestingEnemies.delete(enemy);
            }
        });
        
        this.isDigesting = this.digestingEnemies.size > 0;
    }

    releaseInflammatoryFactors(position) {
        // 创建范围伤害效果
        return {
            position,
            radius: this.attackRange * 0.5,
            damage: this.inflammatoryDamage,
            duration: 2000
        };
    }

    getDistance(targetPos) {
        const dx = targetPos.x - this.position.x;
        const dy = targetPos.y - this.position.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
}

export default Macrophage;
