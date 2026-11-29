/**
 * Red Bounce Ball - Main Game Engine
 * Manages game loop, physics collision resolution, camera, rendering, and UI states.
 */
import { SoundEngine } from './audio.js';
import { Player } from './player.js';
import {
  ParticleSystem,
  Star,
  Crate,
  BouncyPad,
  MovingPlatform,
  BlockyEnemy,
  Checkpoint,
  GoalFlag,
  RockyBoss
} from './entities.js';
import { LEVEL_DATA } from './levels.js';

export class GameEngine {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');

    this.sound = new SoundEngine();
    this.particles = new ParticleSystem();

    this.currentLevelIndex = 0;
    this.starsCollected = 0;
    this.totalStars = 0;

    this.cameraX = 0;
    this.cameraSpeed = 4.8;
    this.screenShake = 0;

    // Game state: 'start', 'playing', 'paused', 'victory', 'gameover', 'finish'
    this.state = 'start';

    // Input state
    this.input = { left: false, right: false, jump: false };

    // Setup events and listeners
    this.setupEventListeners();
    this.setupResize();

    // Initialize player & load level 0
    this.loadLevel(0);

    // Initial state: Show Start Screen
    this.showModal('startModal');

    // Timing
    this.lastTime = performance.now();
    requestAnimationFrame(this.loop.bind(this));
  }

  setupResize() {
    // Keep internal canvas resolution at 960x540 for sharp crisp pixel ratio
    this.canvas.width = 960;
    this.canvas.height = 540;
  }

  loadLevel(index) {
    this.currentLevelIndex = index;
    const data = LEVEL_DATA[index];

    // Player
    if (!this.player) {
      this.player = new Player(data.playerStart.x, data.playerStart.y);
    } else {
      this.player.fullReset(data.playerStart.x, data.playerStart.y);
    }

    // Platforms & Terrain
    this.platforms = data.platforms.map(p => ({ ...p }));

    // Entities
    this.stars = (data.stars || []).map(s => new Star(s.x, s.y));
    this.checkpoints = (data.checkpoints || []).map(c => new Checkpoint(c.x, c.y));
    this.goal = data.goal ? new GoalFlag(data.goal.x, data.goal.y) : null;
    this.crates = (data.crates || []).map(c => new Crate(c.x, c.y, c.w, c.h));
    this.bouncyPads = (data.bouncyPads || []).map(b => new BouncyPad(b.x, b.y, b.w, b.h));
    this.movingPlatforms = (data.movingPlatforms || []).map(m => new MovingPlatform(m.x, m.y, m.w, m.h, m.dx, m.speed));
    this.enemies = (data.enemies || []).map(e => new BlockyEnemy(e.x, e.y, e.range));
    this.waterHazards = data.waterHazards || [];

    // Boss
    if (data.isBossLevel && data.boss) {
      this.boss = new RockyBoss(data.boss.x, data.boss.y);
      const bossHud = document.getElementById('boss-hud');
      if (bossHud) bossHud.classList.add('active');
      const tag = document.getElementById('bossHintTag');
      if (tag) {
        tag.textContent = "LEAD HIM INTO BEDROCK WALLS!";
        tag.style.background = "#e74c3c";
      }
    } else {
      this.boss = null;
      const bossHud = document.getElementById('boss-hud');
      if (bossHud) bossHud.classList.remove('active');
    }

    this.starsCollected = 0;
    this.totalStars = this.stars.length;
    this.cameraX = Math.max(0, this.player.x - 240);

    // Update HUD display
    this.updateHUD();

    // Show Level Toast notification
    this.showToast(`Level ${index + 1}: ${data.name}`);

    // Hide any active modal if playing
    if (this.state === 'playing') {
      this.hideAllModals();
    }
  }

  updateHUD() {
    const data = LEVEL_DATA[this.currentLevelIndex];
    const nameEl = document.getElementById('currentLevelName');
    if (nameEl) nameEl.textContent = `Level ${this.currentLevelIndex + 1}: ${data.name}`;

    const starEl = document.getElementById('starCounter');
    if (starEl) starEl.textContent = `${this.starsCollected} / ${this.totalStars}`;

    // Update Player Lives in HUD
    for (let i = 1; i <= 3; i++) {
      const heartEl = document.getElementById(`pHeart${i}`);
      if (heartEl) {
        if (i > this.player.lives) {
          heartEl.classList.add('lost');
        } else {
          heartEl.classList.remove('lost');
        }
      }
    }
  }

  showToast(msg) {
    const toast = document.getElementById('level-toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 2400);
  }

  showModal(id) {
    const overlay = document.getElementById(id);
    if (overlay) overlay.classList.add('active');
  }

  hideModal(id) {
    const overlay = document.getElementById(id);
    if (overlay) overlay.classList.remove('active');
  }

  hideAllModals() {
    const modals = document.querySelectorAll('.modal-overlay');
    modals.forEach(m => m.classList.remove('active'));
  }

  setupEventListeners() {
    // Keyboard desktop
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'KeyA'].includes(e.code)) this.input.left = true;
      if (['ArrowRight', 'KeyD'].includes(e.code)) this.input.right = true;
      if (['ArrowUp', 'KeyW', 'Space'].includes(e.code)) {
        this.sound.init();
        this.input.jump = true;
        e.preventDefault();
      }
      if (['Escape', 'KeyP'].includes(e.code)) {
        this.togglePause();
      }
      if (e.code === 'KeyR' && this.state === 'playing') {
        this.restartLevel();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (['ArrowLeft', 'KeyA'].includes(e.code)) this.input.left = false;
      if (['ArrowRight', 'KeyD'].includes(e.code)) this.input.right = false;
      if (['ArrowUp', 'KeyW', 'Space'].includes(e.code)) this.input.jump = false;
    });

    // Touch on-screen buttons
    const bindTouch = (btnId, key) => {
      const el = document.getElementById(btnId);
      if (!el) return;
      const start = (e) => {
        e.preventDefault();
        this.sound.init();
        this.input[key] = true;
        el.classList.add('active');
      };
      const end = (e) => {
        e.preventDefault();
        this.input[key] = false;
        el.classList.remove('active');
      };
      el.addEventListener('pointerdown', start);
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
      el.addEventListener('pointerleave', end);
    };

    bindTouch('btnLeft', 'left');
    bindTouch('btnRight', 'right');
    bindTouch('btnJump', 'jump');

    // HUD buttons
    const restartBtn = document.getElementById('restartBtn');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        this.sound.init();
        this.restartLevel();
      });
    }

    const muteBtn = document.getElementById('muteBtn');
    if (muteBtn) {
      muteBtn.addEventListener('click', (e) => {
        const active = this.sound.toggleMute();
        muteBtn.textContent = active ? '🔊' : '🔇';
      });
    }

    const pauseBtn = document.getElementById('pauseBtn');
    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        this.togglePause();
      });
    }

    const levelsBtn = document.getElementById('levelsBtn');
    if (levelsBtn) {
      levelsBtn.addEventListener('click', () => {
        this.openLevelSelect();
      });
    }

    const levelNameCard = document.getElementById('levelNameCard');
    if (levelNameCard) {
      levelNameCard.addEventListener('click', () => {
        this.openLevelSelect();
      });
    }

    // Modal buttons: Start Screen
    const startGameBtn = document.getElementById('startGameBtn');
    if (startGameBtn) {
      startGameBtn.addEventListener('click', () => {
        this.sound.init();
        this.hideModal('startModal');
        this.state = 'playing';
      });
    }

    const startLevelSelectBtn = document.getElementById('startLevelSelectBtn');
    if (startLevelSelectBtn) {
      startLevelSelectBtn.addEventListener('click', () => {
        this.openLevelSelect();
      });
    }

    // Level Select Modal grid buttons
    const levelCards = document.querySelectorAll('.level-card-btn');
    levelCards.forEach(card => {
      card.addEventListener('click', () => {
        const lvl = parseInt(card.getAttribute('data-level'), 10);
        this.sound.init();
        this.hideModal('levelSelectModal');
        this.hideModal('startModal');
        this.state = 'playing';
        this.loadLevel(lvl);
      });
    });

    const closeLevelSelectBtn = document.getElementById('closeLevelSelectBtn');
    if (closeLevelSelectBtn) {
      closeLevelSelectBtn.addEventListener('click', () => {
        this.hideModal('levelSelectModal');
        if (this.state === 'paused') {
          this.showModal('pauseModal');
        } else if (this.state === 'start') {
          this.showModal('startModal');
        }
      });
    }

    // Pause Modal buttons
    const resumeBtn = document.getElementById('resumeBtn');
    if (resumeBtn) {
      resumeBtn.addEventListener('click', () => {
        this.togglePause();
      });
    }

    const pauseRestartBtn = document.getElementById('pauseRestartBtn');
    if (pauseRestartBtn) {
      pauseRestartBtn.addEventListener('click', () => {
        this.hideModal('pauseModal');
        this.state = 'playing';
        this.restartLevel();
      });
    }

    const pauseLevelSelectBtn = document.getElementById('pauseLevelSelectBtn');
    if (pauseLevelSelectBtn) {
      pauseLevelSelectBtn.addEventListener('click', () => {
        this.hideModal('pauseModal');
        this.openLevelSelect();
      });
    }

    // Victory Modal button
    const nextLevelBtn = document.getElementById('nextLevelBtn');
    if (nextLevelBtn) {
      nextLevelBtn.addEventListener('click', () => {
        this.sound.init();
        this.hideModal('victoryModal');
        if (this.currentLevelIndex < LEVEL_DATA.length - 1) {
          this.state = 'playing';
          this.loadLevel(this.currentLevelIndex + 1);
        } else {
          this.state = 'finish';
          this.showModal('finishModal');
        }
      });
    }

    // Game Over Modal buttons
    const retryBtn = document.getElementById('retryBtn');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        this.sound.init();
        this.hideModal('gameOverModal');
        this.state = 'playing';
        this.restartLevel();
      });
    }

    // Champion Finish Modal button
    const replayAllBtn = document.getElementById('replayAllBtn');
    if (replayAllBtn) {
      replayAllBtn.addEventListener('click', () => {
        this.sound.init();
        this.hideModal('finishModal');
        this.state = 'playing';
        this.loadLevel(0);
      });
    }
  }

  togglePause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      this.showModal('pauseModal');
    } else if (this.state === 'paused') {
      this.hideModal('pauseModal');
      this.state = 'playing';
    }
  }

  openLevelSelect() {
    this.showModal('levelSelectModal');
  }

  restartLevel() {
    this.loadLevel(this.currentLevelIndex);
  }

  handlePlayerHurt() {
    const damaged = this.player.takeDamage();
    if (!damaged) return;

    this.sound.playHurt();
    this.screenShake = 16;
    this.particles.createDust(this.player.x, this.player.y, 16, '#FF7675');
    this.updateHUD();

    if (this.player.isDead) {
      this.sound.playGameOver();
      this.state = 'gameover';
      this.showModal('gameOverModal');
    } else {
      // Smooth reset back to last touched green checkpoint
      this.player.reset();
    }
  }

  resolveRigidBodyCollisions(dt) {
    const p = this.player;
    p.onGround = false;
    p.groundObj = null;

    // Combine static platforms and moving platforms
    const allSurfaces = [...this.platforms, ...this.movingPlatforms];

    for (const surface of allSurfaces) {
      // Find closest point on AABB to circle
      const closestX = Math.max(surface.x, Math.min(p.x, surface.x + surface.w));
      const closestY = Math.max(surface.y, Math.min(p.y, surface.y + surface.h));

      const dx = p.x - closestX;
      const dy = p.y - closestY;
      const distSq = dx * dx + dy * dy;

      if (distSq < p.radius * p.radius) {
        const dist = Math.sqrt(distSq) || 0.001;
        const overlap = p.radius - dist;
        const nx = dx / dist;
        const ny = dy / dist;

        // Separate circle from platform
        p.x += nx * overlap;
        p.y += ny * overlap;

        // Normal velocity reflection with slight natural restitution
        const normalVel = p.vx * nx + p.vy * ny;
        if (normalVel < 0) {
          p.vx -= 1.15 * normalVel * nx;
          p.vy -= 1.15 * normalVel * ny;
        }

        // Landing check (floor collision from above)
        if (ny < -0.6) {
          if (!p.onGround && p.vy >= 0) {
            p.triggerLandSquash(0.28, this.sound);
          }
          p.onGround = true;
          p.groundObj = surface;
          p.vy = 0;
        }
      }
    }

    // Resolve Player with pushable Crates
    for (const crate of this.crates) {
      const closestX = Math.max(crate.x, Math.min(p.x, crate.x + crate.w));
      const closestY = Math.max(crate.y, Math.min(p.y, crate.y + crate.h));

      const dx = p.x - closestX;
      const dy = p.y - closestY;
      const distSq = dx * dx + dy * dy;

      if (distSq < p.radius * p.radius) {
        const dist = Math.sqrt(distSq) || 0.001;
        const nx = dx / dist;
        const ny = dy / dist;

        if (ny < -0.7 && p.vy > 0) {
          // Landing on top of crate
          p.y = crate.y - p.radius;
          p.vy = 0;
          p.onGround = true;
          p.groundObj = crate;
        } else {
          // Pushing crate horizontally
          p.x += nx * (p.radius - dist);
          crate.vx += p.vx * 0.7;
          this.sound.playThud(0.12);
        }
      }
    }
  }

  update(dt) {
    if (dt > 0.1) dt = 0.1; // clamp lag spikes

    if (this.state !== 'playing') {
      // In menus, keep particles & star idle floating updated
      this.particles.update(dt);
      return;
    }

    // 1. Update moving platforms
    for (const mp of this.movingPlatforms) {
      mp.update(dt, this.player);
    }

    // 2. Update pushable crates
    for (const c of this.crates) {
      c.update(dt, this.platforms);
    }

    // 3. Update Player physics & collisions
    this.player.update(dt, this.input, this.sound, this.particles);
    this.resolveRigidBodyCollisions(dt);

    // 4. Update Bouncy Pads
    for (const b of this.bouncyPads) {
      b.update(dt, this.player, this.sound, this.particles);
    }

    // 5. Update Enemies
    for (const e of this.enemies) {
      e.update(dt, this.player, this.sound, this.particles, () => this.handlePlayerHurt());
    }

    // 6. Update Boss (if active on level 4)
    if (this.boss) {
      this.boss.update(dt, this.player, this.sound, this.particles, this);
    }

    // 7. Update Collectible Stars
    for (const s of this.stars) {
      if (s.update(dt, this.player, this.sound, this.particles)) {
        this.starsCollected++;
        this.updateHUD();
      }
    }

    // 8. Update Checkpoints
    for (const cp of this.checkpoints) {
      cp.update(dt, this.player, this.sound, this.particles);
    }

    // 9. Water & Bottom Fall Hazards
    if (this.player.y > 620) {
      this.sound.playSplash();
      this.handlePlayerHurt();
    }
    for (const w of this.waterHazards) {
      if (this.player.x > w.x && this.player.x < w.x + w.w &&
          this.player.y + this.player.radius > w.y) {
        this.sound.playSplash();
        this.handlePlayerHurt();
      }
    }

    // 10. Check Finish Flag Goal (Levels 1-3)
    if (this.goal && this.goal.update(dt, this.player)) {
      this.sound.playFanfare();
      this.particles.createConfetti(this.goal.x, this.goal.y - 40, 80);
      this.player.vx = 0;

      const isLastLevel = this.currentLevelIndex >= LEVEL_DATA.length - 1;
      if (isLastLevel) {
        this.state = 'finish';
        this.showModal('finishModal');
      } else {
        this.state = 'victory';
        this.showModal('victoryModal');
      }
    }

    // 11. Update Visual Particles
    this.particles.update(dt);

    // 12. Smooth Camera Follow with lookahead
    const targetCamX = this.player.x - 300 + (this.player.vx * 0.35);
    this.cameraX += (targetCamX - this.cameraX) * this.cameraSpeed * dt;
    if (this.cameraX < 0) this.cameraX = 0;

    // Decay Screen Shake
    if (this.screenShake > 0) {
      this.screenShake -= dt * 40;
      if (this.screenShake < 0) this.screenShake = 0;
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    ctx.save();
    // Screen shake translation
    if (this.screenShake > 0) {
      const shakeX = (Math.random() - 0.5) * this.screenShake;
      const shakeY = (Math.random() - 0.5) * this.screenShake;
      ctx.translate(shakeX, shakeY);
    }

    // 1. Parallax Storybook Background
    this.drawParallaxBackdrop(ctx);

    // 2. Platforms & Terrain
    this.drawTerrain(ctx);

    // 3. Water Hazards
    this.drawWaterHazards(ctx);

    // 4. Interactive Entities
    for (const b of this.bouncyPads) b.draw(ctx, this.cameraX);
    for (const mp of this.movingPlatforms) mp.draw(ctx, this.cameraX);
    for (const c of this.crates) c.draw(ctx, this.cameraX);
    for (const cp of this.checkpoints) cp.draw(ctx, this.cameraX);
    for (const s of this.stars) s.draw(ctx, this.cameraX);
    for (const e of this.enemies) e.draw(ctx, this.cameraX);
    if (this.boss) this.boss.draw(ctx, this.cameraX);
    if (this.goal) this.goal.draw(ctx, this.cameraX);

    // 5. Player Character
    this.player.draw(ctx, this.cameraX);

    // 6. Particles
    this.particles.draw(ctx, this.cameraX);

    ctx.restore();
  }

  drawParallaxBackdrop(ctx) {
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Sky linear gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, '#60b6fb');
    skyGrad.addColorStop(0.65, '#a0d8ff');
    skyGrad.addColorStop(1, '#e3f2fd');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Distant soft fluffy clouds (parallax 0.15)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    const cloudOffset = this.cameraX * 0.15;
    for (let i = 0; i < 6; i++) {
      const cx = (i * 320 - (cloudOffset % 320));
      const cy = 70 + (i % 3) * 35;
      ctx.beginPath();
      ctx.arc(cx, cy, 32, 0, Math.PI * 2);
      ctx.arc(cx + 30, cy - 10, 42, 0, Math.PI * 2);
      ctx.arc(cx + 65, cy, 30, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant Mountain/Hill silhouettes (parallax 0.3)
    ctx.fillStyle = '#81c784';
    ctx.beginPath();
    const hillOffset = this.cameraX * 0.3;
    for (let x = -200; x < w + 300; x += 180) {
      const hillX = x - (hillOffset % 180);
      ctx.ellipse(hillX, 420, 160, 120, 0, Math.PI, 0);
    }
    ctx.fill();

    // Midground Rolling Hills (parallax 0.55)
    ctx.fillStyle = '#66bb6a';
    ctx.beginPath();
    const midOffset = this.cameraX * 0.55;
    for (let x = -200; x < w + 300; x += 220) {
      const hillX = x - (midOffset % 220);
      ctx.ellipse(hillX, 460, 180, 100, 0, Math.PI, 0);
    }
    ctx.fill();
  }

  drawTerrain(ctx) {
    for (const p of this.platforms) {
      const screenX = p.x - this.cameraX;
      // Skip out-of-screen culled platforms
      if (screenX + p.w < -60 || screenX > this.canvas.width + 60) continue;

      ctx.save();
      // Earthy Dirt Block Body
      ctx.fillStyle = '#795548';
      ctx.fillRect(screenX, p.y + 14, p.w, p.h - 14);

      // Cute textured pebbles inside dirt
      ctx.fillStyle = '#5D4037';
      for (let px = screenX + 15; px < screenX + p.w - 15; px += 45) {
        ctx.beginPath();
        ctx.arc(px, p.y + 35, 4, 0, Math.PI * 2);
        ctx.arc(px + 18, p.y + 55, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Lush Green Grass Top with Rounded Bumps
      ctx.fillStyle = '#4CAF50';
      ctx.fillRect(screenX, p.y, p.w, 16);

      // Scalloped grass fringes
      ctx.beginPath();
      for (let gx = screenX; gx <= screenX + p.w; gx += 16) {
        ctx.arc(gx + 8, p.y + 16, 7, 0, Math.PI);
      }
      ctx.fill();

      // Grass border highlight
      ctx.strokeStyle = '#2E7D32';
      ctx.lineWidth = 3;
      ctx.strokeRect(screenX, p.y, p.w, p.h);

      ctx.restore();
    }
  }

  drawWaterHazards(ctx) {
    for (const w of this.waterHazards) {
      const screenX = w.x - this.cameraX;
      ctx.save();
      ctx.fillStyle = 'rgba(33, 150, 243, 0.85)';
      ctx.fillRect(screenX, w.y, w.w, w.h);

      // Animated Water waves
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      const waveT = performance.now() * 0.005;
      ctx.beginPath();
      for (let wx = screenX; wx <= screenX + w.w; wx += 16) {
        ctx.arc(wx + 8, w.y + 4 + Math.sin(waveT + wx * 0.1) * 3, 6, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.restore();
    }
  }

  loop(timestamp) {
    const dt = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;

    this.update(dt);
    this.draw();

    requestAnimationFrame(this.loop.bind(this));
  }
}

// Auto-launch game engine on window load
window.addEventListener('load', () => {
  window.game = new GameEngine();
});
