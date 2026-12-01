import { arcadeAudio } from '../utils/audio';

const BALL_RADIUS = 20;
const GRAVITY = 1450;
const MAX_VX = 320;
const GROUND_ACCEL = 2200;
const AIR_ACCEL = 1600;
const GROUND_FRICTION = 1900;
const AIR_FRICTION = 450;
const JUMP_VY = -610;
const COYOTE_MAX = 0.11;
const JUMP_BUFFER_MAX = 0.12;

export function createGameState(level) {
  return {
    status: 'PLAYING', // 'PLAYING' | 'PAUSED' | 'GAME_OVER' | 'LEVEL_COMPLETE'
    lives: 3,
    score: 0,
    elapsed: 0,
    hadDeath: false,
    ball: {
      x: level.spawn.x,
      y: level.spawn.y,
      vx: 0,
      vy: 0,
      r: BALL_RADIUS,
      angle: 0,
      scaleX: 1,
      scaleY: 1,
      onGround: false,
      coyoteTime: 0,
      jumpBuffer: 0,
      invulnTime: 0,
    },
    respawnPoint: { x: level.spawn.x, y: level.spawn.y },
    ringsCollected: new Set(),
    activatedCheckpoints: new Set(),
    platforms: level.platforms.map((p) => ({
      ...p,
      baseX: p.x,
      baseY: p.y,
      currX: p.x,
      currY: p.y,
      prevX: p.x,
      prevY: p.y,
    })),
    patrols: level.patrols.map((pt) => ({
      ...pt,
      baseX: pt.x,
      currX: pt.x,
      dir: 1,
    })),
    particles: [],
    floatingTexts: [],
    cameraX: 0,
    lastHazardReason: '',
  };
}

function spawnParticles(state, x, y, color, count = 12, speed = 180) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const mag = speed * (0.45 + Math.random() * 0.7);
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * mag,
      vy: Math.sin(angle) * mag - 40,
      r: 3 + Math.random() * 4,
      color,
      life: 0.45 + Math.random() * 0.25,
      maxLife: 0.7,
    });
  }
}

function spawnFloatingText(state, x, y, text, color = '#ffdf9f', textColor = '#261a00') {
  state.floatingTexts.push({
    x,
    y,
    text,
    color,
    textColor,
    life: 0.9,
    maxLife: 0.9,
  });
}

function triggerHazardHit(state, reason, onStatusChange) {
  if (state.ball.invulnTime > 0 || state.status !== 'PLAYING') return;

  state.hadDeath = true;
  state.lives -= 1;
  state.lastHazardReason = reason;
  spawnParticles(state, state.ball.x, state.ball.y, '#e7112d', 18, 240);
  arcadeAudio.playPop();

  if (state.lives <= 0) {
    state.status = 'GAME_OVER';
    arcadeAudio.playGameOver();
    onStatusChange?.('GAME_OVER');
  } else {
    state.ball.x = state.respawnPoint.x;
    state.ball.y = state.respawnPoint.y;
    state.ball.vx = 0;
    state.ball.vy = 0;
    state.ball.invulnTime = 1.3;
    state.ball.scaleX = 1;
    state.ball.scaleY = 1;
    spawnFloatingText(state, state.ball.x, state.ball.y - 30, `${state.lives} LIVES LEFT`, '#ffdad6', '#93000a');
  }
}

export function stepGame(state, level, input, rawDt, viewportWidth, callbacks = {}) {
  if (state.status !== 'PLAYING') return;

  const dt = Math.min(rawDt, 0.045);
  state.elapsed += dt;

  const ball = state.ball;
  if (ball.invulnTime > 0) {
    ball.invulnTime = Math.max(0, ball.invulnTime - dt);
  }

  // Update moving platforms
  for (const p of state.platforms) {
    p.prevX = p.currX;
    p.prevY = p.currY;
    if (p.type === 'moving') {
      const phase = state.elapsed * (p.speed || 1.5);
      if (p.moveRangeX) {
        p.currX = p.baseX + Math.sin(phase) * p.moveRangeX;
      }
      if (p.moveRangeY) {
        p.currY = p.baseY + Math.sin(phase) * p.moveRangeY;
      }
    }
  }

  // Update patrol hazards
  for (const pt of state.patrols) {
    pt.currX += pt.dir * pt.speed * dt;
    if (pt.currX > pt.baseX + pt.rangeX) {
      pt.currX = pt.baseX + pt.rangeX;
      pt.dir = -1;
    } else if (pt.currX < pt.baseX - pt.rangeX) {
      pt.currX = pt.baseX - pt.rangeX;
      pt.dir = 1;
    }
  }

  // Horizontal movement
  const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const accel = ball.onGround ? GROUND_ACCEL : AIR_ACCEL;
  const friction = ball.onGround ? GROUND_FRICTION : AIR_FRICTION;

  if (moveDir !== 0) {
    ball.vx += moveDir * accel * dt;
    if (ball.vx > MAX_VX) ball.vx = MAX_VX;
    if (ball.vx < -MAX_VX) ball.vx = -MAX_VX;
  } else {
    if (Math.abs(ball.vx) <= friction * dt) {
      ball.vx = 0;
    } else {
      ball.vx -= Math.sign(ball.vx) * friction * dt;
    }
  }

  // Coyote time & jump buffer
  if (ball.onGround) {
    ball.coyoteTime = COYOTE_MAX;
  } else {
    ball.coyoteTime = Math.max(0, ball.coyoteTime - dt);
  }

  if (input.jumpPressed) {
    ball.jumpBuffer = JUMP_BUFFER_MAX;
    input.jumpPressed = false;
  } else {
    ball.jumpBuffer = Math.max(0, ball.jumpBuffer - dt);
  }

  // Execute jump
  if (ball.jumpBuffer > 0 && ball.coyoteTime > 0) {
    ball.vy = JUMP_VY;
    ball.onGround = false;
    ball.coyoteTime = 0;
    ball.jumpBuffer = 0;
    ball.scaleX = 0.82;
    ball.scaleY = 1.22;
    arcadeAudio.playJump();
    spawnParticles(state, ball.x, ball.y + ball.r, '#ffffff', 6, 90);
  }

  // Gravity
  ball.vy += GRAVITY * dt;
  if (ball.vy > 980) ball.vy = 980;

  // Move X & resolve horizontal collisions
  ball.x += ball.vx * dt;
  if (ball.x - ball.r < 0) {
    ball.x = ball.r;
    ball.vx = 0;
  }
  if (ball.x + ball.r > level.width) {
    ball.x = level.width - ball.r;
    ball.vx = 0;
  }

  for (const p of state.platforms) {
    if (
      ball.x + ball.r > p.currX &&
      ball.x - ball.r < p.currX + p.w &&
      ball.y + ball.r > p.currY + 4 &&
      ball.y - ball.r < p.currY + p.h - 4
    ) {
      if (ball.vx > 0) {
        ball.x = p.currX - ball.r;
        ball.vx = 0;
      } else if (ball.vx < 0) {
        ball.x = p.currX + p.w + ball.r;
        ball.vx = 0;
      }
    }
  }

  // Move Y & resolve vertical collisions
  const prevBottom = ball.y + ball.r;
  ball.y += ball.vy * dt;
  let landedPlatform = null;
  ball.onGround = false;

  for (const p of state.platforms) {
    const overlapX = ball.x + ball.r * 0.82 > p.currX && ball.x - ball.r * 0.82 < p.currX + p.w;
    if (!overlapX) continue;

    // Landing on top
    if (ball.vy >= 0 && prevBottom <= p.prevY + 14 && ball.y + ball.r >= p.currY) {
      const impactVy = ball.vy;
      ball.y = p.currY - ball.r;
      if (impactVy > 260 && !input.jumpHeld) {
        ball.vy = -impactVy * 0.24;
        ball.scaleX = 1.24;
        ball.scaleY = 0.76;
        arcadeAudio.playBounce();
      } else {
        ball.vy = 0;
      }
      ball.onGround = true;
      landedPlatform = p;
    } else if (
      ball.vy < 0 &&
      ball.y - ball.r <= p.currY + p.h &&
      ball.y + ball.r > p.currY + p.h
    ) {
      // Hitting ceiling
      ball.y = p.currY + p.h + ball.r;
      ball.vy = 40;
    }
  }

  // Carry ball on moving platform
  if (landedPlatform && landedPlatform.type === 'moving') {
    ball.x += landedPlatform.currX - landedPlatform.prevX;
    ball.y += landedPlatform.currY - landedPlatform.prevY;
  }

  // Rotate ball proportionally to horizontal speed
  ball.angle += (ball.vx * dt) / ball.r;

  // Spring squash/stretch back to 1
  ball.scaleX += (1 - ball.scaleX) * Math.min(1, dt * 14);
  ball.scaleY += (1 - ball.scaleY) * Math.min(1, dt * 14);

  // Trampolines
  for (const tr of level.trampolines || []) {
    if (
      ball.x + ball.r * 0.7 > tr.x &&
      ball.x - ball.r * 0.7 < tr.x + tr.w &&
      ball.y + ball.r >= tr.y &&
      ball.y + ball.r <= tr.y + tr.h + 14 &&
      ball.vy >= -40
    ) {
      ball.y = tr.y - ball.r;
      ball.vy = -(tr.power || 860);
      ball.onGround = false;
      ball.scaleX = 0.74;
      ball.scaleY = 1.32;
      arcadeAudio.playSpring();
      spawnParticles(state, tr.x + tr.w / 2, tr.y, '#ffdf9f', 10, 160);
      spawnFloatingText(state, tr.x + tr.w / 2, tr.y - 16, 'BOING!', '#ffdad7', '#930017');
    }
  }

  // Collect Golden Rings
  for (const ring of level.rings) {
    if (state.ringsCollected.has(ring.id)) continue;
    const dx = ball.x - ring.x;
    const dy = ball.y - ring.y;
    if (Math.hypot(dx, dy) < ball.r + ring.r - 4) {
      state.ringsCollected.add(ring.id);
      state.score += 500;
      arcadeAudio.playRing();
      spawnParticles(state, ring.x, ring.y, '#f9bd22', 14, 180);
      spawnFloatingText(state, ring.x, ring.y - 20, '+500 PTS');
      callbacks.onRingCollect?.(state.ringsCollected.size, level.rings.length);
    }
  }

  // Checkpoints
  for (const cp of level.checkpoints || []) {
    if (state.activatedCheckpoints.has(cp.id)) continue;
    if (Math.abs(ball.x - cp.x) < 28 && Math.abs(ball.y - (cp.y - 36)) < 56) {
      state.activatedCheckpoints.add(cp.id);
      state.respawnPoint = { x: cp.x, y: cp.y - ball.r - 4 };
      arcadeAudio.playCheckpoint();
      spawnParticles(state, cp.x, cp.y - 50, '#40c2fd', 12, 140);
      spawnFloatingText(state, cp.x, cp.y - 80, 'CHECKPOINT!', '#c4e7ff', '#004d6a');
    }
  }

  // Spikes collision
  for (const sp of level.spikes || []) {
    const pad = 6;
    if (
      ball.x + ball.r - pad > sp.x &&
      ball.x - ball.r + pad < sp.x + sp.w &&
      ball.y + ball.r - pad > sp.y &&
      ball.y - ball.r + pad < sp.y + sp.h
    ) {
      triggerHazardHit(state, 'Popped on steel spikes!', callbacks.onStatusChange);
      break;
    }
  }

  // Patrol hazards collision
  for (const pt of state.patrols) {
    const dist = Math.hypot(ball.x - pt.currX, ball.y - pt.y);
    if (dist < ball.r + pt.r - 4) {
      triggerHazardHit(state, 'Hit by a patrol hazard!', callbacks.onStatusChange);
      break;
    }
  }

  // Pitfall check
  if (ball.y - ball.r > level.height + 50) {
    triggerHazardHit(state, 'Fell into a bottomless gap!', callbacks.onStatusChange);
  }

  // Exit Gate check (unlocks when all rings collected)
  const exitUnlocked = state.ringsCollected.size >= level.rings.length;
  if (exitUnlocked) {
    const ex = level.exit;
    if (
      ball.x + ball.r > ex.x &&
      ball.x - ball.r < ex.x + ex.w &&
      ball.y + ball.r > ex.y &&
      ball.y - ball.r < ex.y + ex.h
    ) {
      state.status = 'LEVEL_COMPLETE';
      const timeBonus = Math.max(0, Math.round((level.targetTime - state.elapsed) * 50));
      const ringBonus = state.ringsCollected.size * 250;
      state.score += timeBonus + ringBonus;
      arcadeAudio.playVictory();
      callbacks.onStatusChange?.('LEVEL_COMPLETE');
    }
  }

  // Update camera
  const targetCamX = Math.max(0, Math.min(level.width - viewportWidth, ball.x - viewportWidth * 0.38));
  state.cameraX += (targetCamX - state.cameraX) * Math.min(1, dt * 8);

  // Update particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 420 * dt;
    p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }

  // Update floating texts
  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const ft = state.floatingTexts[i];
    ft.y -= 38 * dt;
    ft.life -= dt;
    if (ft.life <= 0) state.floatingTexts.splice(i, 1);
  }
}
