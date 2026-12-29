/**
 * Dark chromatic jungle canvas renderer.
 * Draws atmospheric background layers, drifting bioluminescent spores,
 * a subtle thermal reticle that responds to mouse input, and placeholder
 * stage visuals for Level 1 and Level 2.
 */
export class JungleRenderer {
  constructor() {
    this.spores = this._createSpores(42);
    this.markerPos = { x: 0.5, y: 0.5 };
  }

  _createSpores(count) {
    return Array.from({ length: count }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      radius: 1.2 + Math.random() * 2.6,
      speedY: 0.012 + Math.random() * 0.025,
      drift: 0.35 + Math.random() * 0.9,
      phase: (i / count) * Math.PI * 2,
    }));
  }

  update(dt) {
    for (const s of this.spores) {
      s.y -= s.speedY * dt;
      s.phase += s.drift * dt;
      if (s.y < -0.05) {
        s.y = 1.05;
        s.x = Math.random();
      }
    }
  }

  /**
   * Moves the lightweight foundation marker using WASD / Arrow input.
   */
  updateMarker(dt, moveVector) {
    const speed = 0.42;
    this.markerPos.x = Math.min(0.95, Math.max(0.05, this.markerPos.x + moveVector.x * speed * dt));
    this.markerPos.y = Math.min(0.92, Math.max(0.12, this.markerPos.y + moveVector.y * speed * dt));
  }

  /**
   * Renders the dark chromatic jungle title backdrop.
   */
  renderTitleBackdrop(ctx, width, height, elapsed, mouse) {
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#071b16');
    bg.addColorStop(0.55, '#051010');
    bg.addColorStop(1, '#020506');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Subtle chromatic radial glow following mouse or gently drifting
    const gx = mouse.inside ? mouse.x : width * (0.5 + Math.sin(elapsed * 0.25) * 0.14);
    const gy = mouse.inside ? mouse.y : height * (0.42 + Math.cos(elapsed * 0.2) * 0.08);
    const glow = ctx.createRadialGradient(gx, gy, 20, gx, gy, Math.max(width, height) * 0.45);
    glow.addColorStop(0, 'rgba(45, 255, 196, 0.14)');
    glow.addColorStop(0.45, 'rgba(244, 63, 142, 0.06)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    this._drawJungleSilhouettes(ctx, width, height, '#030b09', '#05120f');
    this._drawSpores(ctx, width, height, 'rgba(45, 255, 196, 0.72)');
  }

  /**
   * Renders a clean foundation view for either playable level.
   */
  renderLevelFoundation(ctx, width, height, elapsed, level, input) {
    const { theme } = level;

    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, theme.topColor);
    bg.addColorStop(1, theme.bottomColor);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    this._drawGrid(ctx, width, height, theme.gridColor);
    this._drawJungleSilhouettes(ctx, width, height, 'rgba(0, 0, 0, 0.55)', 'rgba(0, 0, 0, 0.3)');
    this._drawSpores(ctx, width, height, theme.sporeColor);

    // Responsive player-input placeholder marker (WASD / Arrows)
    const mx = this.markerPos.x * width;
    const my = this.markerPos.y * height;
    const pulse = 18 + Math.sin(elapsed * 4) * 3;

    ctx.save();
    ctx.strokeStyle = theme.primaryAccent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(mx, my, pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = theme.secondaryAccent;
    ctx.beginPath();
    ctx.arc(mx, my, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Mouse bolometer reticle
    if (input.mouse.inside) {
      const rx = input.mouse.x;
      const ry = input.mouse.y;
      ctx.save();
      ctx.strokeStyle = input.mouse.down ? theme.secondaryAccent : theme.primaryAccent;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(rx, ry, input.mouse.down ? 14 : 20, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(rx - 26, ry);
      ctx.lineTo(rx - 10, ry);
      ctx.moveTo(rx + 10, ry);
      ctx.lineTo(rx + 26, ry);
      ctx.moveTo(rx, ry - 26);
      ctx.lineTo(rx, ry - 10);
      ctx.moveTo(rx, ry + 10);
      ctx.lineTo(rx, ry + 26);
      ctx.stroke();
      ctx.restore();
    }

    // Center informational badge
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = theme.primaryAccent;
    ctx.font = '700 13px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.fillText(`LEVEL ${level.number} • ${level.meta.spectrumTarget.toUpperCase()}`, width / 2, height * 0.48);

    ctx.fillStyle = 'rgba(232, 255, 248, 0.72)';
    ctx.font = '500 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(level.meta.description, width / 2, height * 0.53);
    ctx.restore();
  }

  _drawGrid(ctx, width, height, color) {
    const step = 48;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= width; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = 0; y <= height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  _drawJungleSilhouettes(ctx, width, height, backColor, frontColor) {
    // Soft canopy ridge at bottom
    ctx.save();
    ctx.fillStyle = frontColor;
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, height * 0.84);
    ctx.quadraticCurveTo(width * 0.2, height * 0.76, width * 0.42, height * 0.88);
    ctx.quadraticCurveTo(width * 0.68, height * 0.96, width, height * 0.8);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Foreground vine arcs at top corners
    ctx.strokeStyle = backColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.18);
    ctx.quadraticCurveTo(width * 0.12, height * 0.06, width * 0.24, 0);
    ctx.moveTo(width, height * 0.22);
    ctx.quadraticCurveTo(width * 0.86, height * 0.08, width * 0.74, 0);
    ctx.stroke();
    ctx.restore();
  }

  _drawSpores(ctx, width, height, color) {
    ctx.save();
    ctx.fillStyle = color;
    for (const s of this.spores) {
      const px = s.x * width + Math.sin(s.phase) * 14;
      const py = s.y * height;
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase * 1.3));
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(px, py, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
