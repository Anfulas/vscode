import { ENEMY_TYPES } from '../utils/Constants';

class BossVirus {
    constructor(type, path) {
        this.type = type;
        this.path = path;
        this.pathIndex = 0;
        this.position = {...path[0]};
        
        // Boss基础属性
        this.maxHealth = 1000;
        this.health = this.maxHealth;
        this.speed = 0.5;
        this.damage = 50;
        
        // 特殊能力
        this.abilities = this.initAbilities();
        this.currentPhase = 1;
        this.lastAbilityTime = 0;
        this.abilityCooldown = 5000;
        
        // 状态效果
        this.statusEffects = new Map();
    }

    initAbilities() {
        switch(this.type) {
            case ENEMY_TYPES.HIV:
                return {
                    immuneSuppression: {
                        range: 150,
                        healthDrain: 0.1,
                        interval: 1000
                    },
                    viralInfection: {
                        damage: 30,
                        spreadRange: 100
                    }
                };
            case ENEMY_TYPES.CORONAVIRUS:
                return {
                    spikeProtein: {
                        duration: 3000,
                        range: 120
                    },
                    mutation: {
                        count: 3,
                        healthPercent: 0.3
                    }
                };
            default:
                return {};
        }
    }

    update(gameTime, towers) {
        // 移动逻辑
        this.move();
        
        // 技能释放检查
        if (gameTime - this.lastAbilityTime >= this.abilityCooldown) {
            this.useAbility(towers);
            this.lastAbilityTime = gameTime;
        }
        
        // 阶段转换检查
        this.checkPhaseTransition();
        
        // 更新状态效果
        this.updateStatusEffects(gameTime);
    }

    useAbility(towers) {
        switch(this.type) {
            case ENEMY_TYPES.HIV:
                this.useImmuneSuppression(towers);
                break;
            case ENEMY_TYPES.CORONAVIRUS:
                this.useSpikeProtein(towers);
                break;
        }
    }

    useImmuneSuppression(towers) {
        towers.forEach(tower => {
            if (this.isInRange(tower.position, this.abilities.immuneSuppression.range)) {
                tower.maxHealth *= (1 - this.abilities.immuneSuppression.healthDrain);
            }
        });
    }

    useSpikeProtein(towers) {
        const targetTowers = towers.filter(tower => 
            this.isInRange(tower.position, this.abilities.spikeProtein.range)
        );
        
        if (targetTowers.length > 0) {
            const target = targetTowers[Math.floor(Math.random() * targetTowers.length)];
            target.addStatusEffect('stunned', this.abilities.spikeProtein.duration);
        }
    }

    checkPhaseTransition() {
        const healthPercent = this.health / this.maxHealth;
        
        if (healthPercent <= 0.3 && this.currentPhase === 1) {
            this.enterPhase2();
        }
    }

    enterPhase2() {
        this.currentPhase = 2;
        this.speed *= 1.5;
        this.damage *= 1.3;
        
        if (this.type === ENEMY_TYPES.CORONAVIRUS) {
            this.split();
        }
    }

    split() {
        const splits = [];
        for (let i = 0; i < this.abilities.mutation.count; i++) {
            splits.push({
                type: 'coronavirus_variant',
                health: this.maxHealth * this.abilities.mutation.healthPercent,
                position: {...this.position},
                path: [...this.path.slice(this.pathIndex)]
            });
        }
        return splits;
    }

    takeDamage(amount) {
        this.health -= amount;
        
        // 触发受伤效果
        if (this.health <= this.maxHealth * 0.5) {
            this.enrage();
        }
        
        return this.health <= 0;
    }

    enrage() {
        if (!this.isEnraged) {
            this.isEnraged = true;
            this.damage *= 1.5;
            this.abilityCooldown *= 0.7;
        }
    }

    isInRange(pos, range) {
        const dx = pos.x - this.position.x;
        const dy = pos.y - this.position.y;
        return Math.sqrt(dx * dx + dy * dy) <= range;
    }
}

export default BossVirus;
