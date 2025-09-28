class Virus {
    constructor(type, path) {
        this.type = type;
        this.path = path;
        this.pathIndex = 0;
        this.position = {...path[0]};
        
        // 基础属性
        this.health = 100;
        this.maxHealth = 100;
        this.speed = 1;
        this.damage = 10;
        this.reward = 20;
        
        // AI状态
        this.state = 'moving'; // moving, attacking, stunned, fleeing
        this.target = null;
        this.threatLevel = 0;
        
        // 特殊效果
        this.isInvisible = false;
        this.isStunned = false;
        this.statusEffects = new Map();
        
        // 初始化AI行为树
        this.initBehaviorTree();
    }

    initBehaviorTree() {
        this.behaviorTree = {
            evaluate: () => {
                // 状态优先级检查
                if (this.isStunned) {
                    this.state = 'stunned';
                    return;
                }

                // 威胁评估
                this.assessThreat();
                
                // 行为选择
                if (this.threatLevel > 0.8) {
                    this.state = 'fleeing';
                } else if (this.canAttack() && this.threatLevel > 0.4) {
                    this.state = 'attacking';
                } else {
                    this.state = 'moving';
                }
            }
        };
    }

    update(deltaTime) {
        // 更新状态效果
        this.updateStatusEffects(deltaTime);
        
        // 评估并执行AI行为
        this.behaviorTree.evaluate();
        
        // 执行当前状态对应的行为
        switch(this.state) {
            case 'moving':
                this.move(deltaTime);
                break;
            case 'attacking':
                this.attack();
                break;
            case 'fleeing':
                this.flee(deltaTime);
                break;
            case 'stunned':
                // 眩晕状态下不执行任何行为
                break;
        }
        
        // 特殊能力检查
        this.updateSpecialAbilities(deltaTime);
    }

    move(deltaTime) {
        if (this.pathIndex >= this.path.length - 1) return;

        const nextPoint = this.path[this.pathIndex + 1];
        const dx = nextPoint.x - this.position.x;
        const dy = nextPoint.y - this.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < this.speed * deltaTime) {
            this.pathIndex++;
            this.position = {...nextPoint};
        } else {
            const ratio = (this.speed * deltaTime) / distance;
            this.position.x += dx * ratio;
            this.position.y += dy * ratio;
        }
    }

    flee(deltaTime) {
        // 找到最近的威胁源
        const threat = this.findNearestThreat();
        if (!threat) return;

        // 计算逃离方向
        const dx = this.position.x - threat.position.x;
        const dy = this.position.y - threat.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // 向远离威胁的方向移动
        if (distance > 0) {
            const ratio = (this.speed * 1.5 * deltaTime) / distance; // 逃跑速度提升50%
            this.position.x += dx * ratio;
            this.position.y += dy * ratio;
        }
    }

    assessThreat() {
        let threat = 0;
        const nearbyTowers = this.getNearbyTowers();
        
        nearbyTowers.forEach(tower => {
            const distance = this.getDistance(tower.position);
            const towerThreat = this.calculateTowerThreat(tower, distance);
            threat = Math.max(threat, towerThreat);
        });
        
        this.threatLevel = threat;
    }

    calculateTowerThreat(tower, distance) {
        // 基于塔的类型和距离计算威胁值
        let threat = tower.damage / this.health; // 基础威胁
        
        // 特殊塔类型的威胁加成
        switch(tower.type) {
            case 'macrophage':
                threat *= 1.5; // 巨噬细胞威胁更高
                break;
            case 'tCell':
                if (this.health < this.maxHealth * 0.5) {
                    threat *= 1.3; // 生命值低时T细胞威胁提升
                }
                break;
        }
        
        // 距离衰减
        threat *= Math.max(0, 1 - distance / tower.range);
        
        return threat;
    }

    updateSpecialAbilities(deltaTime) {
        switch(this.type) {
            case 'rhinovirus':
                this.updateInvisibility(deltaTime);
                break;
            case 'influenza':
                this.updateMutation(deltaTime);
                break;
        }
    }

    updateInvisibility(deltaTime) {
        // 鼻病毒随机隐身能力
        if (Math.random() < 0.01 * deltaTime) {
            this.isInvisible = !this.isInvisible;
            // 创建隐身/现形特效
            this.createVisibilityEffect();
        }
    }

    updateMutation(deltaTime) {
        // 流感病毒随机变异能力
        if (this.health < this.maxHealth * 0.3 && !this.hasMutated) {
            this.hasMutated = true;
            this.speed *= 1.2;
            this.damage *= 1.1;
            // 创建变异特效
            this.createMutationEffect();
        }
    }

    updateStatusEffects(deltaTime) {
        this.statusEffects.forEach((effect, id) => {
            effect.duration -= deltaTime;
            
            // 应用效果
            switch(effect.type) {
                case 'slow':
                    this.speed = this.baseSpeed * (1 - effect.value);
                    break;
                case 'dot':
                    this.takeDamage(effect.value * deltaTime);
                    break;
            }
            
            // 移除过期效果
            if (effect.duration <= 0) {
                this.statusEffects.delete(id);
                this.removeStatusEffect(effect);
            }
        });
    }

    takeDamage(amount) {
        this.health -= amount;
        
        // 受伤反应
        if (this.health < this.maxHealth * 0.5 && !this.isEnraged) {
            this.onLowHealth();
        }
        
        // 创建受伤特效
        this.createDamageEffect(amount);
        
        return this.health <= 0;
    }

    onLowHealth() {
        this.isEnraged = true;
        this.speed *= 1.3; // 加速逃跑
        this.createEnrageEffect();
    }

    createVisibilityEffect() {
        // 创建隐身/现形粒子效果
        return {
            type: 'visibility',
            position: {...this.position},
            color: this.isInvisible ? '#88888844' : '#ffffff88',
            duration: 500
        };
    }

    createMutationEffect() {
        // 创建变异粒子效果
        return {
            type: 'mutation',
            position: {...this.position},
            color: '#ff00ff',
            duration: 1000
        };
    }

    getDistance(pos) {
        const dx = pos.x - this.position.x;
        const dy = pos.y - this.position.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
}

export default Virus;