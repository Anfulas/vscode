class WxManager {
    constructor() {
        this.isLoggedIn = false;
        this.userInfo = null;
        this.init();
    }

    async init() {
        // 初始化云开发
        wx.cloud.init({
            env: 'your-env-id'
        });
        
        // 登录
        await this.login();
    }

    async login() {
        try {
            const loginResult = await wx.login();
            this.isLoggedIn = true;
            return loginResult;
        } catch (e) {
            console.error('登录失败:', e);
            return null;
        }
    }

    // 分享功能
    shareGame(data = {}) {
        return wx.shareAppMessage({
            title: '细胞防线：病毒入侵',
            imageUrl: 'images/share.jpg',
            query: `scene=${data.scene || 'main'}`,
        });
    }

    // 排行榜
    async updateScore(score) {
        try {
            await wx.cloud.callFunction({
                name: 'updateLeaderboard',
                data: { score }
            });
        } catch (e) {
            console.error('更新分数失败:', e);
        }
    }

    // 获取好友排行榜
    async getFriendsRanking() {
        try {
            const result = await wx.cloud.callFunction({
                name: 'getFriendsRanking'
            });
            return result.data;
        } catch (e) {
            console.error('获取排行榜失败:', e);
            return [];
        }
    }
}