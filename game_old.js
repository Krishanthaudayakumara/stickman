// Enhanced Stickman Fighter Game with Advanced Features
class EnhancedStickmanGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        // Game state
        this.gameState = 'loading'; // loading, menu, playing, paused, gameOver
        this.gameRunning = false;
        this.score = 0;
        this.wave = 1;
        this.startTime = 0;
        this.gameTime = 0;
        this.enemiesDefeated = 0;
        this.maxCombo = 0;
        this.currentCombo = 0;
        this.comboTimer = 0;
        
        // Input handling
        this.keys = {};
        this.lastKeys = {};
        
        // Game entities
        this.particles = [];
        this.damageTexts = [];
        this.powerUps = [];
        this.backgroundElements = [];
        this.enemies = [];
        
        // Camera and effects
        this.camera = { x: 0, y: 0, shake: 0 };
        this.screenEffects = [];
        
        // Ground level
        this.groundY = this.height - 50;
        
        // Sound system
        this.sounds = {
            punch: this.createSound(200, 0.1),
            kick: this.createSound(150, 0.2),
            special: this.createSound(100, 0.3),
            hurt: this.createSound(80, 0.15),
            powerup: this.createSound(300, 0.2)
        };
        
        this.init();
    }
    
    init() {
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupEventListeners();
                this.createBackgroundElements();
                this.showLoadingScreen();
                
                // Start main game loop
                this.gameLoop();
            });
        } else {
            this.setupEventListeners();
            this.createBackgroundElements();
            this.showLoadingScreen();
            
            // Start main game loop
            this.gameLoop();
        }
    }
    
    setupEventListeners() {
        // Keyboard events
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));
        
        // Menu buttons
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('restartBtn').addEventListener('click', () => this.restart());
        document.getElementById('mainMenuBtn').addEventListener('click', () => this.showMainMenu());
        
        // Controls panel toggle
        const controlsTab = document.getElementById('controlsTab');
        const controlsPanel = document.querySelector('.controls-panel');
        controlsTab.addEventListener('click', () => {
            controlsPanel.classList.toggle('expanded');
        });
        
        // Prevent context menu
        document.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    
    showLoadingScreen() {
        let progress = 0;
        const loadingInterval = setInterval(() => {
            progress += 5; // Increased from 2 to 5 for faster loading
            document.getElementById('loadingProgress').style.width = progress + '%';
            
            if (progress >= 100) {
                clearInterval(loadingInterval);
                setTimeout(() => {
                    document.getElementById('loadingScreen').style.display = 'none';
                    this.showMainMenu();
                }, 300); // Reduced from 500 to 300ms
            }
        }, 20); // Reduced from 30 to 20ms for faster updates
    }
    
    showMainMenu() {
        this.gameState = 'menu';
        document.getElementById('mainMenu').style.display = 'flex';
        document.getElementById('gameContainer').style.display = 'none';
        document.getElementById('gameOver').style.display = 'none';
    }
    
    startGame() {
        this.gameState = 'playing';
        this.gameRunning = true;
        this.startTime = Date.now();
        
        document.getElementById('mainMenu').style.display = 'none';
        document.getElementById('gameContainer').style.display = 'flex';
        
        this.resetGame();
        this.initializeEntities();
    }
    
    resetGame() {
        this.score = 0;
        this.wave = 1;
        this.enemiesDefeated = 0;
        this.maxCombo = 0;
        this.currentCombo = 0;
        this.comboTimer = 0;
        this.particles = [];
        this.damageTexts = [];
        this.powerUps = [];
        this.enemies = [];
        this.screenEffects = [];
        this.camera = { x: 0, y: 0, shake: 0 };
    }
    
    initializeEntities() {
        // Create player
        this.player = new EnhancedStickman(200, this.height - 150, 'player', this);
        
        // Create first enemy
        this.spawnEnemy();
        
        // Create some power-ups
        setTimeout(() => this.spawnPowerUp(), 10000);
    }
    
    spawnEnemy() {
        const enemyTypes = ['basic', 'fast', 'heavy', 'ninja'];
        const type = enemyTypes[Math.min(Math.floor(this.wave / 3), enemyTypes.length - 1)];
        const enemy = new EnhancedStickman(this.width - 200, this.height - 150, 'enemy', this, type);
        
        // Scale difficulty with wave
        enemy.health += this.wave * 10;
        enemy.maxHealth = enemy.health;
        enemy.attackDamage += this.wave * 2;
        
        this.enemies.push(enemy);
    }
    
    spawnPowerUp() {
        if (this.gameRunning && this.powerUps.length < 2) {
            const types = ['health', 'damage', 'speed', 'special', 'shield'];
            const type = types[Math.floor(Math.random() * types.length)];
            
            const powerUp = new PowerUp(
                Math.random() * (this.width - 100) + 50,
                this.height - 120,
                type
            );
            
            this.powerUps.push(powerUp);
        }
        
        // Schedule next power-up
        if (this.gameRunning) {
            setTimeout(() => this.spawnPowerUp(), 15000 + Math.random() * 10000);
        }
    }
    
    createBackgroundElements() {
        // Create animated background elements
        for (let i = 0; i < 20; i++) {
            this.backgroundElements.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height * 0.7,
                size: Math.random() * 3 + 1,
                speed: Math.random() * 0.5 + 0.1,
                color: `rgba(255, 255, 255, ${Math.random() * 0.3 + 0.1})`
            });
        }
    }
    
    handleKeyDown(e) {
        const key = e.key.toLowerCase();
        this.lastKeys[key] = this.keys[key] || false;
        this.keys[key] = true;
        
        // Prevent default for game keys
        if (['w', 'a', 's', 'd', ' ', 'shift', 'q', 'e', 'r'].includes(key)) {
            e.preventDefault();
        }
        
        // Menu navigation
        if (this.gameState === 'menu' && key === 'enter') {
            this.startGame();
        }
        
        // Pause functionality
        if (this.gameState === 'playing' && key === 'escape') {
            this.togglePause();
        }
    }
    
    handleKeyUp(e) {
        this.keys[e.key.toLowerCase()] = false;
    }
    
    togglePause() {
        this.gameRunning = !this.gameRunning;
        this.gameState = this.gameRunning ? 'playing' : 'paused';
    }
    
    update() {
        if (!this.gameRunning) return;
        
        // Update game time
        this.gameTime = Math.floor((Date.now() - this.startTime) / 1000);
        
        // Update player
        this.updatePlayer();
        
        // Update enemies
        this.enemies.forEach((enemy, index) => {
            this.updateEnemyAI(enemy);
            enemy.update(this.groundY);
            
            if (enemy.health <= 0) {
                this.onEnemyDefeated(index);
            }
        });
        
        // Update player
        this.player.update(this.groundY);
        
        // Check collisions
        this.checkCombat();
        this.checkPowerUpCollection();
        
        // Update game elements
        this.updateParticles();
        this.updateDamageTexts();
        this.updatePowerUps();
        this.updateScreenEffects();
        this.updateCamera();
        this.updateCombo();
        
        // Check game state
        this.checkGameOver();
        this.checkWaveCompletion();
        
        // Update UI
        this.updateUI();
    }
    
    updatePlayer() {
        const player = this.player;
        
        // Movement with enhanced controls
        if (this.keys['a']) {
            player.moveLeft();
        }
        if (this.keys['d']) {
            player.moveRight();
        }
        if (this.keys['w'] && (player.isGrounded || player.doubleJumpAvailable)) {
            player.jump();
        }
        if (this.keys['s'] && player.isGrounded) {
            player.crouch();
        }
        
        // Combat with combo system
        if (this.keyPressed(' ') && !player.isAttacking) {
            player.punch();
            this.playSound('punch');
        }
        if (this.keyPressed('shift') && !player.isAttacking) {
            player.kick();
            this.playSound('kick');
        }
        if (this.keyPressed('q') && !player.isAttacking && player.specialCooldown <= 0) {
            player.specialAttack();
            this.playSound('special');
        }
        if (this.keyPressed('e') && !player.isAttacking && player.ultimateCooldown <= 0) {
            player.ultimateAttack();
            this.createUltimateEffect(player.x, player.y);
        }
        if (this.keyPressed('r') && !player.isAttacking && player.dashCooldown <= 0) {
            player.dashAttack();
        }
    }
    
    keyPressed(key) {
        return this.keys[key] && !this.lastKeys[key];
    }
    
    updateEnemyAI(enemy) {
        const player = this.player;
        const distance = Math.abs(enemy.x - player.x);
        const verticalDistance = Math.abs(enemy.y - player.y);
        
        // Enhanced AI behavior based on enemy type
        switch (enemy.enemyType) {
            case 'fast':
                this.updateFastEnemyAI(enemy, distance, verticalDistance);
                break;
            case 'heavy':
                this.updateHeavyEnemyAI(enemy, distance, verticalDistance);
                break;
            case 'ninja':
                this.updateNinjaEnemyAI(enemy, distance, verticalDistance);
                break;
            default:
                this.updateBasicEnemyAI(enemy, distance, verticalDistance);
        }
    }
    
    updateBasicEnemyAI(enemy, distance, verticalDistance) {
        if (distance > 120) {
            // Move towards player
            if (enemy.x > this.player.x) {
                enemy.moveLeft();
            } else {
                enemy.moveRight();
            }
        } else if (distance < 100 && verticalDistance < 50 && !enemy.isAttacking) {
            // Attack when close
            const attackType = Math.random();
            if (attackType < 0.5) {
                enemy.punch();
            } else if (attackType < 0.8) {
                enemy.kick();
            } else if (enemy.specialCooldown <= 0) {
                enemy.specialAttack();
            }
        }
        
        // Random jump
        if (Math.random() < 0.008 && enemy.isGrounded) {
            enemy.jump();
        }
    }
    
    updateFastEnemyAI(enemy, distance, verticalDistance) {
        // Fast enemy - more aggressive movement and attacks
        enemy.speed = 6;
        
        if (distance > 80) {
            if (enemy.x > this.player.x) {
                enemy.moveLeft();
            } else {
                enemy.moveRight();
            }
            
            // Frequent jumping
            if (Math.random() < 0.015 && enemy.isGrounded) {
                enemy.jump();
            }
        } else if (distance < 120 && !enemy.isAttacking) {
            // Quick attacks
            if (Math.random() < 0.3) {
                enemy.punch();
            }
        }
    }
    
    updateHeavyEnemyAI(enemy, distance, verticalDistance) {
        // Heavy enemy - slower but powerful
        enemy.speed = 2;
        enemy.attackDamage = 25;
        
        if (distance > 100) {
            if (enemy.x > this.player.x) {
                enemy.moveLeft();
            } else {
                enemy.moveRight();
            }
        } else if (distance < 120 && !enemy.isAttacking) {
            // Powerful attacks
            const attackType = Math.random();
            if (attackType < 0.3) {
                enemy.kick();
            } else if (attackType < 0.6 && enemy.specialCooldown <= 0) {
                enemy.specialAttack();
            }
        }
    }
    
    updateNinjaEnemyAI(enemy, distance, verticalDistance) {
        // Ninja enemy - teleports and special moves
        if (distance > 200 && Math.random() < 0.02) {
            // Teleport closer
            enemy.x = this.player.x + (Math.random() - 0.5) * 150;
            this.createTeleportEffect(enemy.x, enemy.y);
        } else if (distance < 80 && !enemy.isAttacking) {
            if (Math.random() < 0.4 && enemy.specialCooldown <= 0) {
                enemy.specialAttack();
            }
        }
    }
    
    checkCombat() {
        this.enemies.forEach(enemy => {
            const distance = Math.abs(this.player.x - enemy.x);
            const verticalDistance = Math.abs(this.player.y - enemy.y);
            
            // Player attacks enemy
            if (this.player.isAttacking && distance < this.player.attackRange && 
                !this.player.hasHit && verticalDistance < 50) {
                
                let damage = this.player.attackDamage;
                let effectColor = '#42a5f5';
                let particleCount = 8;
                
                // Calculate damage based on attack type
                switch (this.player.currentAttack) {
                    case 'special':
                        damage *= 2;
                        effectColor = '#ff6b6b';
                        particleCount = 15;
                        break;
                    case 'ultimate':
                        damage *= 3;
                        effectColor = '#ffeb3b';
                        particleCount = 25;
                        break;
                    case 'kick':
                        damage *= 1.5;
                        effectColor = '#ffa726';
                        particleCount = 12;
                        break;
                    case 'dash':
                        damage *= 1.8;
                        effectColor = '#9c27b0';
                        particleCount = 18;
                        break;
                }
                
                // Apply combo multiplier
                if (this.currentCombo > 0) {
                    damage *= (1 + this.currentCombo * 0.1);
                }
                
                enemy.takeDamage(damage);
                this.player.hasHit = true;
                this.score += Math.floor(damage * 10 * (1 + this.currentCombo * 0.2));
                
                // Update combo
                this.currentCombo++;
                this.comboTimer = 180; // 3 seconds
                this.maxCombo = Math.max(this.maxCombo, this.currentCombo);
                
                // Effects
                this.createParticles(enemy.x, enemy.y, effectColor, particleCount);
                this.createDamageText(enemy.x, enemy.y - 50, Math.floor(damage));
                
                if (this.currentCombo > 1) {
                    this.createComboText(enemy.x, enemy.y - 80, this.currentCombo);
                }
                
                this.screenShake(damage / 10);
                this.playSound('hurt');
            }
            
            // Enemy attacks player
            if (enemy.isAttacking && distance < enemy.attackRange && 
                !enemy.hasHit && verticalDistance < 50) {
                
                let damage = enemy.attackDamage;
                
                if (enemy.currentAttack === 'special') {
                    damage *= 2;
                } else if (enemy.currentAttack === 'kick') {
                    damage *= 1.5;
                }
                
                this.player.takeDamage(damage);
                enemy.hasHit = true;
                
                this.createParticles(this.player.x, this.player.y, '#ff6b6b', 10);
                this.createDamageText(this.player.x, this.player.y - 50, Math.floor(damage));
                this.screenShake(damage / 8);
                
                // Break combo
                this.currentCombo = 0;
                this.comboTimer = 0;
            }
        });
    }
    
    checkPowerUpCollection() {
        this.powerUps.forEach((powerUp, index) => {
            const distance = Math.abs(this.player.x - powerUp.x);
            if (distance < 40 && Math.abs(this.player.y - powerUp.y) < 40) {
                this.collectPowerUp(powerUp, index);
            }
        });
    }
    
    collectPowerUp(powerUp, index) {
        switch (powerUp.type) {
            case 'health':
                this.player.health = Math.min(this.player.maxHealth, this.player.health + 30);
                break;
            case 'damage':
                this.player.attackDamage += 5;
                this.player.powerUpDuration = 600; // 10 seconds
                break;
            case 'speed':
                this.player.speed += 2;
                this.player.speedBoostDuration = 600;
                break;
            case 'special':
                this.player.specialCooldown = 0;
                this.player.ultimateCooldown = Math.max(0, this.player.ultimateCooldown - 300);
                break;
            case 'shield':
                this.player.shield = 50;
                break;
        }
        
        this.createParticles(powerUp.x, powerUp.y, '#ffeb3b', 20);
        this.playSound('powerup');
        this.powerUps.splice(index, 1);
        this.score += 500;
    }
    
    onEnemyDefeated(index) {
        const enemy = this.enemies[index];
        
        // Award points
        this.score += 1000 + (this.wave * 100);
        this.enemiesDefeated++;
        
        // Create defeat effect
        this.createParticles(enemy.x, enemy.y, '#4caf50', 30);
        this.createDamageText(enemy.x, enemy.y, 'DEFEATED!');
        
        // Remove enemy
        this.enemies.splice(index, 1);
        
        // Chance to drop power-up
        if (Math.random() < 0.3) {
            const types = ['health', 'damage', 'speed', 'special'];
            const type = types[Math.floor(Math.random() * types.length)];
            const powerUp = new PowerUp(enemy.x, enemy.y, type);
            this.powerUps.push(powerUp);
        }
    }
    
    checkWaveCompletion() {
        if (this.enemies.length === 0) {
            this.wave++;
            
            // Spawn new enemies based on wave
            const enemyCount = Math.min(1 + Math.floor(this.wave / 3), 3);
            for (let i = 0; i < enemyCount; i++) {
                setTimeout(() => this.spawnEnemy(), i * 1000);
            }
            
            // Wave completion bonus
            this.score += this.wave * 500;
            this.createDamageText(this.width / 2, this.height / 2, `WAVE ${this.wave}!`);
        }
    }
    
    updateCombo() {
        if (this.comboTimer > 0) {
            this.comboTimer--;
        } else if (this.currentCombo > 0) {
            this.currentCombo = 0;
        }
    }
    
    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            particle.update();
            
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }
    
    updateDamageTexts() {
        for (let i = this.damageTexts.length - 1; i >= 0; i--) {
            const text = this.damageTexts[i];
            text.y += text.vy;
            text.life--;
            
            if (text.life <= 0) {
                this.damageTexts.splice(i, 1);
            }
        }
    }
    
    updatePowerUps() {
        this.powerUps.forEach(powerUp => {
            powerUp.update();
        });
    }
    
    updateScreenEffects() {
        for (let i = this.screenEffects.length - 1; i >= 0; i--) {
            const effect = this.screenEffects[i];
            effect.life--;
            
            if (effect.life <= 0) {
                this.screenEffects.splice(i, 1);
            }
        }
    }
    
    updateCamera() {
        // Camera shake
        if (this.camera.shake > 0) {
            this.camera.x = (Math.random() - 0.5) * this.camera.shake;
            this.camera.y = (Math.random() - 0.5) * this.camera.shake;
            this.camera.shake *= 0.9;
            
            if (this.camera.shake < 0.1) {
                this.camera.shake = 0;
                this.camera.x = 0;
                this.camera.y = 0;
            }
        }
    }
    
    createParticles(x, y, color, count) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, color));
        }
    }
    
    createDamageText(x, y, text) {
        this.damageTexts.push({
            x: x,
            y: y,
            text: text,
            life: 90,
            vy: -2,
            scale: 1
        });
    }
    
    createComboText(x, y, combo) {
        this.damageTexts.push({
            x: x,
            y: y,
            text: `${combo}x COMBO!`,
            life: 120,
            vy: -1,
            scale: 1.5,
            color: '#ffeb3b'
        });
    }
    
    createTeleportEffect(x, y) {
        for (let i = 0; i < 20; i++) {
            this.particles.push(new Particle(x, y, '#9c27b0', {
                size: 8,
                life: 60,
                vx: (Math.random() - 0.5) * 15,
                vy: (Math.random() - 0.5) * 15
            }));
        }
    }
    
    createUltimateEffect(x, y) {
        // Create massive effect for ultimate attack
        for (let i = 0; i < 50; i++) {
            this.particles.push(new Particle(x, y, '#ffeb3b', {
                size: 12,
                life: 80,
                vx: Math.cos(i * 0.126) * 20,
                vy: Math.sin(i * 0.126) * 20
            }));
        }
        
        this.screenShake(15);
    }
    
    screenShake(intensity = 5) {
        this.camera.shake = Math.max(this.camera.shake, intensity);
    }
    
    createSound(frequency, duration) {
        // Simple procedural sound generation
        return { frequency, duration };
    }
    
    playSound(soundName) {
        if (this.sounds[soundName]) {
            // In a full implementation, this would play actual audio
            console.log(`Playing sound: ${soundName}`);
        }
    }
    
    checkGameOver() {
        if (this.player.health <= 0) {
            this.gameRunning = false;
            this.gameState = 'gameOver';
            this.showGameOver(false);
        }
    }
    
    showGameOver(victory = false) {
        const gameOverText = victory ? 'VICTORY!' : 'GAME OVER!';
        document.getElementById('gameOverText').textContent = gameOverText;
        document.getElementById('finalScore').textContent = this.score.toLocaleString();
        document.getElementById('enemiesDefeated').textContent = this.enemiesDefeated;
        document.getElementById('maxCombo').textContent = this.maxCombo;
        document.getElementById('timeSurvived').textContent = this.formatTime(this.gameTime);
        document.getElementById('gameOver').style.display = 'block';
    }
    
    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    
    updateUI() {
        // Update health bars
        const playerHealthPercent = (this.player.health / this.player.maxHealth) * 100;
        document.getElementById('playerHealth').style.width = playerHealthPercent + '%';
        document.getElementById('playerHealthText').textContent = Math.ceil(this.player.health);
        
        if (this.enemies.length > 0) {
            const enemy = this.enemies[0];
            const enemyHealthPercent = (enemy.health / enemy.maxHealth) * 100;
            document.getElementById('enemyHealth').style.width = enemyHealthPercent + '%';
            document.getElementById('enemyHealthText').textContent = Math.ceil(enemy.health);
            document.getElementById('enemyType').textContent = enemy.enemyType.toUpperCase();
        }
        
        // Update score and stats
        document.getElementById('score').textContent = this.score.toLocaleString();
        document.getElementById('wave').textContent = this.wave;
        document.getElementById('timeValue').textContent = this.formatTime(this.gameTime);
        document.getElementById('comboCount').textContent = this.currentCombo;
        
        // Update ability cooldowns
        this.updateAbilityUI('punchCooldown', 0);
        this.updateAbilityUI('kickCooldown', 0);
        this.updateAbilityUI('specialCooldown', this.player.specialCooldown);
        this.updateAbilityUI('ultimateCooldown', this.player.ultimateCooldown);
        
        // Update power-ups display
        this.updatePowerUpsDisplay();
    }
    
    updateAbilityUI(elementId, cooldown) {
        const element = document.getElementById(elementId);
        if (cooldown > 0) {
            element.style.display = 'flex';
            element.textContent = Math.ceil(cooldown / 60);
            element.style.transform = `scaleY(${cooldown / 300})`;
        } else {
            element.style.display = 'none';
        }
    }
    
    updatePowerUpsDisplay() {
        const display = document.getElementById('powerupsDisplay');
        display.innerHTML = '';
        
        if (this.player.powerUpDuration > 0) {
            display.innerHTML += '<div class="powerup-item">💪 DAMAGE BOOST</div>';
        }
        if (this.player.speedBoostDuration > 0) {
            display.innerHTML += '<div class="powerup-item">⚡ SPEED BOOST</div>';
        }
        if (this.player.shield > 0) {
            display.innerHTML += `<div class="powerup-item">🛡️ SHIELD: ${Math.ceil(this.player.shield)}</div>`;
        }
    }
    
    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Apply camera transform
        this.ctx.save();
        this.ctx.translate(this.camera.x, this.camera.y);
        
        // Draw background
        this.drawBackground();
        
        // Draw ground
        this.drawGround();
        
        // Draw entities
        this.player.draw(this.ctx);
        this.enemies.forEach(enemy => enemy.draw(this.ctx));
        
        // Draw power-ups
        this.powerUps.forEach(powerUp => powerUp.draw(this.ctx));
        
        // Draw particles
        this.drawParticles();
        
        // Draw damage texts
        this.drawDamageTexts();
        
        // Restore camera transform
        this.ctx.restore();
    }
    
    drawBackground() {
        // Animated background elements
        this.backgroundElements.forEach(element => {
            element.x += element.speed;
            if (element.x > this.width) {
                element.x = -10;
            }
            
            this.ctx.fillStyle = element.color;
            this.ctx.beginPath();
            this.ctx.arc(element.x, element.y, element.size, 0, Math.PI * 2);
            this.ctx.fill();
        });
        
        // Draw clouds
        this.drawClouds();
    }
    
    drawClouds() {
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        
        // Animated clouds
        const cloudOffset = (Date.now() * 0.01) % (this.width + 200);
        
        for (let i = 0; i < 3; i++) {
            const x = cloudOffset + i * 300 - 200;
            const y = 50 + i * 30;
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, 30, 0, Math.PI * 2);
            this.ctx.arc(x + 25, y, 35, 0, Math.PI * 2);
            this.ctx.arc(x + 50, y, 30, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }
    
    drawGround() {
        // Enhanced ground with texture
        const gradient = this.ctx.createLinearGradient(0, this.groundY, 0, this.height);
        gradient.addColorStop(0, '#228B22');
        gradient.addColorStop(0.3, '#32CD32');
        gradient.addColorStop(1, '#006400');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, this.groundY, this.width, this.height - this.groundY);
        
        // Draw grass texture
        this.ctx.strokeStyle = '#90EE90';
        this.ctx.lineWidth = 2;
        
        for (let i = 0; i < this.width; i += 15) {
            const grassHeight = Math.sin(i * 0.02) * 5 + 8;
            this.ctx.beginPath();
            this.ctx.moveTo(i, this.groundY);
            this.ctx.lineTo(i + Math.random() * 4 - 2, this.groundY - grassHeight);
            this.ctx.stroke();
        }
    }
    
    drawParticles() {
        this.particles.forEach(particle => {
            particle.draw(this.ctx);
        });
    }
    
    drawDamageTexts() {
        this.damageTexts.forEach(text => {
            const alpha = text.life / 90;
            this.ctx.save();
            this.ctx.globalAlpha = alpha;
            
            const color = text.color || '#ff6b6b';
            const size = 24 * (text.scale || 1);
            
            this.ctx.fillStyle = color;
            this.ctx.font = `bold ${size}px Orbitron`;
            this.ctx.textAlign = 'center';
            this.ctx.strokeStyle = '#000';
            this.ctx.lineWidth = 3;
            this.ctx.strokeText(text.text, text.x, text.y);
            this.ctx.fillText(text.text, text.x, text.y);
            
            this.ctx.restore();
        });
    }
    
    gameLoop() {
        // Update last frame key states
        this.lastKeys = { ...this.keys };
        
        if (this.gameState === 'playing') {
            this.update();
        }
        
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
    
    restart() {
        document.getElementById('gameOver').style.display = 'none';
        this.startGame();
    }
}
    
    handleKeyDown(e) {
        this.keys[e.key.toLowerCase()] = true;
        
        // Prevent default for game keys
        if (['w', 'a', 's', 'd', ' ', 'shift', 'q'].includes(e.key.toLowerCase())) {
            e.preventDefault();
        }
    }
    
    handleKeyUp(e) {
        this.keys[e.key.toLowerCase()] = false;
    }
    
    update() {
        if (!this.gameRunning) return;
        
        // Update player
        this.updatePlayer();
        
        // Update enemy AI
        this.updateEnemyAI();
        
        // Update entities
        this.player.update(this.groundY);
        this.enemy.update(this.groundY);
        
        // Check collisions
        this.checkCombat();
        
        // Update particles and effects
        this.updateParticles();
        this.updateDamageTexts();
        
        // Check game over
        this.checkGameOver();
        
        // Update UI
        this.updateUI();
    }
    
    updatePlayer() {
        const player = this.player;
        
        // Movement
        if (this.keys['a']) {
            player.moveLeft();
        }
        if (this.keys['d']) {
            player.moveRight();
        }
        if (this.keys['w'] && player.isGrounded) {
            player.jump();
        }
        
        // Combat
        if (this.keys[' '] && !player.isAttacking) {
            player.punch();
        }
        if (this.keys['shift'] && !player.isAttacking) {
            player.kick();
        }
        if (this.keys['q'] && !player.isAttacking && player.specialCooldown <= 0) {
            player.specialAttack();
            this.createSpecialEffect(player.x, player.y);
        }
    }
    
    updateEnemyAI() {
        const enemy = this.enemy;
        const player = this.player;
        const distance = Math.abs(enemy.x - player.x);
        
        // Simple AI behavior
        if (distance > 100) {
            // Move towards player
            if (enemy.x > player.x) {
                enemy.moveLeft();
            } else {
                enemy.moveRight();
            }
        } else if (distance < 80 && !enemy.isAttacking) {
            // Attack when close
            const attackType = Math.random();
            if (attackType < 0.4) {
                enemy.punch();
            } else if (attackType < 0.7) {
                enemy.kick();
            } else if (enemy.specialCooldown <= 0) {
                enemy.specialAttack();
                this.createSpecialEffect(enemy.x, enemy.y);
            }
        }
        
        // Random jump
        if (Math.random() < 0.005 && enemy.isGrounded) {
            enemy.jump();
        }
    }
    
    checkCombat() {
        const distance = Math.abs(this.player.x - this.enemy.x);
        
        // Player attacks enemy
        if (this.player.isAttacking && distance < this.player.attackRange && 
            !this.player.hasHit && Math.abs(this.player.y - this.enemy.y) < 50) {
            
            let damage = this.player.attackDamage;
            if (this.player.currentAttack === 'special') {
                damage *= 2;
                this.createParticles(this.enemy.x, this.enemy.y, '#ff6b6b', 15);
            } else if (this.player.currentAttack === 'kick') {
                damage *= 1.5;
                this.createParticles(this.enemy.x, this.enemy.y, '#ffa726', 10);
            } else {
                this.createParticles(this.enemy.x, this.enemy.y, '#42a5f5', 8);
            }
            
            this.enemy.takeDamage(damage);
            this.player.hasHit = true;
            this.score += damage * 10;
            this.createDamageText(this.enemy.x, this.enemy.y - 50, damage);
            
            // Screen shake effect
            this.screenShake();
        }
        
        // Enemy attacks player
        if (this.enemy.isAttacking && distance < this.enemy.attackRange && 
            !this.enemy.hasHit && Math.abs(this.player.y - this.enemy.y) < 50) {
            
            let damage = this.enemy.attackDamage;
            if (this.enemy.currentAttack === 'special') {
                damage *= 2;
                this.createParticles(this.player.x, this.player.y, '#ff6b6b', 15);
            } else if (this.enemy.currentAttack === 'kick') {
                damage *= 1.5;
                this.createParticles(this.player.x, this.player.y, '#ffa726', 10);
            } else {
                this.createParticles(this.player.x, this.player.y, '#42a5f5', 8);
            }
            
            this.player.takeDamage(damage);
            this.enemy.hasHit = true;
            this.createDamageText(this.player.x, this.player.y - 50, damage);
            
            // Screen shake effect
            this.screenShake();
        }
    }
    
    createParticles(x, y, color, count) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: x + (Math.random() - 0.5) * 40,
                y: y + (Math.random() - 0.5) * 40,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                color: color,
                life: 30,
                maxLife: 30,
                size: Math.random() * 6 + 2
            });
        }
    }
    
    createDamageText(x, y, damage) {
        this.damageTexts.push({
            x: x,
            y: y,
            damage: Math.round(damage),
            life: 60,
            vy: -2
        });
    }
    
    createSpecialEffect(x, y) {
        // Create a powerful visual effect for special attacks
        for (let i = 0; i < 20; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(i * 0.314) * 8,
                vy: Math.sin(i * 0.314) * 8,
                color: '#ffeb3b',
                life: 40,
                maxLife: 40,
                size: 8
            });
        }
    }
    
    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vx *= 0.99;
            particle.vy *= 0.99;
            particle.life--;
            
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }
    
    updateDamageTexts() {
        for (let i = this.damageTexts.length - 1; i >= 0; i--) {
            const text = this.damageTexts[i];
            text.y += text.vy;
            text.life--;
            
            if (text.life <= 0) {
                this.damageTexts.splice(i, 1);
            }
        }
    }
    
    screenShake() {
        const originalTransform = this.ctx.getTransform();
        setTimeout(() => {
            this.ctx.setTransform(originalTransform);
        }, 100);
    }
    
    checkGameOver() {
        if (this.player.health <= 0) {
            this.gameRunning = false;
            document.getElementById('gameOverText').textContent = 'You Lost! Try Again!';
            document.getElementById('gameOver').style.display = 'block';
        } else if (this.enemy.health <= 0) {
            // Spawn new enemy
            this.enemy = new Stickman(this.width - 200, this.height - 150, 'enemy');
            this.enemy.health += this.score / 1000; // Increase difficulty
            this.enemy.maxHealth = this.enemy.health;
            this.score += 1000;
        }
    }
    
    updateUI() {
        // Update health bars
        const playerHealthPercent = (this.player.health / this.player.maxHealth) * 100;
        const enemyHealthPercent = (this.enemy.health / this.enemy.maxHealth) * 100;
        
        document.getElementById('playerHealth').style.width = playerHealthPercent + '%';
        document.getElementById('enemyHealth').style.width = enemyHealthPercent + '%';
        document.getElementById('score').textContent = this.score;
    }
    
    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Draw ground
        this.drawGround();
        
        // Draw entities
        this.player.draw(this.ctx);
        this.enemy.draw(this.ctx);
        
        // Draw particles
        this.drawParticles();
        
        // Draw damage texts
        this.drawDamageTexts();
    }
    
    drawGround() {
        // Draw grass texture
        this.ctx.fillStyle = '#228B22';
        this.ctx.fillRect(0, this.groundY, this.width, this.height - this.groundY);
        
        // Draw grass blades
        this.ctx.strokeStyle = '#32CD32';
        this.ctx.lineWidth = 2;
        for (let i = 0; i < this.width; i += 20) {
            this.ctx.beginPath();
            this.ctx.moveTo(i, this.groundY);
            this.ctx.lineTo(i + Math.random() * 4 - 2, this.groundY - Math.random() * 10);
            this.ctx.stroke();
        }
    }
    
    drawParticles() {
        this.particles.forEach(particle => {
            const alpha = particle.life / particle.maxLife;
            this.ctx.save();
            this.ctx.globalAlpha = alpha;
            this.ctx.fillStyle = particle.color;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });
    }
    
    drawDamageTexts() {
        this.damageTexts.forEach(text => {
            const alpha = text.life / 60;
            this.ctx.save();
            this.ctx.globalAlpha = alpha;
            this.ctx.fillStyle = '#ff0000';
            this.ctx.font = 'bold 24px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.strokeStyle = '#000';
            this.ctx.lineWidth = 3;
            this.ctx.strokeText(`-${text.damage}`, text.x, text.y);
            this.ctx.fillText(`-${text.damage}`, text.x, text.y);
            this.ctx.restore();
        });
    }
    
    gameLoop() {
        this.update();
        this.render();
        requestAnimationFrame(this.gameLoop);
    }
    
    restart() {
        this.gameRunning = true;
        this.score = 0;
        this.particles = [];
        this.damageTexts = [];
        this.player = new Stickman(200, this.height - 150, 'player');
        this.enemy = new Stickman(this.width - 200, this.height - 150, 'enemy');
        document.getElementById('gameOver').style.display = 'none';
    }
}

class Stickman {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        
        // Physics
        this.vx = 0;
        this.vy = 0;
        this.width = 40;
        this.height = 80;
        this.isGrounded = false;
        
        // Combat stats
        this.health = 100;
        this.maxHealth = 100;
        this.attackDamage = 15;
        this.attackRange = 60;
        this.speed = 4;
        
        // Animation and combat state
        this.isAttacking = false;
        this.attackTimer = 0;
        this.currentAttack = '';
        this.hasHit = false;
        this.specialCooldown = 0;
        
        // Animation
        this.animationFrame = 0;
        this.animationSpeed = 0.2;
        this.facing = type === 'player' ? 1 : -1; // 1 for right, -1 for left
    }
    
    update(groundY) {
        // Update timers
        this.attackTimer--;
        this.specialCooldown--;
        
        if (this.attackTimer <= 0) {
            this.isAttacking = false;
            this.hasHit = false;
            this.currentAttack = '';
        }
        
        // Apply gravity
        this.vy += 0.8;
        
        // Update position
        this.x += this.vx;
        this.y += this.vy;
        
        // Apply friction
        this.vx *= 0.85;
        
        // Ground collision
        if (this.y + this.height >= groundY) {
            this.y = groundY - this.height;
            this.vy = 0;
            this.isGrounded = true;
        } else {
            this.isGrounded = false;
        }
        
        // Keep within screen bounds
        this.x = Math.max(20, Math.min(this.x, 1180 - this.width));
        
        // Update animation
        this.animationFrame += this.animationSpeed;
    }
    
    moveLeft() {
        this.vx = -this.speed;
        this.facing = -1;
    }
    
    moveRight() {
        this.vx = this.speed;
        this.facing = 1;
    }
    
    jump() {
        if (this.isGrounded) {
            this.vy = -15;
            this.isGrounded = false;
        }
    }
    
    punch() {
        this.isAttacking = true;
        this.attackTimer = 20;
        this.currentAttack = 'punch';
        this.hasHit = false;
    }
    
    kick() {
        this.isAttacking = true;
        this.attackTimer = 25;
        this.currentAttack = 'kick';
        this.hasHit = false;
    }
    
    specialAttack() {
        this.isAttacking = true;
        this.attackTimer = 30;
        this.currentAttack = 'special';
        this.hasHit = false;
        this.specialCooldown = 180; // 3 seconds at 60 FPS
    }
    
    takeDamage(damage) {
        this.health -= damage;
        this.health = Math.max(0, this.health);
        
        // Knockback effect
        this.vx += this.facing * -5;
    }
    
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width/2, this.y);
        
        // Flip for facing direction
        if (this.facing === -1) {
            ctx.scale(-1, 1);
        }
        
        // Draw shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.ellipse(0, this.height + 5, this.width/2, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Body color based on type
        const bodyColor = this.type === 'player' ? '#2196f3' : '#f44336';
        const limbColor = this.type === 'player' ? '#1976d2' : '#d32f2f';
        
        ctx.strokeStyle = bodyColor;
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        
        // Head
        ctx.beginPath();
        ctx.arc(0, 10, 12, 0, Math.PI * 2);
        ctx.stroke();
        
        // Body
        ctx.beginPath();
        ctx.moveTo(0, 22);
        ctx.lineTo(0, 55);
        ctx.stroke();
        
        // Arms
        let armOffset = this.isAttacking ? 15 : Math.sin(this.animationFrame) * 5;
        if (this.currentAttack === 'punch') {
            armOffset = 25;
        } else if (this.currentAttack === 'special') {
            armOffset = 30;
        }
        
        ctx.strokeStyle = limbColor;
        ctx.lineWidth = 4;
        
        // Left arm
        ctx.beginPath();
        ctx.moveTo(0, 30);
        ctx.lineTo(-15, 35 + armOffset);
        ctx.lineTo(-20, 45 + armOffset);
        ctx.stroke();
        
        // Right arm
        ctx.beginPath();
        ctx.moveTo(0, 30);
        ctx.lineTo(15, 35 - armOffset);
        ctx.lineTo(20, 45 - armOffset);
        ctx.stroke();
        
        // Legs
        let legOffset = this.isGrounded ? Math.sin(this.animationFrame * 2) * 3 : 0;
        if (this.currentAttack === 'kick') {
            legOffset = 20;
        }
        
        // Left leg
        ctx.beginPath();
        ctx.moveTo(0, 55);
        ctx.lineTo(-8, 65 + legOffset);
        ctx.lineTo(-10, 78);
        ctx.stroke();
        
        // Right leg
        ctx.beginPath();
        ctx.moveTo(0, 55);
        ctx.lineTo(8, 65 - legOffset);
        ctx.lineTo(10, 78);
        ctx.stroke();
        
        // Attack effects
        if (this.isAttacking) {
            ctx.strokeStyle = '#ffeb3b';
            ctx.lineWidth = 3;
            
            if (this.currentAttack === 'punch') {
                ctx.beginPath();
                ctx.arc(25, 40, 15, 0, Math.PI * 2);
                ctx.stroke();
            } else if (this.currentAttack === 'kick') {
                ctx.beginPath();
                ctx.arc(15, 65, 18, 0, Math.PI * 2);
                ctx.stroke();
            } else if (this.currentAttack === 'special') {
                // Draw energy aura
                ctx.strokeStyle = '#ff6b6b';
                ctx.lineWidth = 2;
                for (let i = 0; i < 3; i++) {
                    ctx.beginPath();
                    ctx.arc(0, 40, 25 + i * 8, 0, Math.PI * 2);
                    ctx.stroke();
                }
            }
        }
        
        ctx.restore();
    }
}

// Enhanced Stickman Character Class
class EnhancedStickman {
    constructor(x, y, type, game, enemyType = 'basic') {
        this.x = x;
        this.y = y;
        this.type = type;
        this.game = game;
        this.enemyType = enemyType;
        
        // Physics
        this.vx = 0;
        this.vy = 0;
        this.width = 40;
        this.height = 80;
        this.isGrounded = false;
        this.doubleJumpAvailable = true;
        
        // Combat stats
        this.health = 100;
        this.maxHealth = 100;
        this.attackDamage = 15;
        this.attackRange = 60;
        this.speed = 4;
        this.shield = 0;
        
        // Animation and combat state
        this.isAttacking = false;
        this.isCrouching = false;
        this.attackTimer = 0;
        this.currentAttack = '';
        this.hasHit = false;
        
        // Cooldowns
        this.specialCooldown = 0;
        this.ultimateCooldown = 0;
        this.dashCooldown = 0;
        
        // Power-up effects
        this.powerUpDuration = 0;
        this.speedBoostDuration = 0;
        
        // Animation
        this.animationFrame = 0;
        this.animationSpeed = 0.2;
        this.facing = type === 'player' ? 1 : -1;
        
        // Combat effects
        this.hitFlash = 0;
        this.invulnerable = 0;
        
        // Set enemy-specific properties
        this.setEnemyProperties();
    }
    
    setEnemyProperties() {
        if (this.type === 'enemy') {
            switch (this.enemyType) {
                case 'fast':
                    this.speed = 6;
                    this.health = 80;
                    this.attackDamage = 12;
                    break;
                case 'heavy':
                    this.speed = 2;
                    this.health = 150;
                    this.attackDamage = 25;
                    this.width = 50;
                    this.height = 90;
                    break;
                case 'ninja':
                    this.speed = 5;
                    this.health = 70;
                    this.attackDamage = 18;
                    break;
            }
            this.maxHealth = this.health;
        }
    }
    
    update(groundY) {
        // Update timers
        this.attackTimer--;
        this.specialCooldown = Math.max(0, this.specialCooldown - 1);
        this.ultimateCooldown = Math.max(0, this.ultimateCooldown - 1);
        this.dashCooldown = Math.max(0, this.dashCooldown - 1);
        this.hitFlash = Math.max(0, this.hitFlash - 1);
        this.invulnerable = Math.max(0, this.invulnerable - 1);
        
        // Update power-up durations
        this.powerUpDuration = Math.max(0, this.powerUpDuration - 1);
        this.speedBoostDuration = Math.max(0, this.speedBoostDuration - 1);
        
        if (this.attackTimer <= 0) {
            this.isAttacking = false;
            this.hasHit = false;
            this.currentAttack = '';
        }
        
        // Apply gravity
        this.vy += 0.8;
        
        // Update position
        this.x += this.vx;
        this.y += this.vy;
        
        // Apply friction
        this.vx *= 0.85;
        
        // Ground collision
        if (this.y + this.height >= groundY) {
            this.y = groundY - this.height;
            this.vy = 0;
            this.isGrounded = true;
            this.doubleJumpAvailable = true;
        } else {
            this.isGrounded = false;
        }
        
        // Keep within screen bounds
        this.x = Math.max(20, Math.min(this.x, this.game.width - this.width - 20));
        
        // Update animation
        this.animationFrame += this.animationSpeed;
        
        // Reset crouch if not holding down
        if (!this.game.keys['s'] || !this.isGrounded) {
            this.isCrouching = false;
        }
    }
    
    moveLeft() {
        const currentSpeed = this.speedBoostDuration > 0 ? this.speed * 1.5 : this.speed;
        this.vx = -currentSpeed;
        this.facing = -1;
    }
    
    moveRight() {
        const currentSpeed = this.speedBoostDuration > 0 ? this.speed * 1.5 : this.speed;
        this.vx = currentSpeed;
        this.facing = 1;
    }
    
    jump() {
        if (this.isGrounded) {
            this.vy = -15;
            this.isGrounded = false;
        } else if (this.doubleJumpAvailable && this.type === 'player') {
            this.vy = -12;
            this.doubleJumpAvailable = false;
            this.game.createParticles(this.x, this.y + this.height, '#00d4ff', 8);
        }
    }
    
    crouch() {
        if (this.isGrounded) {
            this.isCrouching = true;
            this.height = 60;
        }
    }
    
    punch() {
        this.isAttacking = true;
        this.attackTimer = 20;
        this.currentAttack = 'punch';
        this.hasHit = false;
        this.attackRange = 60;
    }
    
    kick() {
        this.isAttacking = true;
        this.attackTimer = 25;
        this.currentAttack = 'kick';
        this.hasHit = false;
        this.attackRange = 80;
    }
    
    specialAttack() {
        this.isAttacking = true;
        this.attackTimer = 30;
        this.currentAttack = 'special';
        this.hasHit = false;
        this.attackRange = 100;
        this.specialCooldown = 180; // 3 seconds
    }
    
    ultimateAttack() {
        this.isAttacking = true;
        this.attackTimer = 40;
        this.currentAttack = 'ultimate';
        this.hasHit = false;
        this.attackRange = 150;
        this.ultimateCooldown = 600; // 10 seconds
    }
    
    dashAttack() {
        this.isAttacking = true;
        this.attackTimer = 15;
        this.currentAttack = 'dash';
        this.hasHit = false;
        this.attackRange = 70;
        this.dashCooldown = 120; // 2 seconds
        
        // Dash movement
        this.vx = this.facing * 12;
        this.game.createParticles(this.x, this.y + this.height/2, '#9c27b0', 12);
    }
    
    takeDamage(damage) {
        if (this.invulnerable > 0) return;
        
        // Apply shield
        if (this.shield > 0) {
            const shieldAbsorb = Math.min(this.shield, damage);
            this.shield -= shieldAbsorb;
            damage -= shieldAbsorb;
        }
        
        this.health -= damage;
        this.health = Math.max(0, this.health);
        
        // Visual effects
        this.hitFlash = 15;
        this.invulnerable = 30;
        
        // Knockback effect
        this.vx += this.facing * -8;
        
        // Create blood particles
        this.game.createParticles(this.x, this.y + this.height/2, '#ff0000', 8);
    }
    
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width/2, this.y);
        
        // Flip for facing direction
        if (this.facing === -1) {
            ctx.scale(-1, 1);
        }
        
        // Hit flash effect
        if (this.hitFlash > 0) {
            ctx.filter = 'brightness(2) hue-rotate(0deg)';
        }
        
        // Invulnerability flicker
        if (this.invulnerable > 0 && Math.floor(this.invulnerable / 5) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }
        
        // Draw shadow with better positioning
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.ellipse(0, this.height + 5, this.width/2, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Body color and effects based on type and enemy type
        let bodyColor = '#2196f3';
        let limbColor = '#1976d2';
        let glowColor = '#00d4ff';
        
        if (this.type === 'enemy') {
            switch (this.enemyType) {
                case 'fast':
                    bodyColor = '#4caf50';
                    limbColor = '#388e3c';
                    glowColor = '#66bb6a';
                    break;
                case 'heavy':
                    bodyColor = '#ff9800';
                    limbColor = '#f57c00';
                    glowColor = '#ffb74d';
                    break;
                case 'ninja':
                    bodyColor = '#9c27b0';
                    limbColor = '#7b1fa2';
                    glowColor = '#ba68c8';
                    break;
                default:
                    bodyColor = '#f44336';
                    limbColor = '#d32f2f';
                    glowColor = '#ef5350';
            }
        }
        
        // Power-up glow effects
        if (this.powerUpDuration > 0) {
            ctx.shadowColor = '#ff6b6b';
            ctx.shadowBlur = 15;
        } else if (this.speedBoostDuration > 0) {
            ctx.shadowColor = '#ffeb3b';
            ctx.shadowBlur = 15;
        } else if (this.shield > 0) {
            ctx.shadowColor = '#00d4ff';
            ctx.shadowBlur = 20;
        }
        
        ctx.strokeStyle = bodyColor;
        ctx.lineWidth = this.type === 'enemy' && this.enemyType === 'heavy' ? 8 : 6;
        ctx.lineCap = 'round';
        
        // Head with facial features
        ctx.beginPath();
        ctx.arc(0, 12, this.type === 'enemy' && this.enemyType === 'heavy' ? 15 : 12, 0, Math.PI * 2);
        ctx.stroke();
        
        // Simple face
        ctx.fillStyle = bodyColor;
        ctx.fillRect(-3, 8, 2, 2); // Left eye
        ctx.fillRect(1, 8, 2, 2);  // Right eye
        if (this.isAttacking) {
            ctx.fillRect(-2, 14, 4, 1); // Angry mouth
        }
        
        // Body with dynamic posture
        const bodyHeight = this.isCrouching ? 25 : 55;
        ctx.beginPath();
        ctx.moveTo(0, 24);
        ctx.lineTo(0, bodyHeight);
        ctx.stroke();
        
        // Dynamic arm positioning
        let leftArmX = -15, leftArmY = 35, rightArmX = 15, rightArmY = 35;
        let leftArmEndX = -20, leftArmEndY = 45, rightArmEndX = 20, rightArmEndY = 45;
        
        if (this.isAttacking) {
            const attackProgress = 1 - (this.attackTimer / 30);
            
            switch (this.currentAttack) {
                case 'punch':
                    rightArmX = 15 + attackProgress * 15;
                    rightArmY = 35 - attackProgress * 5;
                    rightArmEndX = 20 + attackProgress * 20;
                    rightArmEndY = 45 - attackProgress * 10;
                    break;
                case 'kick':
                    // Keep arms steady for kick
                    break;
                case 'special':
                    leftArmX = -15 + attackProgress * 10;
                    rightArmX = 15 - attackProgress * 10;
                    leftArmY = rightArmY = 35 - attackProgress * 15;
                    leftArmEndX = -20 + attackProgress * 15;
                    rightArmEndX = 20 - attackProgress * 15;
                    leftArmEndY = rightArmEndY = 45 - attackProgress * 20;
                    break;
                case 'ultimate':
                    // Dramatic pose
                    leftArmY = rightArmY = 35 - attackProgress * 20;
                    leftArmEndY = rightArmEndY = 45 - attackProgress * 30;
                    break;
            }
        } else if (!this.isGrounded) {
            // Jumping pose
            leftArmY = rightArmY = 30;
            leftArmEndY = rightArmEndY = 35;
        } else {
            // Walking animation
            const walkCycle = Math.sin(this.animationFrame * 2);
            leftArmX += walkCycle * 3;
            rightArmX -= walkCycle * 3;
            leftArmEndX += walkCycle * 5;
            rightArmEndX -= walkCycle * 5;
        }
        
        ctx.strokeStyle = limbColor;
        ctx.lineWidth = 4;
        
        // Left arm
        ctx.beginPath();
        ctx.moveTo(0, 30);
        ctx.lineTo(leftArmX, leftArmY);
        ctx.lineTo(leftArmEndX, leftArmEndY);
        ctx.stroke();
        
        // Right arm
        ctx.beginPath();
        ctx.moveTo(0, 30);
        ctx.lineTo(rightArmX, rightArmY);
        ctx.lineTo(rightArmEndX, rightArmEndY);
        ctx.stroke();
        
        // Dynamic leg positioning
        let leftLegX = -8, leftLegY = 65, rightLegX = 8, rightLegY = 65;
        let leftLegEndX = -10, leftLegEndY = 78, rightLegEndX = 10, rightLegEndY = 78;
        
        if (this.isCrouching) {
            leftLegY = rightLegY = 45;
            leftLegEndY = rightLegEndY = 55;
        } else if (this.isAttacking && this.currentAttack === 'kick') {
            const kickProgress = 1 - (this.attackTimer / 25);
            rightLegX = 8 + kickProgress * 20;
            rightLegY = 65 - kickProgress * 10;
            rightLegEndX = 10 + kickProgress * 25;
            rightLegEndY = 78 - kickProgress * 15;
        } else if (!this.isGrounded) {
            // Jumping pose
            leftLegY = rightLegY = 60;
            leftLegEndY = rightLegEndY = 70;
        } else {
            // Walking animation
            const walkCycle = Math.sin(this.animationFrame * 2);
            leftLegX += walkCycle * 5;
            rightLegX -= walkCycle * 5;
            leftLegEndX += walkCycle * 8;
            rightLegEndX -= walkCycle * 8;
        }
        
        // Left leg
        ctx.beginPath();
        ctx.moveTo(0, bodyHeight);
        ctx.lineTo(leftLegX, leftLegY);
        ctx.lineTo(leftLegEndX, leftLegEndY);
        ctx.stroke();
        
        // Right leg
        ctx.beginPath();
        ctx.moveTo(0, bodyHeight);
        ctx.lineTo(rightLegX, rightLegY);
        ctx.lineTo(rightLegEndX, rightLegEndY);
        ctx.stroke();
        
        // Attack effects with enhanced visuals
        if (this.isAttacking) {
            ctx.strokeStyle = glowColor;
            ctx.lineWidth = 3;
            ctx.shadowBlur = 15;
            ctx.shadowColor = glowColor;
            
            switch (this.currentAttack) {
                case 'punch':
                    ctx.beginPath();
                    ctx.arc(30, 40, 15 + Math.sin(this.attackTimer) * 5, 0, Math.PI * 2);
                    ctx.stroke();
                    break;
                case 'kick':
                    ctx.beginPath();
                    ctx.arc(25, 65, 18 + Math.sin(this.attackTimer) * 7, 0, Math.PI * 2);
                    ctx.stroke();
                    break;
                case 'special':
                    // Multiple energy rings
                    for (let i = 0; i < 3; i++) {
                        ctx.beginPath();
                        ctx.arc(0, 40, 25 + i * 8 + Math.sin(this.attackTimer + i) * 5, 0, Math.PI * 2);
                        ctx.stroke();
                    }
                    break;
                case 'ultimate':
                    // Massive energy aura
                    ctx.strokeStyle = '#ffeb3b';
                    for (let i = 0; i < 5; i++) {
                        ctx.beginPath();
                        ctx.arc(0, 40, 30 + i * 12 + Math.sin(this.attackTimer + i * 0.5) * 8, 0, Math.PI * 2);
                        ctx.stroke();
                    }
                    break;
                case 'dash':
                    // Speed lines
                    ctx.strokeStyle = '#9c27b0';
                    for (let i = 0; i < 5; i++) {
                        ctx.beginPath();
                        ctx.moveTo(-30 - i * 10, 40 + i * 5);
                        ctx.lineTo(-15 - i * 5, 40 + i * 5);
                        ctx.stroke();
                    }
                    break;
            }
        }
        
        // Shield effect
        if (this.shield > 0) {
            ctx.strokeStyle = '#00d4ff';
            ctx.lineWidth = 2;
            ctx.globalAlpha = 0.7;
            ctx.beginPath();
            ctx.arc(0, 40, 45 + Math.sin(Date.now() * 0.01) * 5, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        ctx.restore();
    }
}

// Particle System
class Particle {
    constructor(x, y, color, options = {}) {
        this.x = x + (Math.random() - 0.5) * 40;
        this.y = y + (Math.random() - 0.5) * 40;
        this.vx = options.vx || (Math.random() - 0.5) * 15;
        this.vy = options.vy || (Math.random() - 0.5) * 15;
        this.color = color;
        this.life = options.life || 40;
        this.maxLife = this.life;
        this.size = options.size || Math.random() * 6 + 2;
        this.gravity = options.gravity || 0.3;
        this.bounce = options.bounce || 0.7;
        this.alpha = 1;
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.vx *= 0.98;
        this.life--;
        this.alpha = this.life / this.maxLife;
        
        // Bounce off ground
        if (this.y > 600) {
            this.y = 600;
            this.vy *= -this.bounce;
        }
    }
    
    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Power-up System
class PowerUp {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.size = 30;
        this.animationFrame = 0;
        this.bob = 0;
        this.collected = false;
        
        this.colors = {
            health: '#4caf50',
            damage: '#f44336',
            speed: '#ffeb3b',
            special: '#9c27b0',
            shield: '#00d4ff'
        };
        
        this.symbols = {
            health: '❤️',
            damage: '💪',
            speed: '⚡',
            special: '✨',
            shield: '🛡️'
        };
    }
    
    update() {
        this.animationFrame += 0.1;
        this.bob = Math.sin(this.animationFrame) * 5;
    }
    
    draw(ctx) {
        ctx.save();
        
        // Floating animation
        const drawY = this.y + this.bob;
        
        // Glow effect
        ctx.shadowBlur = 20;
        ctx.shadowColor = this.colors[this.type];
        
        // Background circle
        ctx.fillStyle = this.colors[this.type];
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.arc(this.x, drawY, this.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Border
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.globalAlpha = 1;
        ctx.stroke();
        
        // Symbol
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff';
        ctx.shadowBlur = 5;
        ctx.shadowColor = '#000';
        ctx.fillText(this.symbols[this.type], this.x, drawY);
        
        ctx.restore();
    }
}

// Initialize the enhanced game
window.addEventListener('load', () => {
    new EnhancedStickmanGame();
});
