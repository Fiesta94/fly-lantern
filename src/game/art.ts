// Hand-drawn (in code) artwork: sky lanterns, fireflies, sparkles and the night backdrop.
import { BlurStyle, PaintStyle, Skia, StrokeCap, TileMode } from '@shopify/react-native-skia';
import type { SkCanvas, SkColor, SkPaint } from '@shopify/react-native-skia';
import type { FireflySkin, LanternSkin } from '../skins';
import type { Theme } from '../theme';

const paint = Skia.Paint();
paint.setAntiAlias(true);
const blur = Skia.MaskFilter.MakeBlur(BlurStyle.Normal, 10, true);
const cache = new Map<string, SkColor>();
export const col = (hex: string, a = 1): SkColor => {
  const key = hex + a;
  let c = cache.get(key);
  if (!c) {
    c = Skia.Color(hex);
    c[3] = a;
    cache.set(key, c);
  }
  return c;
};

export function pen(color: string, alpha = 1, style: PaintStyle = PaintStyle.Fill, width = 1): SkPaint {
  paint.setShader(null);
  paint.setMaskFilter(null);
  paint.setPathEffect(null);
  paint.setStyle(style);
  paint.setStrokeWidth(width);
  paint.setStrokeCap(StrokeCap.Round);
  paint.setColor(col(color));
  paint.setAlphaf(alpha);
  return paint;
}
export function glowPen(x: number, y: number, r: number, hex: string, a0: number): SkPaint {
  pen('#000000');
  paint.setShader(Skia.Shader.MakeRadialGradient({ x, y }, r, [col(hex, a0), col(hex, 0)], null, TileMode.Clamp));
  return paint;
}
export function vGradient(y0: number, y1: number, colors: SkColor[], stops: number[] | null = null): SkPaint {
  pen('#000000');
  paint.setShader(Skia.Shader.MakeLinearGradient({ x: 0, y: y0 }, { x: 0, y: y1 }, colors, stops, TileMode.Clamp));
  return paint;
}

// ── sparkle (four-point star) ────────────────────────────────────────────────
const sparkle = Skia.PathBuilder.Make()
  .moveTo(0, -1)
  .quadTo(0.1, -0.1, 1, 0)
  .quadTo(0.1, 0.1, 0, 1)
  .quadTo(-0.1, 0.1, -1, 0)
  .quadTo(-0.1, -0.1, 0, -1)
  .close()
  .build();
export function drawSparkle(c: SkCanvas, x: number, y: number, size: number, color: string, alpha: number) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.drawPath(sparkle, pen(color, alpha));
  c.restore();
}

// ── sky lantern ──────────────────────────────────────────────────────────────
// Unit shape: dome top at y=-50, glowing opening at y=+38, tassel below. Width about 76.
const body = Skia.PathBuilder.Make()
  .moveTo(-25, 38)
  .cubicTo(-54, 20, -50, -34, 0, -50)
  .cubicTo(50, -34, 54, 20, 25, 38)
  .close()
  .build();
const ribs = (() => {
  const b = Skia.PathBuilder.Make();
  for (const k of [-1, -0.5, 0, 0.5, 1]) b.moveTo(k * 9, -47).quadTo(k * 50, -8, k * 24, 37);
  return b.build();
})();
const tassel = Skia.PathBuilder.Make().moveTo(-4, 56).lineTo(4, 56).lineTo(3, 78).quadTo(0, 84, -3, 78).close().build();

export function drawLanternArt(c: SkCanvas, skin: LanternSkin, x: number, y: number, scale: number, alpha: number, lit = 1) {
  if (alpha <= 0.02) return;
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  // halo
  c.drawCircle(0, 6, 96, glowPen(0, 6, 96, skin.glow, 0.5 * alpha * lit));
  // paper
  c.drawPath(body, vGradient(-50, 40, [col(skin.top, alpha), col(skin.bottom, alpha)]));
  // warm light pooling at the opening
  c.drawCircle(0, 30, 48, glowPen(0, 30, 48, '#fff2b0', 0.95 * alpha * lit));
  c.drawPath(ribs, pen('#8a2f2a', 0.28 * alpha, PaintStyle.Stroke, 1.4));
  // opening ring
  c.drawOval(Skia.XYWHRect(-25, 31, 50, 14), pen('#ffe58a', 0.9 * alpha));
  c.drawOval(Skia.XYWHRect(-26, 30, 52, 16), pen(skin.trim, alpha, PaintStyle.Stroke, 3.2));
  // tassel
  c.drawLine(0, 45, 0, 52, pen(skin.trim, alpha, PaintStyle.Stroke, 1.6));
  c.drawCircle(0, 54, 4.5, pen(skin.top, alpha));
  c.drawPath(tassel, pen(skin.top, alpha));
  c.restore();
}

// ── firefly ──────────────────────────────────────────────────────────────────
export function drawFireflyArt(c: SkCanvas, skin: FireflySkin, theme: Theme | null, x: number, y: number, size: number, flap: number, flip: number, alpha = 1, halo = 1) {
  c.save();
  c.translate(x, y);
  c.scale(size * flip, size);
  c.drawCircle(2, 2, 26, glowPen(2, 2, 26, skin.glow, 0.9 * alpha * halo));
  // wings (two, swept up and back)
  const f = 0.55 + 0.45 * flap;
  for (const [wx, wy, rot, len, hgt] of [
    [-1, -6, -28, 17, 7.5],
    [3, -7, 32, 21, 9],
  ] as const) {
    c.save();
    c.translate(wx, wy);
    c.rotate(rot * (0.8 + 0.4 * f) * (len > 18 ? 1 : 1), 0, 0);
    const r = Skia.XYWHRect(len > 18 ? 0 : -len, -hgt / 2, len, hgt * f);
    c.drawOval(r, pen(skin.wing, 0.55 * alpha));
    c.drawOval(r, pen(skin.wing, 0.8 * alpha, PaintStyle.Stroke, 0.8));
    c.restore();
  }
  // head and antennae
  const ant = Skia.PathBuilder.Make().moveTo(-7, -9).quadTo(-10, -16, -7, -19).moveTo(-4, -9).quadTo(-3, -16, 1, -18).build();
  c.drawPath(ant, pen(skin.glow, 0.95 * alpha, PaintStyle.Stroke, 1.2));
  c.drawCircle(-7, -19, 1.2, pen(skin.glow, alpha));
  c.drawCircle(1, -18, 1.2, pen(skin.glow, alpha));
  c.drawCircle(-5.5, -6, 4.6, pen('#33264f', alpha));
  // glowing body
  if (theme?.outline) c.drawCircle(2, 3, 8.3, pen(theme.outline, 0.85 * alpha, PaintStyle.Stroke, 1.6));
  c.drawCircle(2, 3, 8, pen(skin.core, alpha));
  c.drawCircle(1, 1.5, 3.4, pen('#ffffff', 0.85 * alpha));
  c.restore();
}

// ── night backdrop ───────────────────────────────────────────────────────────
const STARS = Array.from({ length: 70 }, (_, i) => {
  const r = (k: number) => Math.abs(Math.sin(i * 12.9898 * k + 4.1) * 43758.5453) % 1;
  return { x: r(1), y: r(2) * 0.78, size: 0.7 + r(3) * 1.6, spark: i % 5 === 0, p: r(4) * 6 };
});

function roundHill(c: SkCanvas, x: number, y: number, r: number, color: string, alpha: number) {
  c.drawCircle(x, y, r, pen(color, alpha));
}

export function drawBackdrop(c: SkCanvas, w: number, h: number, theme: Theme, tick: number, decor: boolean, skin?: LanternSkin) {
  c.drawRect(Skia.XYWHRect(0, 0, w, h), vGradient(0, h, [col(theme.sky[0]), col(theme.sky[1]), col(theme.sky[2])], [0, 0.55, 1]));
  for (const s of STARS) {
    const a = theme.starAlpha * (0.45 + 0.55 * Math.sin(tick * 0.05 + s.p));
    if (s.spark) drawSparkle(c, s.x * w, s.y * h, 4 + s.size * 2.2, theme.star, Math.max(0, a));
    else c.drawCircle(s.x * w, s.y * h, s.size, pen(theme.star, Math.max(0, a * 0.8)));
  }
  const u = w / 400;
  // distant floating lanterns (menu scenes)
  if (decor && skin) {
    drawLanternArt(c, skin, w * 0.9, h * 0.8 + Math.sin(tick * 0.03) * 4, 0.34 * u, 0.9);
    drawLanternArt(c, skin, w * 0.66, h * 0.91 + Math.sin(tick * 0.03 + 2) * 3, 0.17 * u, 0.85);
  }
  // clouds
  const g = h; // ground line reference
  for (const [cx, cy, r] of [[0.1, 0.86, 0.1], [0.3, 0.89, 0.12], [0.55, 0.87, 0.1], [0.8, 0.85, 0.12], [1, 0.88, 0.1]] as const) roundHill(c, cx * w, cy * g, r * w, theme.cloud, 0.5);
  // pagoda (left)
  const sil = theme.silhouette;
  const px = w * 0.13;
  const base = g - 52 * u;
  c.drawRect(Skia.XYWHRect(px - 24 * u, base - 22 * u, 48 * u, 24 * u), pen(sil, 0.96));
  c.drawRect(Skia.XYWHRect(px - 17 * u, base - 46 * u, 34 * u, 20 * u), pen(sil, 0.96));
  for (const [tw, ty] of [[40, 0], [30, -24], [22, -48]] as const) {
    const y = base + ty * u - 22 * u;
    const roof = Skia.PathBuilder.Make()
      .moveTo(px - (tw + 9) * u, y + 5 * u)
      .quadTo(px - tw * u, y, px - tw * 0.4 * u, y - 10 * u)
      .lineTo(px + tw * 0.4 * u, y - 10 * u)
      .quadTo(px + tw * u, y, px + (tw + 9) * u, y + 5 * u)
      .close()
      .build();
    c.drawPath(roof, pen(sil));
  }
  c.drawRect(Skia.XYWHRect(px - 1.5 * u, base - 96 * u, 3 * u, 22 * u), pen(sil));
  for (const [wx, wy] of [[-10, -12], [4, -12], [-5, -38], [4, -38]] as const) c.drawRect(Skia.XYWHRect(px + wx * u, base + wy * u, 5 * u, 8 * u), pen('#ffb347', 0.95));
  // torii gate (right)
  const tx = w * 0.84;
  const tb = g - 44 * u;
  c.drawRect(Skia.XYWHRect(tx - 34 * u, tb - 66 * u, 7 * u, 68 * u), pen(sil));
  c.drawRect(Skia.XYWHRect(tx + 27 * u, tb - 66 * u, 7 * u, 68 * u), pen(sil));
  c.drawRect(Skia.XYWHRect(tx - 36 * u, tb - 50 * u, 72 * u, 6 * u), pen(sil));
  const top = Skia.PathBuilder.Make().moveTo(tx - 50 * u, tb - 70 * u).quadTo(tx, tb - 62 * u, tx + 50 * u, tb - 70 * u).lineTo(tx + 44 * u, tb - 60 * u).quadTo(tx, tb - 54 * u, tx - 44 * u, tb - 60 * u).close().build();
  c.drawPath(top, pen(sil));
  // foreground hills
  for (const [cx, cy, r] of [[0.0, 1.0, 0.16], [0.2, 1.01, 0.13], [0.42, 1.0, 0.15], [0.64, 1.01, 0.14], [0.86, 1.0, 0.17], [1.0, 1.0, 0.12]] as const) roundHill(c, cx * w, cy * g, r * w, sil, 1);
}
