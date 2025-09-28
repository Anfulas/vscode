class LoadingScene {
    constructor(game) {
        this.game = game;
        this.progress = 0;
        this.isLoaded = false;
        
        // 加载界面样式
        this.style = {
            barWidth: 200,
            barHeight: 10,
            barColor: '#4A90E2',
            textColor: '#ffffff',
            fontSize: 20
        };
    }

    draw(ctx) {
        const centerX = ctx.canvas.width / 2;
        const centerY = ctx.canvas.height / 2;
        
        // 绘制进度条背景
        ctx.fillStyle = '#333333';
        ctx.fillRect(
            centerX - this.style.barWidth / 2,
            centerY - this.style.barHeight / 2,
            this.style.barWidth,
            this.style.barHeight
        );
        
        // 绘制进度条
        ctx.fillStyle = this.style.barColor;
        ctx.fillRect(
            centerX - this.style.barWidth / 2,
            centerY - this.style.barHeight / 2,
            this.style.barWidth * (this.progress / 100),
            this.style.barHeight
        );
        
        // 绘制加载文本
        ctx.fillStyle = this.style.textColor;
        ctx.font = `${this.style.fontSize}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText(
            `加载中... ${Math.floor(this.progress)}%`,
            centerX,
            centerY + 30
        );
    }

    updateProgress(loaded, total) {
        this.progress = (loaded / total) * 100;
    }
}

export default LoadingScene; 