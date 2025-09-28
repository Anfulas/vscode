import { TOWER_TYPES, UPGRADE_PATHS } from '../utils/Constants';

class BCell {
    constructor(position) {
        this.position = position;
        this.type = TOWER_TYPES.B_CELL;
        this.level = 1;
        
        // 基础属性
        this.attackPower = 8;
        this.attackSpeed = 1.2;
        this.range = 150;
        this.lastAttackTime = 0;
        
        // B细胞特有属性
        this.antibodyCount = 0;     // 累积的抗体数量
        this.criticalChance = 0.2;  // 暴击概率
        this.airTargetBonus = 1.5;  // 对空中单位伤害加成
        
        // 升级相关
        this.upgradePath = null;
        this.plasmaMode = false;    // 是否已升级为浆细胞
        this.fortressMode = false;  // 是否已升级为B细胞堡垒
    }

    upgrade(pathId) {
        if (this.level >= 3) return false;
        
        this.level++;
        if (pathId === 1) {
            // 浆细胞升级路径
            this.plasmaMode = true;
            this.attackSpeed *= 1.5;
            this.antibodyCount += 3;
        } else {
            // B细胞堡垒升级路径
            this.fortressMode = true;
            this.range *= 1.2;
            this.auraRange = this.range * 0.8;
        }
        
        return true;
    }

    attack(enemies, gameTime) {
        if (gameTime - this.lastAttackTime < 1000 / this.attackSpeed) return null;
        
        const target = this.findTarget(enemies);
        if (!target) return null;
        
        // 创建抗体投射物
        const antibody = this.createAntibody(target);
        this.lastAttackTime = gameTime;
        
        // 浆细胞模式：发射额外抗体
        if (this.plasmaMode && this.antibodyCount > 0) {
            const extraTargets = this.findExtraTargets(enemies, target);
            extraTargets.forEach(extraTarget => {
                this.createAntibody(extraTarget);
                this.antibodyCount--;
            });
        }
        
        return antibody;
    }

    createAntibody(target) {
        const isCritical = Math.random() < this.criticalChance;
        const isAirTarget = target.isFlying;
        
        return {
            position: {...this.position},
            target: target,
            damage: this.calculateDamage(isCritical, isAirTarget),
            speed: 8,
            homing: this.plasmaMode,
            critical: isCritical
        };
    }

    calculateDamage(isCritical, isAirTarget) {
        let damage = this.attackPower;
        if (isAirTarget) damage *= this.airTargetBonus;
        if (isCritical) damage *= 2;
        return damage;
    }

    applyFortressAura(towers) {
        if (!this.fortressMode) return;
        
        towers.forEach(tower => {
            if (tower !== this && this.isInAuraRange(tower.position)) {
                tower.attackSpeed *= 1.2; // 20%攻速加成
            }
        });
    }

    isInAuraRange(pos) {
        if (!this.auraRange) return false;
        const dx = pos.x - this.position.x;
        const dy = pos.y - this.position.y;
        return Math.sqrt(dx * dx + dy * dy) <= this.auraRange;
    }

    findTarget(enemies) {
        let bestTarget = null;
        let highestPriority = -1;
        
        enemies.forEach(enemy => {
            if (!this.isInRange(enemy.position)) return;
            
            let priority = 0;
            // 优先攻击空中单位
            if (enemy.isFlying) priority += 2;
            // 优先攻击生命值低的单位
            priority += (1 - enemy.health / enemy.maxHealth);
            
            if (priority > highestPriority) {
                highestPriority = priority;
                bestTarget = enemy;
            }
        });
        
        return bestTarget;
    }

    findExtraTargets(enemies, primaryTarget) {
        return enemies
            .filter(enemy => 
                enemy !== primaryTarget && 
                this.isInRange(enemy.position)
            )
            .slice(0, this.antibodyCount);
    }

    isInRange(pos) {
        const dx = pos.x - this.position.x;
        const dy = pos.y - this.position.y;
        return Math.sqrt(dx * dx + dy * dy) <= this.range;
    }
}

export default BCell;
