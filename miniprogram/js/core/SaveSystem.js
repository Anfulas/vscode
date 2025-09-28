class SaveSystem {
    constructor() {
        this.saveKey = 'cell_defense_save';
    }

    // 保存游戏数据
    saveGame(gameState) {
        try {
            const saveData = {
                playerProgress: {
                    level: gameState.level,
                    unlockedTowers: gameState.unlockedTowers,
                    resources: gameState.resources
                },
                achievements: gameState.achievements,
                timestamp: Date.now()
            };
            
            wx.setStorageSync(this.saveKey, JSON.stringify(saveData));
            return true;
        } catch (e) {
            console.error('保存失败:', e);
            return false;
        }
    }

    // 加载游戏数据
    loadGame() {
        try {
            const saveData = wx.getStorageSync(this.saveKey);
            return saveData ? JSON.parse(saveData) : null;
        } catch (e) {
            console.error('读取存档失败:', e);
            return null;
        }
    }

    // 云存档
    async syncToCloud(gameState) {
        try {
            const cloudID = await wx.cloud.uploadFile({
                cloudPath: `saves/${wx.getOpenId()}.json`,
                fileContent: JSON.stringify(gameState)
            });
            return cloudID;
        } catch (e) {
            console.error('云同步失败:', e);
            return null;
        }
    }
} 