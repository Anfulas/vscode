class AudioManager {
    constructor() {
        this.sounds = {};
        this.music = null;
        this.isMuted = false;
        
        this.initSounds();
    }

    initSounds() {
        // 预加载音效
        this.loadSound('tower_place', 'audio/tower_place.mp3');
        this.loadSound('virus_death', 'audio/virus_death.mp3');
        this.loadSound('wave_start', 'audio/wave_start.mp3');
        this.loadSound('game_over', 'audio/game_over.mp3');
        
        // 背景音乐
        this.music = wx.createInnerAudioContext();
        this.music.loop = true;
        this.music.src = 'audio/bgm.mp3';
    }

    loadSound(id, src) {
        const sound = wx.createInnerAudioContext();
        sound.src = src;
        this.sounds[id] = sound;
    }

    playSound(id) {
        if (this.isMuted) return;
        
        const sound = this.sounds[id];
        if (sound) {
            sound.stop();
            sound.play();
        }
    }

    playMusic() {
        if (!this.isMuted) {
            this.music.play();
        }
    }

    stopMusic() {
        this.music.stop();
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.isMuted) {
            this.stopMusic();
        } else {
            this.playMusic();
        }
    }
}