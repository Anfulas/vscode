import GameManager from './core/GameManager'

export default class Main {
    constructor() {
        console.log('游戏初始化开始...')
        
        // 初始化游戏配置
        this.initConfig()
        
        // 创建游戏管理器
        this.gameManager = new GameManager(this.config)
        
        // 启动游戏
        this.gameManager.init()
        
        console.log('游戏初始化完成')
    }

    initConfig() {
        // 基础配置
        this.config = {
            canvas: {
                width: wx.getSystemInfoSync().windowWidth,
                height: wx.getSystemInfoSync().windowHeight
            },
            debug: true,
            frameRate: 60
        }
        
        console.log('游戏配置:', this.config)
    }
} 