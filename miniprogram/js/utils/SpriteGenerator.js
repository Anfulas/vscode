class SpriteGenerator {
    static generateTowerSprite(type) {
        const canvas = wx.createCanvas();
        const ctx = canvas.getContext('2d');
        canvas.width = 256; // 4帧 x 64像素
        canvas.height = 64;
        
        // 根据类型生成不同的塔样式
        switch(type) {
            case 'tCell':
                this.generateTCell(ctx);
                break;
            case 'bCell':
                this.generateBCell(ctx);
                break;
            case 'macrophage':
                this.generateMacrophage(ctx);
                break;
            case 'dendritic':
                this.generateDendritic(ctx);
                break;
        }
        
        return canvas;
    }

    static generateTCell(ctx) {
        // T细胞的4个动画帧
        const frames = 4;
        const size = 64;
        const colors = {
            base: '#4A90E2',
            highlight: '#5B9FE2',
            shadow: '#2171C7'
        };
        
        for (let i = 0; i < frames; i++) {
            const x = i * size;
            
            // 基础圆形
            ctx.beginPath();
            ctx.fillStyle = colors.base;
            ctx.arc(x + size/2, size/2, size/3, 0, Math.PI * 2);
            ctx.fill();
            
            // 添加细胞特征
            ctx.beginPath();
            ctx.fillStyle = colors.highlight;
            const angle = (i / frames) * Math.PI * 2;
            ctx.arc(
                x + size/2 + Math.cos(angle) * size/6,
                size/2 + Math.sin(angle) * size/6,
                size/6,
                0,
                Math.PI * 2
            );
            ctx.fill();
        }
    }
    
    // ... 其他塔的生成方法
} 