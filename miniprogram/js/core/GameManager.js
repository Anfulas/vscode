export default class GameManager {
    constructor(config) {
        this.config = config
        this.canvas = wx.createCanvas()
        this.ctx = this.canvas.getContext('2d')
        
        // 设置画布尺寸
        this.canvas.width = config.canvas.width
        this.canvas.height = config.canvas.height
        
        // 游戏状态
        this.gameState = {
            score: 0,
            health: 100,
            resources: 1000,
            wave: 1
        }
        
        // 加载图片资源
        this.images = {}
        
        // 精灵图配置
        this.spriteConfig = {
            towers: {
                tCell: {
                    frameWidth: 64,
                    frameHeight: 64,
                    frames: 4,  // 4帧动画
                    animations: {
                        idle: [0, 1, 2, 3],
                        attack: [4, 5, 6, 7]
                    }
                },
                bCell: {
                    frameWidth: 64,
                    frameHeight: 64,
                    frames: 4,
                    animations: {
                        idle: [0, 1, 2, 3],
                        attack: [4, 5, 6, 7]
                    }
                },
                // ... 其他塔的配置
            },
            enemies: {
                virus: {
                    frameWidth: 48,
                    frameHeight: 48,
                    frames: 4,
                    animations: {
                        move: [0, 1, 2, 3],
                        attack: [4, 5, 6, 7]
                    }
                },
                // ... 其他敌人的配置
            }
        };
        
        this.loadImages()
        
        // 初始化触摸事件
        this.initTouchEvents()
    }

    loadImages() {
        // 加载背景图
        const bgImage = wx.createImage()
        bgImage.onload = () => {
            this.images.background = bgImage
            console.log('背景图片加载完成')
        }
        bgImage.src = 'images/background/bg_game.png'

        // 加载塔的精灵图
        const towerTypes = ['t_cell', 'b_cell', 'macrophage', 'dendritic']
        towerTypes.forEach(type => {
            const image = wx.createImage()
            image.onload = () => {
                this.images[`tower_${type}`] = image
                console.log(`${type} 塔图片加载完成`)
            }
            image.src = `images/towers/${type}.png`
        })

        // 加载敌人精灵图
        const enemyTypes = ['virus1', 'virus2', 'boss']
        enemyTypes.forEach(type => {
            const image = wx.createImage()
            image.onload = () => {
                this.images[`enemy_${type}`] = image
                console.log(`${type} 敌人图片加载完成`)
            }
            image.src = `images/enemies/${type}.png`
        })
    }

    init() {
        console.log('GameManager 初始化')
        this.startGameLoop()
    }

    startGameLoop() {
        const loop = () => {
            // 清空画布
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
            
            // 绘制背景
            this.drawBackground()
            
            // 绘制游戏界面
            this.drawGameUI()
            
            requestAnimationFrame(loop)
        }
        
        loop()
    }

    drawBackground() {
        if (this.images.background) {
            // 绘制背景图片，适应画布大小
            this.ctx.drawImage(
                this.images.background,
                0,
                0,
                this.canvas.width,
                this.canvas.height
            )
        } else {
            // 如果图片未加载完成，绘制一个纯色背景
            this.ctx.fillStyle = '#1a1a1a'
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)
        }
    }

    drawGameUI() {
        // 设置文字样式
        this.ctx.fillStyle = '#ffffff'
        this.ctx.font = '20px Arial'
        
        // 绘制顶部状态栏
        this.drawStatusBar()
        
        // 绘制底部塔防选择区域
        this.drawTowerSelection()
        
        // 绘制游戏区域网格（用于放置防御塔）
        this.drawGrid()
    }

    drawStatusBar() {
        // 绘制背景
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
        this.ctx.fillRect(0, 0, this.canvas.width, 60)
        
        // 绘制状态信息
        this.ctx.fillStyle = '#ffffff'
        this.ctx.font = '18px Arial'
        
        // 生命值
        this.ctx.fillText(`生命: ${this.gameState.health}`, 20, 35)
        
        // 资源
        this.ctx.fillText(`能量: ${this.gameState.resources}`, 150, 35)
        
        // 波次
        this.ctx.fillText(`波次: ${this.gameState.wave}/10`, 280, 35)
    }

    drawTowerSelection() {
        // 绘制底部选择栏背景
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
        this.ctx.fillRect(0, this.canvas.height - 100, this.canvas.width, 100)
        
        // 绘制塔的选择框
        const towers = ['T细胞', 'B细胞', '巨噬细胞', '树突状细胞']
        const boxWidth = 80
        const boxHeight = 80
        const startX = (this.canvas.width - (towers.length * boxWidth + (towers.length - 1) * 10)) / 2
        
        towers.forEach((tower, index) => {
            const x = startX + (boxWidth + 10) * index
            const y = this.canvas.height - 90
            
            // 绘制选择框
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'
            this.ctx.fillRect(x, y, boxWidth, boxHeight)
            
            // 绘制塔的名称
            this.ctx.fillStyle = '#ffffff'
            this.ctx.font = '14px Arial'
            this.ctx.textAlign = 'center'
            this.ctx.fillText(tower, x + boxWidth/2, y + boxHeight + 15)
        })
    }

    drawGrid() {
        // 绘制游戏区域网格
        const gridSize = 60
        const startY = 80 // 状态栏下方
        const endY = this.canvas.height - 120 // 选择栏上方
        
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'
        
        // 绘制横线
        for (let y = startY; y <= endY; y += gridSize) {
            this.ctx.beginPath()
            this.ctx.moveTo(0, y)
            this.ctx.lineTo(this.canvas.width, y)
            this.ctx.stroke()
        }
        
        // 绘制竖线
        for (let x = 0; x <= this.canvas.width; x += gridSize) {
            this.ctx.beginPath()
            this.ctx.moveTo(x, startY)
            this.ctx.lineTo(x, endY)
            this.ctx.stroke()
        }
    }

    initTouchEvents() {
        wx.onTouchStart(e => {
            const touch = e.touches[0]
            console.log('触摸位置:', touch.clientX, touch.clientY)
            // 这里后续添加触摸处理逻辑
        })
    }

    // 绘制精灵动画
    drawSprite(sprite, x, y, frameIndex) {
        const config = this.spriteConfig[sprite.type][sprite.name]
        const image = this.images[`${sprite.type}_${sprite.name}`]
        
        if (!image || !config) return

        this.ctx.drawImage(
            image,
            frameIndex * config.frameWidth, 0,  // 源图片裁剪位置
            config.frameWidth, config.frameHeight,  // 源图片裁剪大小
            x, y,  // 目标位置
            config.frameWidth, config.frameHeight  // 目标大小
        )
    }
}