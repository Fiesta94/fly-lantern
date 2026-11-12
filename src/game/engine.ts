// Pure game logic: no React, no Skia, no sound. That makes it easy to test and to reuse.
import { CAM_HOLD_Y, FAR_SCALE, H, HELD_SCALE, HIT_RX, HIT_RY, NEXT_SCALE, ORBIT_A, ORBIT_B, ORBIT_DY, PERFECT_MISS, W } from './config';

export type Lantern = {
  id: number;
  bx: number; // base x
  x: number; // current x (sways)
  y: number; // center y
  amp: number;
  sp: number;
  ph: number;
  used: boolean; // already passed
  sc: number; // drawn size (eases between roles)
};
export type Fly = { x: number; y: number; vx: number; vy: number; ang: number; dir: 1 | -1; k: number; t: number };
export type Phase = 'orbit' | 'fly' | 'over';
export type Pt = { x: number; y: number };

export type GameEvent =
  | { type: 'release' }
  | { type: 'latch'; pts: number; perfect: boolean; bonus: boolean; combo: number; x: number; y: number }
  | { type: 'record' }
  | { type: 'over'; reason: 'missed' | 'faded' | 'left' };

export type Game = {
  lanterns: Lantern[];
  held: Lantern;
  fly: Fly;
  phase: Phase;
  score: number;
  combo: number;
  best: number;
  startBest: number;
  beat: boolean;
  cam: number;
  tick: number;
  started: boolean;
  guide: boolean;
  trail: Pt[];
  nextId: number;
  rng: () => number;
};

/** The part of the world currently on screen, in world units. */
export type View = { l: number; r: number; t: number; b: number };

export type Options = { best: number; guide: boolean; rng?: () => number };

function spawn(g: Game, fromY: number): Lantern {
  const amp = Math.min(60, g.score * 3); // lanterns sway more as you score
  const m = 70 + amp;
  const bx = m + g.rng() * (W - 2 * m);
  const l: Lantern = {
    id: g.nextId++,
    bx,
    x: bx,
    y: fromY - (150 + g.rng() * 80),
    amp,
    sp: 0.02 + g.rng() * 0.015,
    ph: g.rng() * 6,
    used: false,
    sc: FAR_SCALE,
  };
  g.lanterns.push(l);
  return l;
}

export function createGame(o: Options): Game {
  const rng = o.rng ?? Math.random;
  const first: Lantern = { id: 0, bx: W / 2, x: W / 2, y: 520, amp: 0, sp: 0, ph: 0, used: false, sc: HELD_SCALE };
  const g: Game = {
    lanterns: [first],
    held: first,
    fly: { x: first.x, y: first.y + ORBIT_DY - ORBIT_B, vx: 0, vy: 0, ang: -Math.PI / 2, dir: 1, k: 1, t: 0 },
    phase: 'orbit',
    score: 0,
    combo: 0,
    best: o.best,
    startBest: o.best,
    beat: false,
    cam: first.y - CAM_HOLD_Y,
    tick: 0,
    started: false,
    guide: o.guide,
    trail: [],
    nextId: 1,
    rng,
  };
  spawn(g, first.y);
  while (g.lanterns[g.lanterns.length - 1].y > first.y - 800) spawn(g, g.lanterns[g.lanterns.length - 1].y);
  g.lanterns[1].sc = NEXT_SCALE;
  return g;
}

/** The only lantern the firefly can land on: the one right after the lantern it is leaving. */
export function targetOf(g: Game): Lantern | undefined {
  return g.lanterns[g.lanterns.indexOf(g.held) + 1];
}

/** Flight speed grows with score. */
export function flightSpeed(score: number): number {
  return Math.min(15, 7 + score * 0.25);
}

/** Orbit speed grows with score. */
export function orbitSpeed(score: number): number {
  return 0.045 + Math.min(0.04, score * 0.0008);
}

/** Player tapped: release the firefly. */
export function tap(g: Game): GameEvent[] {
  if (g.phase !== 'orbit') return [];
  const f = g.fly;
  const sp = flightSpeed(g.score);
  if (g.guide) {
    // follow the dotted line (tangent of the orbit)
    f.vx = -Math.sin(f.ang) * f.dir * sp;
    f.vy = Math.cos(f.ang) * f.dir * sp;
  } else {
    // fly straight out from where it sits: above = up, left = left
    f.vx = Math.cos(f.ang) * sp;
    f.vy = Math.sin(f.ang) * sp;
  }
  f.t = 0;
  g.phase = 'fly';
  g.started = true;
  g.trail = [];
  return [{ type: 'release' }];
}

function finish(g: Game, ev: GameEvent[], reason: 'missed' | 'faded' | 'left') {
  g.phase = 'over';
  ev.push({ type: 'over', reason });
}

export function step(g: Game, rawDt: number, view?: View): GameEvent[] {
  const ev: GameEvent[] = [];
  const dt = Math.min(1.5, rawDt);
  g.tick += dt;
  for (const l of g.lanterns) if (!l.used) l.x = l.bx + Math.sin(g.tick * l.sp + l.ph) * l.amp;
  const next = targetOf(g);
  for (const l of g.lanterns) {
    const want = l === g.held ? HELD_SCALE : l === next ? NEXT_SCALE : l.used ? NEXT_SCALE * 0.9 : FAR_SCALE;
    l.sc += (want - l.sc) * Math.min(1, 0.1 * dt);
  }
  const f = g.fly;

  if (g.phase === 'orbit') {
    f.ang += f.dir * orbitSpeed(g.score) * dt;
    f.k += (1 - f.k) * 0.15 * Math.min(1, dt);
    f.x = g.held.x + Math.cos(f.ang) * f.k * ORBIT_A;
    f.y = g.held.y + ORBIT_DY + Math.sin(f.ang) * f.k * ORBIT_B;
  } else if (g.phase === 'fly') {
    f.t += dt;
    const V: View = view ?? { l: 0, r: W, t: g.cam, b: g.cam + H };
    const spd = Math.hypot(f.vx, f.vy);
    const n = Math.max(1, Math.ceil((spd * dt) / 4)); // small sub-steps so it can never skip past a lantern
    for (let q = 0; q < n && g.phase === 'fly'; q++) {
      f.x += (f.vx * dt) / n;
      f.y += (f.vy * dt) / n;
      // any lantern you can see is a valid landing spot, so you can skip ahead
      for (const l of g.lanterns) {
        if (l.used || l === g.held || l.y < V.t || l.y > V.b) continue;
        const dx = f.x - l.x;
        const dy = f.y - l.y;
        const z = Math.max(FAR_SCALE, l.sc);
        if ((dx * dx) / (HIT_RX * HIT_RX * z * z) + (dy * dy) / (HIT_RY * HIT_RY * z * z) < 1) {
          latch(g, l, dx, dy, ev);
          break;
        }
      }
    }
    if (g.phase === 'fly') {
      g.trail.push({ x: f.x, y: f.y });
      if (g.trail.length > 16) g.trail.shift();
      // the run ends only when the firefly flies off the screen
      if (f.x < V.l - 24 || f.x > V.r + 24 || f.y < V.t - 24 || f.y > V.b + 24) finish(g, ev, 'left');
    }
  }
  g.cam += (g.held.y - CAM_HOLD_Y - g.cam) * Math.min(1, 0.08 * dt);
  return ev;
}

function latch(g: Game, tgt: Lantern, dx: number, dy: number, ev: GameEvent[]) {
  const f = g.fly;
  const cross = dx * f.vy - dy * f.vx;
  const miss = Math.abs(cross) / Math.hypot(f.vx, f.vy);
  const perfect = miss < PERFECT_MISS;
  let pts = 1;
  let bonus = false;
  if (perfect) {
    g.combo += 1;
    pts = g.combo + 1;
    if (g.combo % 3 === 0) {
      bonus = true;
      pts += 1; // extra point for every 3rd perfect hit in a row
    }
  } else {
    g.combo = 0;
  }
  g.score += pts;
  if (g.score > g.best) g.best = g.score;
  ev.push({ type: 'latch', pts, perfect, bonus, combo: g.combo, x: tgt.x, y: tgt.y });
  if (g.startBest > 0 && g.score > g.startBest && !g.beat) {
    g.beat = true;
    ev.push({ type: 'record' });
  }
  // stick to the lantern: keep circling it in the direction it arrived
  f.dir = cross >= 0 ? 1 : -1;
  const ex = f.x - tgt.x;
  const ey = f.y - (tgt.y + ORBIT_DY);
  f.ang = Math.atan2(ey / ORBIT_B, ex / ORBIT_A);
  f.k = Math.max(0.05, Math.hypot(ex / ORBIT_A, ey / ORBIT_B));
  f.t = 0;
  for (const o of g.lanterns) {
    if (o === tgt) break;
    o.used = true; // the one you left and any you skipped
  }
  g.held = tgt;
  g.phase = 'orbit';
  g.trail = [];
  while (g.lanterns[g.lanterns.length - 1].y > g.held.y - 800) spawn(g, g.lanterns[g.lanterns.length - 1].y);
  g.lanterns = g.lanterns.filter((o) => o.y < g.cam + H + 300 || o === g.held);
}
