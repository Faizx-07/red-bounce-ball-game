/**
 * Game Entities & Interactive Elements for Red Bounce Ball
 * Stars, Crates, Bouncy Pads, Moving Platforms, Enemies, Checkpoints, Goal Flag, Boss, and Particles.
 */

// ==========================================
// 1. PARTICLES & VISUAL EFFECTS
// ==========================================
export class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  createConfetti(x, y, count = 50) {
    const colors = ['#FF2A2A', '#FFD700', '#4CAF50', '#2196F3', '#FF4081', '#9C27B0', '#00E676', '#FFA000'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 400 + 140;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 160,
        size: Math.random() * 8 + 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1.0,
        decay: Math.random() * 0.45 + 0.35,
        type: 'confetti',
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 12
      });
    }
  }

  createDust(x, y, count = 8, color = '#E0E0E0') {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 16,
        y: y,
        vx: (Math.random() - 0.5) * 140,
        vy: -Math.random() * 80 - 25,
        size: Math.random() * 6 + 3,
        color: color,
        life: 1.0,
        decay: Math.random() * 1.5 + 1.2,
        type: 'dust'
      });
    }
  }

  createStarSparkle(x, y) {
    const colors = ['#FFF9C4', '#FFD700', '#FFFFFF'];
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 / 12) * i;
      const speed = Math.random() * 160 + 60;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 6 + 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1.0,
        decay: 1.8,
        type: 'sparkle'
      });
    }
  }

  createRockDebris(x, y, count = 25) {
    const rockTones = ['#7f8c8d', '#95a5a6', '#5d6d7e', '#bdc3c7', '#34495e'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 300 + 100;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 180,
        size: Math.random() * 12 + 6,
        color: rockTones[Math.floor(Math.random() * rockTones.length)],
        life: 1.0,
        decay: Math.random() * 0.6 + 0.4,
        type: 'rock',
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 8
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.type === 'confetti' || p.type === 'rock') {
        p.vy += 500 * dt; // gravity
        p.rotation += p.vRot * dt;
      } else {
        p.vy += 120 * dt;
      }
      p.life -= p.decay * dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw(ctx, cameraX) {
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      if (p.type === 'confetti') {
        ctx.translate(p.x - cameraX, p.y);
        ctx.rotate(p.rotation);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      } else if (p.type === 'rock') {
        ctx.translate(p.x - cameraX, p.y);
        ctx.rotate(p.rotation);
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(p.x - cameraX, p.y, Math.max(1, p.size * p.life), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}

// ==========================================
// 2. COLLECTIBLE STAR
// ==========================================
export class Star {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 16;
    this.collected = false;
    this.animTimer = Math.random() * Math.PI * 2;
  }

  update(dt, player, soundEngine, particleSystem) {
    if (this.collected) return false;
    this.animTimer += dt * 3;

    // Check pickup collision
    const distSq = (player.x - this.x) ** 2 + (player.y - this.y) ** 2;
    if (distSq < (player.radius + this.radius) ** 2) {
      this.collected = true;
      if (soundEngine) soundEngine.playStar();
      if (particleSystem) particleSystem.createStarSparkle(this.x, this.y);
      return true;
    }
    return false;
  }

  draw(ctx, cameraX) {
    if (this.collected) return;
    const floatY = this.y + Math.sin(this.animTimer) * 5;
    ctx.save();
    ctx.translate(this.x - cameraX, floatY);
    ctx.rotate(Math.sin(this.animTimer * 0.5) * 0.15);

    // Glowing aura
    ctx.fillStyle = 'rgba(255, 235, 59, 0.3)';
    ctx.beginPath();
    ctx.arc(0, 0, this.radius + 6, 0, Math.PI * 2);
    ctx.fill();

    // 5-point Gold Star
    ctx.fillStyle = '#FFD700';
    ctx.strokeStyle = '#F39C12';
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';

    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      ctx.lineTo(Math.cos((18 + i * 72) * 0.01745) * 16, -Math.sin((18 + i * 72) * 0.01745) * 16);
      ctx.lineTo(Math.cos((54 + i * 72) * 0.01745) * 7.5, -Math.sin((54 + i * 72) * 0.01745) * 7.5);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Star face highlight
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-2, -3, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

// ==========================================
// 3. PUSHABLE CRATE
// ==========================================
export class Crate {
  constructor(x, y, w = 50, h = 50) {
    this.startX = x;
    this.startY = y;
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.vx = 0;
    this.vy = 0;
    this.gravity = 1450;
    this.friction = 0.82;
  }

  reset() {
    this.x = this.startX;
    this.y = this.startY;
    this.vx = 0;
    this.vy = 0;
  }

  update(dt, platforms) {
    this.vy += this.gravity * dt;
    this.vx *= Math.pow(this.friction, dt * 60);

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Platform collision for crate
    for (const p of platforms) {
      if (this.x < p.x + p.w && this.x + this.w > p.x &&
          this.y < p.y + p.h && this.y + this.h > p.y) {
        // Resolve vertical
        const prevY = this.y - this.vy * dt;
        if (prevY + this.h <= p.y + 12 && this.vy > 0) {
          this.y = p.y - this.h;
          this.vy = 0;
        } else if (prevY >= p.y + p.h - 12 && this.vy < 0) {
          this.y = p.y + p.h;
          this.vy = 0;
        } else {
          // Horizontal resolution
          if (this.vx > 0) this.x = p.x - this.w;
          else if (this.vx < 0) this.x = p.x + p.w;
          this.vx = 0;
        }
      }
    }
  }

  draw(ctx, cameraX) {
    ctx.save();
    ctx.translate(this.x - cameraX, this.y);

    // Drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.fillRect(4, 4, this.w, this.h);

    // Warm wooden crate body
    ctx.fillStyle = '#C18742';
    ctx.fillRect(0, 0, this.w, this.h);
    ctx.strokeStyle = '#7A4A1E';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, this.w, this.h);

    // Inner wooden plank details
    ctx.strokeStyle = '#8E5828';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(6, 6, this.w - 12, this.h - 12);

    // Diagonal Cross
    ctx.beginPath();
    ctx.moveTo(6, 6);
    ctx.lineTo(this.w - 6, this.h - 6);
    ctx.moveTo(this.w - 6, 6);
    ctx.lineTo(6, this.h - 6);
    ctx.stroke();

    // Corner rivets
    ctx.fillStyle = '#5A3715';
    [[9, 9], [this.w - 9, 9], [9, this.h - 9], [this.w - 9, this.h - 9]].forEach(([rx, ry]) => {
      ctx.beginPath();
      ctx.arc(rx, ry, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }
}

// ==========================================
// 4. BOUNCY PAD / TRAMPOLINE MUSHROOM
// ==========================================
export class BouncyPad {
  constructor(x, y, w = 55, h = 32) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.bounceTimer = 0;
  }

  update(dt, player, soundEngine, particleSystem) {
    if (this.bounceTimer > 0) this.bounceTimer -= dt * 6;

    // Check player top landing
    if (player.x + player.radius > this.x && player.x - player.radius < this.x + this.w &&
        player.y + player.radius >= this.y && player.y - player.radius < this.y + this.h &&
        player.vy > 0) {
      player.y = this.y - player.radius;
      player.vy = -1050; // Super boing!
      player.onGround = false;
      this.bounceTimer = 1.0;
      if (soundEngine) soundEngine.playBouncy();
      if (particleSystem) particleSystem.createDust(this.x + this.w / 2, this.y, 10, '#FF4081');
    }
  }

  draw(ctx, cameraX) {
    ctx.save();
    ctx.translate(this.x - cameraX, this.y);

    const squish = Math.sin(this.bounceTimer * Math.PI) * 8;

    // Mushroom / Trampoline Base
    ctx.fillStyle = '#555555';
    ctx.fillRect(12, 16 + squish, this.w - 24, this.h - 16 - squish);

    // Bouncy Cap
    ctx.fillStyle = '#FF4081';
    ctx.beginPath();
    ctx.ellipse(this.w / 2, 14 + squish, this.w / 2, 14 - squish * 0.4, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#C2185B';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Cute polka dots
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(this.w / 2, 8 + squish, 5, 0, Math.PI * 2);
    ctx.arc(this.w / 4, 11 + squish, 3.5, 0, Math.PI * 2);
    ctx.arc(this.w * 0.75, 11 + squish, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

// ==========================================
// 5. MOVING PLATFORM
// ==========================================
export class MovingPlatform {
  constructor(x, y, w, h, dx, speed) {
    this.startX = x;
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.dx = dx;
    this.speed = speed;
    this.dir = 1;
    this.vx = 0;
  }

  update(dt, player) {
    const prevX = this.x;
    this.x += this.dir * this.speed * dt;
    if (Math.abs(this.x - this.startX) >= this.dx) {
      this.dir *= -1;
    }
    this.vx = (this.x - prevX) / dt;

    // If player is standing on this platform, carry them along
    if (player && player.groundObj === this) {
      player.x += this.vx * dt;
    }
  }

  draw(ctx, cameraX) {
    ctx.save();
    ctx.translate(this.x - cameraX, this.y);

    ctx.fillStyle = '#4CAF50';
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(0, 0, this.w, this.h, [8, 8, 4, 4]);
    } else {
      ctx.rect(0, 0, this.w, this.h);
    }
    ctx.fill();

    ctx.fillStyle = '#795548';
    ctx.fillRect(0, 8, this.w, this.h - 8);

    ctx.strokeStyle = '#2E7D32';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Mechanical cog center detail
    ctx.fillStyle = '#FFE082';
    ctx.beginPath();
    ctx.arc(this.w / 2, this.h / 2 + 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ==========================================
// 6. BLOCKY ENEMY
// ==========================================
export class BlockyEnemy {
  constructor(x, y, range = 100) {
    this.startX = x;
    this.startY = y;
    this.x = x;
    this.y = y;
    this.size = 38;
    this.range = range;
    this.speed = 65;
    this.dir = 1;
    this.isDead = false;
    this.squishTimer = 0;
  }

  reset() {
    this.x = this.startX;
    this.y = this.startY;
    this.dir = 1;
    this.isDead = false;
    this.squishTimer = 0;
  }

  update(dt, player, soundEngine, particleSystem, onPlayerHurt) {
    if (this.isDead) {
      this.squishTimer += dt;
      return;
    }

    this.x += this.dir * this.speed * dt;
    if (Math.abs(this.x - this.startX) > this.range) {
      this.dir *= -1;
    }

    // Collision with player
    const pLeft = player.x - player.radius;
    const pRight = player.x + player.radius;
    const pTop = player.y - player.radius;
    const pBottom = player.y + player.radius;

    if (pRight > this.x && pLeft < this.x + this.size &&
        pBottom > this.y && pTop < this.y + this.size) {
      // If player jumps on top of enemy
      if (player.vy > 0 && pBottom - player.vy * dt <= this.y + 16) {
        this.isDead = true;
        player.vy = -540; // Bounce up after kill
        player.triggerLandSquash(0.35, soundEngine);
        if (soundEngine) soundEngine.playPop();
        if (particleSystem) {
          particleSystem.createDust(this.x + this.size / 2, this.y + this.size / 2, 14, '#9C27B0');
        }
      } else {
        // Player got bumped from side
        onPlayerHurt();
      }
    }
  }

  draw(ctx, cameraX) {
    if (this.isDead && this.squishTimer > 0.4) return;
    ctx.save();
    ctx.translate(this.x - cameraX, this.y);

    if (this.isDead) {
      ctx.scale(1.4, 0.25);
    }

    // Grumpy Blocky Body
    ctx.fillStyle = '#8E44AD';
    ctx.fillRect(0, 0, this.size, this.size);
    ctx.strokeStyle = '#5B2C6F';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, this.size, this.size);

    // Grumpy slanted eyebrows
    ctx.fillStyle = '#2C3E50';
    ctx.beginPath();
    if (this.dir > 0) {
      ctx.moveTo(8, 9); ctx.lineTo(18, 13);
      ctx.moveTo(22, 13); ctx.lineTo(32, 9);
    } else {
      ctx.moveTo(6, 12); ctx.lineTo(16, 9);
      ctx.moveTo(20, 9); ctx.lineTo(30, 12);
    }
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#1A252F';
    ctx.stroke();

    // Eyes
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(9, 14, 7, 7);
    ctx.fillRect(22, 14, 7, 7);

    ctx.fillStyle = '#000000';
    const pupilOff = this.dir > 0 ? 3 : 0;
    ctx.fillRect(9 + pupilOff, 15, 4, 5);
    ctx.fillRect(22 + pupilOff, 15, 4, 5);

    // Grumpy Zigzag Teeth
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, 29);
    ctx.lineTo(14, 25);
    ctx.lineTo(19, 29);
    ctx.lineTo(24, 25);
    ctx.lineTo(28, 29);
    ctx.stroke();

    ctx.restore();
  }
}

// ==========================================
// 7. CHECKPOINT FLAG
// ==========================================
export class Checkpoint {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.passed = false;
    this.waveAnim = 0;
  }

  update(dt, player, soundEngine, particleSystem) {
    this.waveAnim += dt * 5;
    if (!this.passed) {
      if (Math.abs(player.x - this.x) < 35 && Math.abs(player.y - this.y) < 60) {
        this.passed = true;
        player.checkpointX = this.x;
        player.checkpointY = this.y - 20;
        if (soundEngine) soundEngine.playCheckpoint();
        if (particleSystem) particleSystem.createConfetti(this.x, this.y - 40, 18);
      }
    }
  }

  draw(ctx, cameraX) {
    ctx.save();
    ctx.translate(this.x - cameraX, this.y);

    // Pole
    ctx.fillStyle = '#9E9E9E';
    ctx.fillRect(0, -50, 5, 50);

    // Base
    ctx.fillStyle = '#616161';
    ctx.fillRect(-6, -4, 17, 6);

    // Flag (Red turns to Bright Green when reached)
    ctx.fillStyle = this.passed ? '#00E676' : '#FF5252';
    const wave = Math.sin(this.waveAnim) * 4;

    ctx.beginPath();
    ctx.moveTo(5, -50);
    ctx.quadraticCurveTo(20, -42 + wave, 35, -40);
    ctx.lineTo(35, -25);
    ctx.quadraticCurveTo(20, -27 + wave, 5, -25);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }
}

// ==========================================
// 8. GOAL FLAG
// ==========================================
export class GoalFlag {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.wave = 0;
  }

  update(dt, player) {
    this.wave += dt * 4;
    return Math.abs(player.x - this.x) < 35 && Math.abs(player.y - this.y) < 60;
  }

  draw(ctx, cameraX) {
    ctx.save();
    ctx.translate(this.x - cameraX, this.y);

    // Golden Pole
    ctx.fillStyle = '#FFC107';
    ctx.fillRect(0, -70, 7, 70);
    ctx.beginPath();
    ctx.arc(3.5, -72, 6, 0, Math.PI * 2);
    ctx.fill();

    // Checkered Finish Flag
    const w = 40;
    const h = 32;
    const startY = -68;

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        ctx.fillStyle = (row + col) % 2 === 0 ? '#FFFFFF' : '#212121';
        const waveX = Math.sin(this.wave + row * 0.5) * 3;
        ctx.fillRect(7 + col * (w / 4) + waveX, startY + row * (h / 4), w / 4, h / 4);
      }
    }
    ctx.restore();
  }
}

// ==========================================
// 9. BOSS: ROCKY THE GIANT BOULDER
// ==========================================
export class RockyBoss {
  constructor(x, y) {
    this.startX = x;
    this.startY = y;
    this.x = x;
    this.y = y;
    this.radius = 62; // Giant rolling boulder
    this.vx = 190;
    this.vy = 0;
    this.speed = 190;
    this.dir = 1;
    this.rollAngle = 0;

    // Health & State
    this.maxHealth = 3;
    this.health = 3;
    this.isDead = false;
    this.isDizzy = false;
    this.dizzyTimer = 0;
    this.dizzyDuration = 4.2; // Generous window for kid to stomp
    this.invulnerableTimer = 0;

    // Arena bounds (Level 4 bedrock walls)
    this.minX = 260;
    this.maxX = 1880;

    // Animation timers
    this.rumbleCooldown = 0;
    this.dizzyStarAngle = 0;
  }

  reset() {
    this.x = this.startX;
    this.y = this.startY;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isDizzy = false;
    this.dizzyTimer = 0;
    this.speed = 190;
    this.dir = 1;
    this.vx = 190;
    this.invulnerableTimer = 0;
    this.updateBossHeartsUI();
  }

  update(dt, player, soundEngine, particleSystem, game) {
    if (this.isDead) return;

    if (this.invulnerableTimer > 0) {
      this.invulnerableTimer -= dt;
    }

    // State 1: Dizzy / Stunned after slamming bedrock wall
    if (this.isDizzy) {
      this.dizzyTimer -= dt;
      this.dizzyStarAngle += dt * 4;
      this.vx = 0;

      const tag = document.getElementById('bossHintTag');
      if (tag) {
        tag.textContent = "STOMP ON ROCKY NOW!";
        tag.style.background = "#2ecc71";
      }

      // Check if Red Ball jumps / stomps on Rocky while dizzy
      const distSq = (player.x - this.x) ** 2 + (player.y - this.y) ** 2;
      const combinedR = player.radius + this.radius;

      if (distSq < combinedR * combinedR) {
        if (player.vy > -50 && player.y < this.y - 15 && this.invulnerableTimer <= 0) {
          this.takeDamage(soundEngine, particleSystem, game);
          player.vy = -680; // High bounce rebound
          player.triggerLandSquash(0.4, soundEngine);
          return;
        } else if (player.y >= this.y - 15 && this.invulnerableTimer <= 0) {
          player.vx = (player.x < this.x ? -200 : 200);
        }
      }

      if (this.dizzyTimer <= 0) {
        this.isDizzy = false;
        this.dir = (player.x > this.x) ? 1 : -1;
        this.speed = 210 + (3 - this.health) * 45;
        this.vx = this.dir * this.speed;

        const tag = document.getElementById('bossHintTag');
        if (tag) {
          tag.textContent = "LEAD HIM INTO BEDROCK WALLS!";
          tag.style.background = "#e74c3c";
        }
      }
      return;
    }

    // State 2: Rolling & Chasing
    this.x += this.dir * this.speed * dt;
    this.rollAngle += (this.dir * this.speed * dt) / this.radius;

    // Rhythmic rolling rumble & dust
    this.rumbleCooldown -= dt;
    if (this.rumbleCooldown <= 0) {
      this.rumbleCooldown = 0.28;
      if (particleSystem) {
        particleSystem.createDust(this.x, this.y + this.radius - 2, 4, '#95a5a6');
      }
    }

    // Hit arena bedrock walls -> Becomes STUNNED!
    if (this.x >= this.maxX && this.dir > 0) {
      this.x = this.maxX;
      this.triggerWallSlam(soundEngine, particleSystem, game, -1);
    } else if (this.x <= this.minX && this.dir < 0) {
      this.x = this.minX;
      this.triggerWallSlam(soundEngine, particleSystem, game, 1);
    }

    // Check collision with Red Ball while active
    const distSq = (player.x - this.x) ** 2 + (player.y - this.y) ** 2;
    const combinedR = player.radius + this.radius;

    if (distSq < combinedR * combinedR) {
      if (player.vy > 400 && player.y < this.y - 30 && this.invulnerableTimer <= 0) {
        this.takeDamage(soundEngine, particleSystem, game);
        player.vy = -720;
      } else {
        game.handlePlayerHurt();
      }
    }
  }

  triggerWallSlam(soundEngine, particleSystem, game, reboundDir) {
    this.isDizzy = true;
    this.dizzyTimer = this.dizzyDuration;
    this.dir = reboundDir;

    if (soundEngine) {
      soundEngine.playBoulderImpact(0.85);
      soundEngine.playDizzy();
    }
    if (game) game.screenShake = 22;
    if (particleSystem) {
      particleSystem.createRockDebris(this.x + (reboundDir < 0 ? 30 : -30), this.y, 20);
      particleSystem.createDust(this.x, this.y + this.radius, 16, '#7f8c8d');
    }
  }

  takeDamage(soundEngine, particleSystem, game) {
    this.health--;
    this.invulnerableTimer = 1.0;
    this.isDizzy = false;

    if (soundEngine) {
      soundEngine.playPop();
      soundEngine.playBoulderImpact(0.7);
    }
    if (game) game.screenShake = 18;
    if (particleSystem) {
      particleSystem.createRockDebris(this.x, this.y, 25);
      particleSystem.createConfetti(this.x, this.y - 30, 20);
    }

    this.updateBossHeartsUI();

    if (this.health <= 0) {
      this.die(soundEngine, particleSystem, game);
    } else {
      this.dir = (game.player.x > this.x) ? 1 : -1;
      this.speed = 220 + (3 - this.health) * 55;
      this.vx = this.dir * this.speed;

      const tag = document.getElementById('bossHintTag');
      if (tag) {
        tag.textContent = "HE'S FASTER! TRICK HIM AGAIN!";
        tag.style.background = "#e67e22";
      }
    }
  }

  updateBossHeartsUI() {
    for (let i = 1; i <= 3; i++) {
      const heartEl = document.getElementById(`bHeart${i}`);
      if (heartEl) {
        if (i > this.health) {
          heartEl.classList.add('lost');
        } else {
          heartEl.classList.remove('lost');
        }
      }
    }
  }

  die(soundEngine, particleSystem, game) {
    this.isDead = true;
    if (soundEngine) soundEngine.playBossDefeat();
    if (game) game.screenShake = 30;

    if (particleSystem) {
      particleSystem.createRockDebris(this.x, this.y, 60);
      particleSystem.createConfetti(this.x, this.y - 40, 90);
    }

    const bossHud = document.getElementById('boss-hud');
    if (bossHud) bossHud.classList.remove('active');

    setTimeout(() => {
      document.getElementById('finishModal').classList.add('active');
    }, 1200);
  }

  draw(ctx, cameraX) {
    if (this.isDead) return;

    ctx.save();
    ctx.translate(this.x - cameraX, this.y);

    // Boulder shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, this.radius + 2, this.radius * 0.95, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Damage flash
    if (this.invulnerableTimer > 0 && Math.floor(Date.now() / 80) % 2 === 0) {
      ctx.globalAlpha = 0.55;
    }

    // Dizzy quiver
    if (this.isDizzy) {
      const quiverX = (Math.random() - 0.5) * 4;
      ctx.translate(quiverX, 0);
    }

    // 1. Giant Stone Boulder Gradient Body
    const grad = ctx.createRadialGradient(-18, -20, 10, 0, 0, this.radius);
    grad.addColorStop(0, '#bdc3c7');
    grad.addColorStop(0.35, '#95a5a6');
    grad.addColorStop(0.75, '#7f8c8d');
    grad.addColorStop(1, '#34495e');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 4;
    ctx.stroke();

    // 2. Rolling texture / cracks / moss patches
    ctx.save();
    ctx.rotate(this.rollAngle);

    // Rocky Cracks
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-25, -20);
    ctx.lineTo(-5, -10);
    ctx.lineTo(15, -28);
    ctx.moveTo(0, 10);
    ctx.lineTo(25, 25);
    ctx.lineTo(40, 15);
    ctx.moveTo(-35, 15);
    ctx.lineTo(-15, 30);
    ctx.stroke();

    // Moss patches
    ctx.fillStyle = '#27ae60';
    ctx.beginPath();
    ctx.arc(-24, 25, 12, 0, Math.PI * 2);
    ctx.arc(32, -18, 14, 0, Math.PI * 2);
    ctx.arc(-10, -35, 10, 0, Math.PI * 2);
    ctx.fill();

    // Stone craters
    ctx.fillStyle = 'rgba(44, 62, 80, 0.4)';
    ctx.beginPath();
    ctx.arc(15, -5, 8, 0, Math.PI * 2);
    ctx.arc(-20, -10, 6, 0, Math.PI * 2);
    ctx.arc(5, 30, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // 3. Grumpy Stone Face
    const faceDir = this.isDizzy ? 0 : this.dir;
    const faceX = faceDir * 12;
    const faceY = -6;

    if (this.isDizzy) {
      ctx.strokeStyle = '#2c3e50';
      ctx.lineWidth = 3.5;
      [-16, 16].forEach(ex => {
        ctx.beginPath();
        ctx.moveTo(ex - 8, faceY - 8); ctx.lineTo(ex + 8, faceY + 8);
        ctx.moveTo(ex + 8, faceY - 8); ctx.lineTo(ex - 8, faceY + 8);
        ctx.stroke();
      });

      ctx.beginPath();
      ctx.moveTo(-16, faceY + 22);
      ctx.quadraticCurveTo(-8, faceY + 14, 0, faceY + 22);
      ctx.quadraticCurveTo(8, faceY + 30, 16, faceY + 22);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#2c3e50';
      ctx.beginPath();
      ctx.moveTo(faceX - 28, faceY - 14); ctx.lineTo(faceX - 4, faceY - 4);
      ctx.moveTo(faceX + 4, faceY - 4); ctx.lineTo(faceX + 28, faceY - 14);
      ctx.strokeStyle = '#1a252f';
      ctx.lineWidth = 5;
      ctx.stroke();

      ctx.fillStyle = '#ecf0f1';
      ctx.beginPath();
      ctx.arc(faceX - 16, faceY, 9, 0, Math.PI * 2);
      ctx.arc(faceX + 16, faceY, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2c3e50';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#e74c3c';
      const pOff = this.dir * 4;
      ctx.beginPath();
      ctx.arc(faceX - 16 + pOff, faceY, 4.5, 0, Math.PI * 2);
      ctx.arc(faceX + 16 + pOff, faceY, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#2c3e50';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(faceX - 18, faceY + 22);
      ctx.lineTo(faceX - 9, faceY + 16);
      ctx.lineTo(faceX, faceY + 22);
      ctx.lineTo(faceX + 9, faceY + 16);
      ctx.lineTo(faceX + 18, faceY + 22);
      ctx.stroke();
    }

    // 4. Dizzy orbiting cartoon stars
    if (this.isDizzy) {
      for (let i = 0; i < 4; i++) {
        const angle = this.dizzyStarAngle + (i * Math.PI / 2);
        const sx = Math.cos(angle) * (this.radius + 18);
        const sy = -this.radius - 8 + Math.sin(angle) * 8;

        ctx.fillStyle = '#f1c40f';
        ctx.beginPath();
        ctx.arc(sx, sy, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#d35400';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    ctx.restore();
  }
}
