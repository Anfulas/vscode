class ParticleSystem {
    constructor() {
        this.particles = [];
        this.emitters = new Map();
    }

    createEmitter(config) {
        const emitter = new ParticleEmitter(config);
        this.emitters.set(config.id, emitter);
        return emitter;
    }

    update() {
        // 更新所有粒子
        this.particles = this.particles.filter(particle => {
            particle.update();
            return particle.isAlive();
        });

        // 更新发射器
        this.emitters.forEach(emitter => emitter.update());
    }

    render(ctx) {
        this.particles.forEach(particle => particle.render(ctx));
    }
}

class ParticleEmitter {
    constructor(config) {
        this.config = {
            particleLife: 1000,
            particleSpeed: 2,
            particleSize: 5,
            particleColor: '#ffffff',
            emitRate: 10,
            ...config
        };
        
        this.particles = [];
        this.lastEmitTime = 0;
    }

    emit(position) {
        const now = Date.now();
        if (now - this.lastEmitTime > 1000 / this.config.emitRate) {
            const particle = new Particle({
                position: { ...position },
                life: this.config.particleLife,
                speed: this.config.particleSpeed,
                size: this.config.particleSize,
                color: this.config.particleColor
            });
            
            this.particles.push(particle);
            this.lastEmitTime = now;
        }
    }
}

class Particle {
    constructor(config) {
        this.position = config.position;
        this.velocity = {
            x: (Math.random() - 0.5) * config.speed,
            y: (Math.random() - 0.5) * config.speed
        };
        this.life = config.life;
        this.maxLife = config.life;
        this.size = config.size;
        this.color = config.color;
    }

    update() {
        this.position.x += this.velocity.x;
        this.position.y += this.velocity.y;
        this.life -= 16.67; // 假设60fps
    }

    isAlive() {
        return this.life > 0;
    }

    render(ctx) {
        const alpha = this.life / this.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }
} 