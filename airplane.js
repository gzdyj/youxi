class AirplaneGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = 400;
        this.canvas.height = 600;
        
        this.player = {
            x: this.canvas.width / 2 - 25,
            y: this.canvas.height - 80,
            width: 50,
            height: 50,
            speed: 5,
            lives: 3
        };
        
        this.bullets = [];
        this.enemies = [];
        this.particles = [];
        this.score = 0;
        this.level = 1;
        this.gameOver = false;
        this.enemySpawnRate = 60;
        this.enemySpawnCounter = 0;
        this.bulletCooldown = 0;
        this.keys = {};
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.gameLoop();
    }
    
    bindEvents() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            if (e.key === ' ' && !this.gameOver) {
                e.preventDefault();
                this.shoot();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
        
        // 触摸控制（移动设备）
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (!this.gameOver) {
                this.shoot();
            }
        });
        
        document.getElementById('restart-btn').addEventListener('click', () => {
            this.restart();
        });
    }
    
    shoot() {
        if (this.bulletCooldown === 0) {
            this.bullets.push({
                x: this.player.x + this.player.width / 2 - 3,
                y: this.player.y,
                width: 6,
                height: 15,
                speed: 7
            });
            this.bulletCooldown = 10;
        }
    }
    
    spawnEnemy() {
        const types = [
            { width: 40, height: 40, speed: 2, health: 1, score: 10, color: '#ff0000' },
            { width: 50, height: 50, speed: 1.5, health: 2, score: 20, color: '#ff8800' },
            { width: 60, height: 60, speed: 1, health: 3, score: 30, color: '#ff00ff' }
        ];
        
        const type = Math.random() < 0.1 && this.level >= 3 ? types[2] :
                     Math.random() < 0.3 && this.level >= 2 ? types[1] : types[0];
        
        this.enemies.push({
            x: Math.random() * (this.canvas.width - type.width),
            y: -type.height,
            width: type.width,
            height: type.height,
            speed: type.speed + this.level * 0.2,
            health: type.health,
            maxHealth: type.health,
            score: type.score,
            color: type.color
        });
    }
    
    update() {
        if (this.gameOver) return;
        
        // 玩家移动
        if (this.keys['ArrowLeft'] && this.player.x > 0) {
            this.player.x -= this.player.speed;
        }
        if (this.keys['ArrowRight'] && this.player.x < this.canvas.width - this.player.width) {
            this.player.x += this.player.speed;
        }
        
        // 子弹冷却
        if (this.bulletCooldown > 0) {
            this.bulletCooldown--;
        }
        
        // 自动射击（按住空格）
        if (this.keys[' ']) {
            this.shoot();
        }
        
        // 更新子弹
        this.bullets = this.bullets.filter(bullet => {
            bullet.y -= bullet.speed;
            return bullet.y > -bullet.height;
        });
        
        // 生成敌人
        this.enemySpawnCounter++;
        if (this.enemySpawnCounter >= this.enemySpawnRate) {
            this.spawnEnemy();
            this.enemySpawnCounter = 0;
        }
        
        // 更新敌人
        this.enemies = this.enemies.filter(enemy => {
            enemy.y += enemy.speed;
            
            // 检测与玩家碰撞
            if (this.checkCollision(this.player, enemy)) {
                this.createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
                this.player.lives--;
                this.updateLives();
                if (this.player.lives <= 0) {
                    this.endGame();
                }
                return false;
            }
            
            return enemy.y < this.canvas.height;
        });
        
        // 检测子弹与敌人碰撞
        this.bullets.forEach((bullet, bulletIndex) => {
            this.enemies.forEach((enemy, enemyIndex) => {
                if (this.checkCollision(bullet, enemy)) {
                    enemy.health--;
                    if (enemy.health <= 0) {
                        this.score += enemy.score;
                        this.createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
                        this.enemies.splice(enemyIndex, 1);
                        this.updateScore();
                        this.checkLevelUp();
                    }
                    this.bullets.splice(bulletIndex, 1);
                }
            });
        });
        
        // 更新粒子效果
        this.particles = this.particles.filter(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life--;
            return particle.life > 0;
        });
    }
    
    checkCollision(obj1, obj2) {
        return obj1.x < obj2.x + obj2.width &&
               obj1.x + obj1.width > obj2.x &&
               obj1.y < obj2.y + obj2.height &&
               obj1.y + obj1.height > obj2.y;
    }
    
    createExplosion(x, y) {
        for (let i = 0; i < 20; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                life: 30,
                color: `hsl(${Math.random() * 60}, 100%, 50%)`
            });
        }
    }
    
    checkLevelUp() {
        const newLevel = Math.floor(this.score / 200) + 1;
        if (newLevel > this.level) {
            this.level = newLevel;
            document.getElementById('level').textContent = this.level;
            this.enemySpawnRate = Math.max(20, 60 - this.level * 5);
        }
    }
    
    updateScore() {
        document.getElementById('score').textContent = this.score;
    }
    
    updateLives() {
        const hearts = '❤️'.repeat(Math.max(0, this.player.lives));
        document.getElementById('lives').textContent = hearts || '💀';
    }
    
    draw() {
        // 清空画布
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制星空背景
        this.drawStars();
        
        // 绘制玩家
        if (!this.gameOver) {
            this.ctx.fillStyle = '#00ffff';
            this.ctx.beginPath();
            this.ctx.moveTo(this.player.x + this.player.width / 2, this.player.y);
            this.ctx.lineTo(this.player.x, this.player.y + this.player.height);
            this.ctx.lineTo(this.player.x + this.player.width, this.player.y + this.player.height);
            this.ctx.closePath();
            this.ctx.fill();
            
            // 飞机尾焰
            this.ctx.fillStyle = '#ff8800';
            this.ctx.fillRect(this.player.x + this.player.width / 2 - 5, this.player.y + this.player.height, 10, 15);
        }
        
        // 绘制子弹
        this.ctx.fillStyle = '#ffff00';
        this.bullets.forEach(bullet => {
            this.ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        });
        
        // 绘制敌人
        this.enemies.forEach(enemy => {
            this.ctx.fillStyle = enemy.color;
            this.ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
            
            // 血条
            if (enemy.health < enemy.maxHealth) {
                const barWidth = enemy.width;
                const barHeight = 5;
                const healthPercent = enemy.health / enemy.maxHealth;
                this.ctx.fillStyle = '#ff0000';
                this.ctx.fillRect(enemy.x, enemy.y - 10, barWidth, barHeight);
                this.ctx.fillStyle = '#00ff00';
                this.ctx.fillRect(enemy.x, enemy.y - 10, barWidth * healthPercent, barHeight);
            }
        });
        
        // 绘制粒子效果
        this.particles.forEach(particle => {
            this.ctx.fillStyle = particle.color;
            this.ctx.fillRect(particle.x, particle.y, 3, 3);
        });
    }
    
    drawStars() {
        this.ctx.fillStyle = '#fff';
        for (let i = 0; i < 100; i++) {
            const x = (i * 137.508) % this.canvas.width;
            const y = (i * 73 + Date.now() * 0.05) % this.canvas.height;
            this.ctx.fillRect(x, y, 1, 1);
        }
    }
    
    endGame() {
        this.gameOver = true;
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('game-over').style.display = 'block';
    }
    
    restart() {
        this.player = {
            x: this.canvas.width / 2 - 25,
            y: this.canvas.height - 80,
            width: 50,
            height: 50,
            speed: 5,
            lives: 3
        };
        
        this.bullets = [];
        this.enemies = [];
        this.particles = [];
        this.score = 0;
        this.level = 1;
        this.gameOver = false;
        this.enemySpawnRate = 60;
        this.enemySpawnCounter = 0;
        this.bulletCooldown = 0;
        
        document.getElementById('score').textContent = '0';
        document.getElementById('level').textContent = '1';
        document.getElementById('lives').textContent = '❤️❤️❤️';
        document.getElementById('game-over').style.display = 'none';
        
        this.updateLives();
        this.updateScore();
    }
    
    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// 初始化游戏
window.addEventListener('DOMContentLoaded', () => {
    new AirplaneGame();
});