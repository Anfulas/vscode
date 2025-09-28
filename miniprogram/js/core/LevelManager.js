class LevelManager {
    constructor() {
        this.levels = [];
        this.currentLevel = 0;
        this.loadLevels();
    }

    loadLevels() {
        // 加载关卡配置
        this.levels = [
            {
                id: 1,
                name: "咽喉防线",
                map: "throat",
                waves: [
                    {
                        enemies: [
                            { type: "influenza", count: 10, interval: 2000 },
                            { type: "rhinovirus", count: 5, interval: 3000 }
                        ],
                        reward: 500
                    },
                    // 更多波次...
                ],
                paths: [
                    [
                        {x: 0, y: 200},
                        {x: 300, y: 200},
                        {x: 300, y: 400},
                        {x: 600, y: 400}
                    ]
                ],
                towerSlots: [
                    {x: 150, y: 150},
                    {x: 250, y: 250},
                    // 更多塔位...
                ],
                initialResources: {
                    ATP: 1000
                }
            },
            // 更多关卡...
        ];
    }

    getCurrentLevel() {
        return this.levels[this.currentLevel];
    }

    startLevel(levelId) {
        const level = this.levels.find(l => l.id === levelId);
        if (!level) return false;
        
        this.currentLevel = this.levels.indexOf(level);
        return level;
    }
}