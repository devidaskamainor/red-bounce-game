const BIOME_PALETTES = {
  meadow: {
    skyTop: '#7bd0ff',
    skyMid: '#c4e7ff',
    skyBot: '#e7eeff',
    farHill: '#40c2fd',
    nearHill: '#52b788',
    nearHillDark: '#208b3a',
    earth: '#8b5a2b',
    grass: '#38b000',
    grassBorder: '#2d6a4f',
  },
  cavern: {
    skyTop: '#1e293b',
    skyMid: '#263143',
    skyBot: '#334155',
    farHill: '#1d4ed8',
    nearHill: '#3b82f6',
    nearHillDark: '#1e3a8a',
    earth: '#334155',
    grass: '#38bdf8',
    grassBorder: '#0284c7',
  },
  sky: {
    skyTop: '#38bdf8',
    skyMid: '#bae6fd',
    skyBot: '#f0f9ff',
    farHill: '#7dd3fc',
    nearHill: '#4ade80',
    nearHillDark: '#16a34a',
    earth: '#7c5338',
    grass: '#22c55e',
    grassBorder: '#15803d',
  },
};

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function renderGame(ctx, state, level, viewW, viewH, visualFilter = 'hd') {
  const palette = BIOME_PALETTES[level.biome] || BIOME_PALETTES.meadow;
  const camX = state.cameraX;
  const scaleY = viewH / level.height;

  ctx.save();
  ctx.scale(scaleY, scaleY);
  const logicalW = viewW / scaleY;

  // 1. Sky Background
  const skyGrad = ctx.createLinearGradient(0, 0, 0, level.height);
  skyGrad.addColorStop(0, palette.skyTop);
  skyGrad.addColorStop(0.6, palette.skyMid);
  skyGrad.addColorStop(1, palette.skyBot);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, logicalW, level.height);

  // 2. Parallax Clouds & Hills
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 340 - camX * 0.18) % (logicalW + 300)) - 100;
    const cy = 65 + (i % 3) * 45;
    ctx.fillStyle = level.biome === 'cavern' ? 'rgba(148,163,184,0.16)' : 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.arc(cx + 24, cy - 10, 30, 0, Math.PI * 2);
    ctx.arc(cx + 52, cy, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far hills
  ctx.fillStyle = palette.farHill;
  ctx.globalAlpha = 0.28;
  for (let i = -1; i < 6; i++) {
    const hx = i * 380 - (camX * 0.25) % 380;
    ctx.beginPath();
    ctx.arc(hx + 180, level.height + 20, 210, Math.PI, 0);
    ctx.fill();
  }

  // Midground hills
  ctx.fillStyle = palette.nearHill;
  ctx.globalAlpha = 0.45;
  for (let i = -1; i < 6; i++) {
    const hx = i * 320 - (camX * 0.45) % 320;
    ctx.beginPath();
    ctx.arc(hx + 160, level.height + 30, 170, Math.PI, 0);
    ctx.fill();
  }
  ctx.restore();

  // Translate to World Space
  ctx.save();
  ctx.translate(-camX, 0);

  // 3. Platforms
  for (const p of state.platforms) {
    if (p.currX + p.w < camX - 60 || p.currX > camX + logicalW + 60) continue;

    if (p.type === 'floating' || p.type === 'moving') {
      // Pill stone/floating ledge
      ctx.fillStyle = '#926e6c';
      drawRoundedRect(ctx, p.currX, p.currY + 4, p.w, p.h, 13);
      ctx.fill();

      ctx.fillStyle = p.type === 'moving' ? '#c4e7ff' : '#dee8ff';
      drawRoundedRect(ctx, p.currX, p.currY, p.w, p.h - 2, 13);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      drawRoundedRect(ctx, p.currX + 8, p.currY + 3, p.w - 16, 5, 3);
      ctx.fill();
    } else {
      // Earth block
      ctx.fillStyle = palette.earth;
      ctx.fillRect(p.currX, p.currY, p.w, p.h);

      // Green/Neon top turf
      ctx.fillStyle = palette.grass;
      ctx.fillRect(p.currX, p.currY, p.w, 12);

      // Checkered ground trim (faithful to Stitch gameplay.html)
      const checkW = 24;
      const numChecks = Math.ceil(p.w / checkW);
      for (let i = 0; i < numChecks; i++) {
        const cw = Math.min(checkW, p.currX + p.w - (p.currX + i * checkW));
        ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#111c2d';
        ctx.fillRect(p.currX + i * checkW, p.currY + 12, cw, 10);
      }

      // Earth texture dots
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      for (let dx = 20; dx < p.w - 20; dx += 52) {
        ctx.beginPath();
        ctx.arc(p.currX + dx, p.currY + 42, 4, 0, Math.PI * 2);
        ctx.arc(p.currX + dx + 22, p.currY + 62, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 4. Trampolines
  for (const tr of level.trampolines || []) {
    ctx.fillStyle = '#930017';
    drawRoundedRect(ctx, tr.x, tr.y + 4, tr.w, tr.h, 6);
    ctx.fill();
    ctx.fillStyle = '#e7112d';
    drawRoundedRect(ctx, tr.x, tr.y, tr.w, tr.h - 3, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(tr.x + 6, tr.y + 3, tr.w - 12, 3);
  }

  // 5. Steel Spikes
  for (const sp of level.spikes || []) {
    const spikeW = 16;
    const count = Math.max(1, Math.floor(sp.w / spikeW));
    for (let i = 0; i < count; i++) {
      const sx = sp.x + i * spikeW;
      ctx.fillStyle = '#cfdaf2';
      ctx.strokeStyle = '#111c2d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx, sp.y + sp.h);
      ctx.lineTo(sx + spikeW / 2, sp.y);
      ctx.lineTo(sx + spikeW, sp.y + sp.h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // 6. Patrol Hazards
  for (const pt of state.patrols) {
    ctx.save();
    ctx.translate(pt.currX, pt.y);
    ctx.rotate(state.elapsed * 3.5);
    // Spiky outer spikes
    ctx.fillStyle = '#111c2d';
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a - 0.2) * (pt.r - 3), Math.sin(a - 0.2) * (pt.r - 3));
      ctx.lineTo(Math.cos(a) * (pt.r + 6), Math.sin(a) * (pt.r + 6));
      ctx.lineTo(Math.cos(a + 0.2) * (pt.r - 3), Math.sin(a + 0.2) * (pt.r - 3));
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, pt.r - 2, 0, Math.PI * 2);
    ctx.fillStyle = '#263143';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, pt.r * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = '#ba1a1a';
    ctx.fill();
    ctx.restore();
  }

  // 7. Checkpoints
  for (const cp of level.checkpoints || []) {
    const active = state.activatedCheckpoints.has(cp.id);
    // Pole
    ctx.fillStyle = '#d8e3fb';
    ctx.fillRect(cp.x - 3, cp.y - 72, 6, 72);
    ctx.strokeStyle = '#111c2d';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cp.x - 3, cp.y - 72, 6, 72);

    // Flag
    const flagY = active ? cp.y - 70 : cp.y - 42;
    ctx.fillStyle = active ? '#22c55e' : '#f9bd22';
    ctx.fillRect(cp.x + 3, flagY, 32, 20);
    ctx.fillStyle = '#111c2d';
    ctx.fillRect(cp.x + 3, flagY, 16, 10);
    ctx.fillRect(cp.x + 19, flagY + 10, 16, 10);
  }

  // 8. Golden Rings (Hoops)
  for (const ring of level.rings) {
    if (state.ringsCollected.has(ring.id)) continue;
    const bob = Math.sin(state.elapsed * 3.5 + ring.x * 0.01) * 4;
    const ry = ring.y + bob;

    ctx.save();
    // Glow
    ctx.shadowColor = 'rgba(249, 189, 34, 0.7)';
    ctx.shadowBlur = 12;

    // Outer Gold Rim
    ctx.strokeStyle = '#f9bd22';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(ring.x, ry, ring.r * 0.68, ring.r, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Inner bright highlight
    ctx.strokeStyle = '#ffdf9f';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(ring.x, ry, ring.r * 0.52, ring.r * 0.82, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 9. Exit Gate
  const ex = level.exit;
  const exitUnlocked = state.ringsCollected.size >= level.rings.length;
  ctx.save();
  ctx.fillStyle = exitUnlocked ? 'rgba(34, 197, 94, 0.28)' : 'rgba(249, 189, 34, 0.22)';
  ctx.strokeStyle = exitUnlocked ? '#16a34a' : '#765700';
  ctx.lineWidth = 4;
  if (!exitUnlocked) ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.arc(ex.x + ex.w / 2, ex.y + ex.w / 2, ex.w / 2, Math.PI, 0);
  ctx.lineTo(ex.x + ex.w, ex.y + ex.h);
  ctx.lineTo(ex.x, ex.y + ex.h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);

  // Exit label pill
  ctx.fillStyle = exitUnlocked ? '#16a34a' : '#111c2d';
  drawRoundedRect(ctx, ex.x + 2, ex.y + ex.h + 4, ex.w - 4, 18, 6);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 10px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(exitUnlocked ? 'EXIT OPEN' : 'LOCKED', ex.x + ex.w / 2, ex.y + ex.h + 16);
  ctx.restore();

  // 10. Glossy Red Ball (Player)
  const b = state.ball;
  if (b.invulnTime <= 0 || Math.floor(state.elapsed * 16) % 2 === 0) {
    // Ground shadow if near platform
    ctx.fillStyle = 'rgba(17, 28, 45, 0.25)';
    ctx.beginPath();
    ctx.ellipse(b.x, b.y + b.r + 2, b.r * 0.85 * b.scaleX, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(b.scaleX, b.scaleY);

    // 3D sphere gradient
    const ballGrad = ctx.createRadialGradient(-b.r * 0.32, -b.r * 0.35, b.r * 0.15, 0, 0, b.r);
    ballGrad.addColorStop(0, '#ff6b7a');
    ballGrad.addColorStop(0.5, '#e7112d');
    ballGrad.addColorStop(1, '#6b0010');

    ctx.beginPath();
    ctx.arc(0, 0, b.r, 0, Math.PI * 2);
    ctx.fillStyle = ballGrad;
    ctx.fill();

    // Crisp outline
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#410005';
    ctx.stroke();

    // Rotating rubber seam
    ctx.save();
    ctx.rotate(b.angle);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, b.r * 0.72, 0.3, Math.PI - 0.3);
    ctx.stroke();
    ctx.restore();

    // Specular gloss highlight
    ctx.save();
    ctx.translate(-b.r * 0.32, -b.r * 0.36);
    ctx.rotate(-0.45);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.ellipse(0, 0, b.r * 0.32, b.r * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  // 11. Particles
  for (const p of state.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 12. Floating Texts
  for (const ft of state.floatingTexts) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.font = '700 12px "Space Grotesk", sans-serif';
    const tw = ctx.measureText(ft.text).width + 16;
    ctx.fillStyle = ft.color;
    drawRoundedRect(ctx, ft.x - tw / 2, ft.y - 12, tw, 22, 11);
    ctx.fill();
    ctx.fillStyle = ft.textColor;
    ctx.textAlign = 'center';
    ctx.fillText(ft.text, ft.x, ft.y + 3);
    ctx.restore();
  }

  ctx.restore(); // end World Space
  ctx.restore(); // end scale

  // Nokia 3310 Monochrome Post-Filter
  if (visualFilter === 'nokia') {
    ctx.save();
    ctx.globalCompositeOperation = 'color';
    ctx.fillStyle = '#8b956d';
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = 'rgba(139, 149, 109, 0.55)';
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.restore();
  }
}
