// Draws one frame of the game with Skia. Reads the game state; never changes it.
import { PaintStyle, Skia } from '@shopify/react-native-skia';
import type { SkCanvas } from '@shopify/react-native-skia';
import { H, HELD_SCALE, ORBIT_A, ORBIT_B, ORBIT_DY, W } from './config';
import { drawBackdrop, drawFireflyArt, drawLanternArt, drawSparkle, pen } from './art';
import { targetOf, type Game } from './engine';
import type { Fx } from './fx';
import type { FireflySkin, LanternSkin } from '../skins';
import type { Theme } from '../theme';

export type Scene = 'play' | 'menu';
export type FrameArgs = { g: Game; fx: Fx; width: number; height: number; theme: Theme; firefly: FireflySkin; lantern: LanternSkin; scene: Scene };

const MENU_LANTERN_AT = 0.4; // lantern sits at 40% of the screen height on menus

export function drawFrame(c: SkCanvas, a: FrameArgs) {
  const { g, fx, width, height, theme, firefly, lantern, scene } = a;
  const s = Math.min(width / W, height / H);
  const ox = (width - W * s) / 2;
  const oy = (height - H * s) / 2;
  const menu = scene === 'menu';

  drawBackdrop(c, width, height, theme, g.tick, menu, lantern);

  // shaking, then scale to the world
  const sx = fx.shake > 0 ? (Math.random() - 0.5) * fx.shake : 0;
  const sy = fx.shake > 0 ? (Math.random() - 0.5) * fx.shake : 0;
  c.save();
  const shift = menu ? (MENU_LANTERN_AT * height - oy) / s - 500 : 0;
  c.translate(ox + sx * s, oy + (sy + shift) * s);
  c.scale(s, s);
  c.translate(0, -g.cam);

  const f = g.fly;
  const held = g.held;
  const tgt = targetOf(g);
  const orbiting = g.phase === 'orbit';
  const behind = orbiting && Math.sin(f.ang) < 0; // on the far side of the lantern
  const ringY = held.y + ORBIT_DY;
  const sc = held.sc / HELD_SCALE;

  // other lanterns, farthest first (the lantern you are on is drawn separately)
  if (!menu) {
    for (let i = g.lanterns.length - 1; i >= 0; i--) {
      const l = g.lanterns[i];
      if (l === held) continue;
      const alpha = l.used ? 0.3 : l === tgt ? 1 : 0.75;
      drawLanternArt(c, lantern, l.x, l.y, l.sc, alpha, l === tgt ? 1 : 0.6);
    }
  }

  // orbit ring: far half behind the lantern, near half in front
  const ringRect = Skia.XYWHRect(held.x - ORBIT_A, ringY - ORBIT_B, ORBIT_A * 2, ORBIT_B * 2);
  const showRing = orbiting || menu;
  if (showRing) c.drawArc(ringRect, 180, 180, false, pen(firefly.glow, 0.35, PaintStyle.Stroke, 2.2));
  if (behind) drawFireflyArt(c, firefly, theme, f.x, f.y, 1.45, 0.5 + 0.5 * Math.sin(g.tick * 1.3), -f.dir, 0.85);
  drawLanternArt(c, lantern, held.x, held.y, held.sc, 1, 1);
  if (showRing) c.drawArc(ringRect, 0, 180, false, pen(firefly.glow, 0.95, PaintStyle.Stroke, 2.6));

  // guide dots
  if (g.guide && (orbiting || g.phase === 'fly')) {
    let dx: number;
    let dy: number;
    if (orbiting) {
      dx = -Math.sin(f.ang) * f.dir;
      dy = Math.cos(f.ang) * f.dir;
    } else {
      const l = Math.hypot(f.vx, f.vy) || 1;
      dx = f.vx / l;
      dy = f.vy / l;
    }
    const n = orbiting ? 12 : 8;
    for (let i = 1; i <= n; i++) c.drawCircle(f.x + dx * i * 15 + dx * 18, f.y + dy * i * 15 + dy * 18, 3.2 - i * 0.03, pen(theme.title, 0.9 * (1 - i / (n + 3))));
  }

  // trail
  g.trail.forEach((p, i) => {
    const k = (i + 1) / g.trail.length;
    c.drawCircle(p.x, p.y, 8 * k, pen(firefly.glow, 0.4 * k));
  });
  for (const r of fx.rings) {
    const k = 1 - r.life / r.max;
    c.drawCircle(r.x, r.y, (r.big ? 120 : 80) * k, pen(r.color, (1 - k) * 0.85, PaintStyle.Stroke, 3));
  }
  const fade = 1;
  if (!behind) drawFireflyArt(c, firefly, theme, f.x, f.y, 1.45, 0.5 + 0.5 * Math.sin(g.tick * 1.3), (g.phase === 'fly' ? (f.vx < 0 ? -1 : 1) : -f.dir) as number, fade);
  for (const p of fx.sparks) c.drawCircle(p.x, p.y, p.size * (p.life / p.max), pen(p.color, Math.min(1, p.life / 12)));
  c.restore();

  // confetti and sparkles on top, in screen space
  const k = s;
  for (const p of fx.confetti) {
    c.save();
    c.translate(ox + p.x * k, oy + p.y * k);
    c.rotate((p.rot * 180) / Math.PI, 0, 0);
    c.drawRRect(Skia.RRectXY(Skia.XYWHRect(-p.w / 2, -p.h / 2, p.w, p.h), 1.5, 1.5), pen(p.color, Math.min(1, p.life / 40)));
    c.restore();
    if (p.w > 8.5) drawSparkle(c, ox + p.x * k + 10, oy + p.y * k + 6, 3, '#ffe9b0', Math.min(1, p.life / 60) * 0.7);
  }
  void sc;
}
