// Visual effects: sparks, rings, confetti and screen shake. Independent of the game rules.
import { H, W } from './config';

export type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; color: string };
export type Ring = { x: number; y: number; life: number; max: number; color: string; big: boolean };
export type Piece = { x: number; y: number; vx: number; vy: number; rot: number; vr: number; w: number; h: number; life: number; color: string };
export type Fx = { sparks: Spark[]; rings: Ring[]; confetti: Piece[]; shake: number };

export const createFx = (): Fx => ({ sparks: [], rings: [], confetti: [], shake: 0 });
const CONFETTI = ['#ffe98a', '#ff6a3d', '#7ee2a8', '#6ec1ff', '#ff8fd1', '#ffffff'];

export function sparkBurst(fx: Fx, x: number, y: number, color: string, n: number, speed = 4) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = (0.3 + Math.random()) * speed;
    const max = 24 + Math.random() * 22;
    fx.sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: max, max, size: 1.5 + Math.random() * 2.5, color });
  }
}
export function ringPulse(fx: Fx, x: number, y: number, color: string, big = false) {
  fx.rings.push({ x, y, life: big ? 34 : 24, max: big ? 34 : 24, color, big });
}
export function confettiBurst(fx: Fx, amount = 1) {
  for (let i = 0; i < 110 * amount; i++) {
    const left = i % 2 === 0;
    fx.confetti.push({
      x: left ? 0 : W,
      y: H * 0.35,
      vx: (left ? 1 : -1) * (3 + Math.random() * 7),
      vy: -4 - Math.random() * 8,
      rot: Math.random() * 6,
      vr: (Math.random() - 0.5) * 0.4,
      w: 5 + Math.random() * 5,
      h: 3 + Math.random() * 4,
      life: 140 + Math.random() * 60,
      color: CONFETTI[i % CONFETTI.length],
    });
  }
}
export const shake = (fx: Fx, amount: number) => {
  fx.shake = Math.max(fx.shake, amount);
};

export function updateFx(fx: Fx, dt: number) {
  for (const s of fx.sparks) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vx *= 0.97;
    s.vy = s.vy * 0.97 + 0.06 * dt;
    s.life -= dt;
  }
  fx.sparks = fx.sparks.filter((s) => s.life > 0);
  for (const r of fx.rings) r.life -= dt;
  fx.rings = fx.rings.filter((r) => r.life > 0);
  for (const p of fx.confetti) {
    p.vy += 0.22 * dt;
    p.vx *= 0.995;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;
    p.life -= dt;
  }
  fx.confetti = fx.confetti.filter((p) => p.life > 0 && p.y < H + 40);
  fx.shake = Math.max(0, fx.shake - 0.7 * dt);
}
