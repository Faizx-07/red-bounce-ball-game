/**
 * Red Bounce Ball - Player Character
 * 2D rigid-body circle physics, rolling rotation, squash & stretch deformation,
 * and expressive cartoon facial features matching Stitch designs.
 */
export class Player {
  constructor(x, y) {
    this.startX = x;
    this.startY = y;
    this.radius = 24;
    this.rollAngle = 0;
    this.eyeTargetLook = 1; // 1 = right, -1 = left

    // Squash & Stretch state
    this.scaleX = 1;
    this.scaleY = 1;

    // Movement physics parameters (tuned for responsive kid-friendly feel)
    this.accel = 1250;
    this.maxSpeed = 390;
    this.friction = 0.88;
    this.jumpForce = -680;
    this.gravity = 1450;
    this.onGround = false;
    this.groundObj = null;

    // Health & Checkpoints
    this.maxLives = 3;
    this.lives = 3;
    this.checkpointX = x;
    this.checkpointY = y;
    this.invulnerableTimer = 0;
    this.isDead = false;

    this.reset(x, y);
  }

  reset(x = this.checkpointX, y = this.checkpointY) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.scaleX = 1;
    this.scaleY = 1;
    this.onGround = false;
    this.groundObj = null;
    this.invulnerableTimer = 1.0;
  }

  fullReset(startX = this.startX, startY = this.startY) {
    this.lives = this.maxLives;
    this.checkpointX = startX;
    this.checkpointY = startY;
    this.isDead = false;
    this.reset(startX, startY);
  }

  takeDamage() {
    if (this.invulnerableTimer > 0) return false;
    this.lives--;
    this.invulnerableTimer = 1.5;
    if (this.lives <= 0) {
      this.isDead = true;
    }
    return true;
  }

  update(dt, input, soundEngine, particleSystem) {
    if (this.invulnerableTimer > 0) {
      this.invulnerableTimer -= dt;
    }

    // 1. Horizontal movement input
    if (input.left) {
      this.vx -= this.accel * dt;
      this.eyeTargetLook = -1;
    } else if (input.right) {
      this.vx += this.accel * dt;
      this.eyeTargetLook = 1;
    } else {
      this.vx *= Math.pow(this.friction, dt * 60);
      if (Math.abs(this.vx) < 5) this.vx = 0;
    }

    // Cap horizontal velocity
    if (this.vx > this.maxSpeed) this.vx = this.maxSpeed;
    if (this.vx < -this.maxSpeed) this.vx = -this.maxSpeed;

    // 2. Jump input
    if (input.jump && this.onGround) {
      this.vy = this.jumpForce;
      this.onGround = false;
      this.groundObj = null;

      // Elastic jump stretch
      this.scaleX = 0.82;
      this.scaleY = 1.25;

      soundEngine.playJump();
      if (particleSystem) {
        particleSystem.createDust(this.x, this.y + this.radius, 6, '#C8E6C9');
      }
    }

    // 3. Gravity
    this.vy += this.gravity * dt;

    // 4. Update Position & Rolling
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Angular rolling proportional to horizontal displacement
    this.rollAngle += (this.vx * dt) / this.radius;

    // 5. Restore squash & stretch smoothly back to circle (1.0, 1.0)
    this.scaleX += (1 - this.scaleX) * 12 * dt;
    this.scaleY += (1 - this.scaleY) * 12 * dt;

    // Velocity-based dynamic stretch when falling fast
    if (!this.onGround && Math.abs(this.vy) > 300) {
      const stretchAmount = Math.min(0.25, Math.abs(this.vy) / 2200);
      this.scaleY = 1 + stretchAmount;
      this.scaleX = 1 - stretchAmount * 0.7;
    }
  }

  triggerLandSquash(intensity = 0.28, soundEngine) {
    this.scaleX = 1 + intensity;
    this.scaleY = 1 - intensity * 0.75;
    if (soundEngine) {
      soundEngine.playThud(intensity);
    }
  }

  draw(ctx, cameraX) {
    ctx.save();
    ctx.translate(this.x - cameraX, this.y);

    // Invulnerability blink
    if (this.invulnerableTimer > 0 && Math.floor(Date.now() / 90) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }

    // Apply cartoon Squash & Stretch
    ctx.scale(this.scaleX, this.scaleY);

    // Ball Ground Shadow (rendered under ball, unscaled vertically)
    ctx.save();
    ctx.scale(1 / this.scaleX, 1 / this.scaleY);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, this.radius + 2, this.radius * 0.9, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 1. Red Ball Main Body (3D Spherical Gradient)
    const grad = ctx.createRadialGradient(-7, -8, 4, 0, 0, this.radius);
    grad.addColorStop(0, '#FF6B6B');
    grad.addColorStop(0.35, '#FF2A2A');
    grad.addColorStop(0.85, '#D61A1A');
    grad.addColorStop(1, '#8E0000');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();

    // Subtle outline for storybook pop
    ctx.strokeStyle = '#680000';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // 2. Ball Texture Rotator (so rolling looks obvious and satisfying)
    ctx.save();
    ctx.rotate(this.rollAngle);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 0.65, 0, Math.PI * 1.2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath();
    ctx.arc(this.radius * 0.45, -this.radius * 0.25, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 3. Cute Cartoon Eyes (remain oriented forward in travel direction)
    const eyeOffsetX = this.eyeTargetLook * 6;
    const eyeY = -4;

    // Sclera (Whites)
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(eyeOffsetX - 5, eyeY, 5.5, 7.5, 0, 0, Math.PI * 2);
    ctx.ellipse(eyeOffsetX + 5, eyeY, 5.5, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark border on eyes
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Pupils looking in direction
    ctx.fillStyle = '#222222';
    const pupilX = eyeOffsetX + this.eyeTargetLook * 2;
    ctx.beginPath();
    ctx.arc(pupilX - 5, eyeY + 1, 3, 0, Math.PI * 2);
    ctx.arc(pupilX + 5, eyeY + 1, 3, 0, Math.PI * 2);
    ctx.fill();

    // Pupil Sparkles
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(pupilX - 6, eyeY - 1, 1.3, 0, Math.PI * 2);
    ctx.arc(pupilX + 4, eyeY - 1, 1.3, 0, Math.PI * 2);
    ctx.fill();

    // Rosy Cheeks
    ctx.fillStyle = 'rgba(255, 100, 100, 0.45)';
    ctx.beginPath();
    ctx.arc(eyeOffsetX - 11, eyeY + 7, 3.5, 0, Math.PI * 2);
    ctx.arc(eyeOffsetX + 11, eyeY + 7, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Cheerful Smile
    ctx.strokeStyle = '#440000';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(eyeOffsetX, eyeY + 5, 5, 0.2, Math.PI - 0.2);
    ctx.stroke();

    ctx.restore();
  }
}
