import { TOWER_TYPES } from '../utils/Constants';

class DendriticCell {
    constructor(position) {
        this.position = position;
        this.type = TOWER_TYPES.DENDRITIC;
        this.level = 1;
        
        // 基础属性
        this.health = 200;
        this.maxHealth = 200;
        this.range = 200;
        
        // 树突状细胞特有属性
        this.antigenMemory = new Map(); // 存储已识别的病毒类型
        this.broadcastInterval = 5000;  // 广播间隔
        this.lastBroadcastTime = 0;
        this.damageBonus = 0.15;       // 提供15%伤害加成
        this.revealDuration = 3000;     // 反隐持续时间
    }

    update(gameTime, enemies, towers) {
        // 定期广播抗原信息
        if (gameTime - this.lastBroadcastTime >= this.broadcastInterval) {
            this.broadcastAntigenInfo(enemies, towers);
            this.lastBroadcastTime = gameTime;
        }
        
        // 检测隐形单位
        this.detectInvisibleEnemies(enemies);
    }

    broadcastAntigenInfo(enemies, towers) {
        // 收集范围内的敌人信息
        const newAntigens = enemies
            .filter(enemy => this.isInRange(enemy.position))
            .map(enemy => enemy.type);
            
        // 更新抗原记忆
        newAntigens.forEach(type => {
            if (!this.antigenMemory.has(type)) {
                this.antigenMemory.set(type, {
                    discoveredTime: Date.now(),
                    damageBonus: this.calculateDamageBonus(type)
                });
            }
        });
        
        // 为周围防御塔提供增益
        this.applyTowerBuffs(towers);
    }

    calculateDamageBonus(enemyType) {
        // 根据敌人类型计算伤害加成
        let bonus = this.damageBonus;
        if (this.isEliteVirus(enemyType)) {
            bonus *= 1.5; // 对精英敌人提供更高加成
        }
        return bonus;
    }

    detectInvisibleEnemies(enemies) {
        enemies.forEach(enemy => {
            if (enemy.isInvisible && this.isInRange(enemy.position)) {
                enemy.revealed = true;
                enemy.revealEndTime = Date.now() + this.revealDuration;
            }
        });
    }

    applyTowerBuffs(towers) {
        towers.forEach(tower => {
            if (tower !== this && this.isInRange(tower.position)) {
                // 提供基础伤害加成
                tower.damageMultiplier = 1 + this.damageBonus;
                
                // 提供抗原特异性加成
                this.antigenMemory.forEach((info, type) => {
                    tower.antigenBonuses = tower.antigenBonuses || {};
                    tower.antigenBonuses[type] = info.damageBonus;
                });
            }
        });
    }

    takeDamage(amount) {
        this.health -= amount;
        if (this.health <= 0) {
            this.onDestroy();
            return true;
        }
        return false;
    }

    onDestroy() {
        // 树突状细胞被摧毁时，周围塔的攻击力下降
        this.globalDebuff = {
            type: 'attackPower',
            value: -0.3,
            duration: 30000 // 30秒削弱效果
        };
    }

    isInRange(pos) {
        const dx = pos.x - this.position.x;
        const dy = pos.y - this.position.y;
        return Math.sqrt(dx * dx + dy * dy) <= this.range;
    }

    isEliteVirus(type) {
        return ['coronavirus', 'hiv'].includes(type);
    }
}

export default DendriticCell;
