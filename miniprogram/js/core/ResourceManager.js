class UIManager {
    constructor() {
        this.layers = {
            background: new UILayer(),
            gameplay: new UILayer(),
            hud: new UILayer(),
            popup: new UILayer()
        };
        
        this.components = {
            topBar: new TopBarUI(),
            towerPanel: new TowerPanelUI(),
            waveIndicator: new WaveIndicatorUI(),
            menuButton: new MenuButtonUI()
        };
        
        this.initUI();
    }

    initUI() {
        // 顶部状态栏
        this.layers.hud.add(this.components.topBar);
        
        // 底部塔防选择面板
        this.layers.hud.add(this.components.towerPanel);
        
        // 初始化触摸事件
        this.initTouchEvents();
    }

    // 更新UI状态
    update(gameState) {
        Object.values(this.components).forEach(component => {
            component.update(gameState);
        });
    }
}

// UI组件基类
class UIComponent {
    constructor(options = {}) {
        this.position = options.position || { x: 0, y: 0 };
        this.size = options.size || { width: 100, height: 100 };
        this.visible = true;
    }

    draw(ctx) {
        if (!this.visible) return;
        // 绘制逻辑
    }
}

// 顶部状态栏
class TopBarUI extends UIComponent {
    constructor() {
        super({
            position: { x: 0, y: 0 },
            size: { width: wx.getSystemInfoSync().windowWidth, height: 60 }
        });
    }

    draw(ctx) {
        // 绘制ATP能量
        ctx.fillText(`ATP: ${this.gameState.resources.ATP}`, 10, 30);
        
        // 绘制生命值
        ctx.fillText(`❤️ ${this.gameState.health}`, 150, 30);
        
        // 绘制波次
        ctx.fillText(`Wave: ${this.gameState.wave}/10`, 250, 30);
    }
}

class ResourceManager {
    constructor() {
        this.resources = {
            images: new Map(),
            audio: new Map(),
            sprites: new Map()
        };
        
        // 资源配置
        this.config = {
            baseUrl: '', // 可以设置CDN基础路径
            images: {
                towers: {
                    tCell: {
                        url: 'images/towers/t-cell.png',
                        frames: 4,
                        frameSize: { width: 64, height: 64 }
                    },
                    bCell: {
                        url: 'images/towers/b-cell.png',
                        frames: 4,
                        frameSize: { width: 64, height: 64 }
                    },
                    macrophage: {
                        url: 'images/towers/macrophage.png',
                        frames: 4,
                        frameSize: { width: 64, height: 64 }
                    },
                    dendritic: {
                        url: 'images/towers/dendritic.png',
                        frames: 4,
                        frameSize: { width: 64, height: 64 }
                    }
                },
                enemies: {
                    // ... 敌人配置
                },
                ui: {
                    // ... UI配置
                }
            },
            audio: {
                bgm: 'audio/bgm.mp3',
                sfx: {
                    towerPlace: 'audio/sfx/tower_place.mp3',
                    virusDeath: 'audio/sfx/virus_death.mp3',
                    waveStart: 'audio/sfx/wave_start.mp3',
                    gameOver: 'audio/sfx/game_over.mp3'
                }
            }
        };
    }

    async loadAll(onProgress) {
        const total = this.getTotalResources();
        let loaded = 0;
        
        try {
            // 加载图片资源
            for (const category in this.config.images) {
                for (const key in this.config.images[category]) {
                    const res = this.config.images[category][key];
                    await this.loadImage(key, res.url);
                    loaded++;
                    onProgress?.(loaded, total);
                }
            }
            
            // 加载音频资源
            await this.loadAudio('bgm', this.config.audio.bgm);
            loaded++;
            onProgress?.(loaded, total);
            
            for (const key in this.config.audio.sfx) {
                await this.loadAudio(key, this.config.audio.sfx[key]);
                loaded++;
                onProgress?.(loaded, total);
            }
            
            return true;
        } catch (error) {
            console.error('资源加载失败:', error);
            return false;
        }
    }

    getTotalResources() {
        let total = 0;
        
        // 计算图片资源数量
        for (const category in this.config.images) {
            total += Object.keys(this.config.images[category]).length;
        }
        
        // 计算音频资源数量
        total += 1; // BGM
        total += Object.keys(this.config.audio.sfx).length;
        
        return total;
    }

    loadImage(key, url) {
        return new Promise((resolve, reject) => {
            const image = wx.createImage();
            image.onload = () => {
                this.resources.images.set(key, image);
                resolve();
            };
            image.onerror = () => reject(new Error(`Failed to load image: ${url}`));
            image.src = this.config.baseUrl + url;
        });
    }

    loadAudio(key, url) {
        return new Promise((resolve, reject) => {
            const audio = wx.createInnerAudioContext();
            audio.onCanplay(() => {
                this.resources.audio.set(key, audio);
                resolve();
            });
            audio.onError((err) => reject(err));
            audio.src = this.config.baseUrl + url;
        });
    }

    getImage(key) {
        return this.resources.images.get(key);
    }

    getAudio(key) {
        return this.resources.audio.get(key);
    }
}

export default ResourceManager;