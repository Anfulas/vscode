export const TOWER_TYPES = {
    T_CELL: 'tCell',
    B_CELL: 'bCell',
    MACROPHAGE: 'macrophage',
    DENDRITIC: 'dendritic'
};

export const TOWER_COSTS = {
    tCell: 100,
    bCell: 150,
    macrophage: 200,
    dendritic: 300
};

export const ENEMY_TYPES = {
    INFLUENZA: 'influenza',
    RHINOVIRUS: 'rhinovirus',
    CORONAVIRUS: 'coronavirus',
    HIV: 'hiv'
};

export const GAME_STATES = {
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    GAME_OVER: 'gameOver'
};

export const UPGRADE_PATHS = {
    T_CELL: {
        PATH1: {
            name: '杀伤性T细胞',
            effects: {
                attackPower: 1.5,
                splashRadius: 50
            }
        },
        PATH2: {
            name: '记忆T细胞',
            effects: {
                memoryBonus: true,
                damageMultiplier: 2
            }
        }
    },
    // ... 其他塔的升级路径
};

export const RESOURCES = {
    INITIAL_ATP: 1000,
    INITIAL_HEALTH: 100,
    WAVE_REWARD: 200
};
