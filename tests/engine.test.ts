import assert from 'node:assert/strict';
import { createGame, step, tap, targetOf, type Game } from '../src/game/engine.ts';

function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

// 1. Starts orbiting, and a tap releases.
let g = createGame({ best: 0, guide: true, rng: seeded(1) });
assert.equal(g.phase, 'orbit');
for (let i = 0; i < 30; i++) step(g, 1);
assert.equal(tap(g)[0].type, 'release');
assert.equal(g.phase, 'fly');

// 2. A perfect, aimed hit sticks to the target and scores.
function aimedShot(game: Game) {
  // wait until the firefly's tangent points at the target, then release
  const tgt = targetOf(game)!;
  for (let i = 0; i < 2000; i++) {
    const f = game.fly;
    const tx = -Math.sin(f.ang) * f.dir;
    const ty = Math.cos(f.ang) * f.dir;
    const ax = tgt.x - f.x;
    const ay = tgt.y - f.y;
    const l = Math.hypot(ax, ay);
    if ((tx * ax + ty * ay) / l > 0.9995) break;
    step(game, 0.25);
  }
  tap(game);
  const events = [];
  for (let i = 0; i < 400 && game.phase === 'fly'; i++) events.push(...step(game, 1));
  return events;
}
g = createGame({ best: 0, guide: true, rng: seeded(7) });
const ev = aimedShot(g);
const latch = ev.find((e) => e.type === 'latch');
assert.ok(latch, 'should latch onto the next lantern');
assert.equal(g.phase, 'orbit');
assert.ok(g.score >= 1);

// 3. Missing ends the run.
g = createGame({ best: 0, guide: true, rng: seeded(3) });
tap(g); // release immediately with default angle (straight sideways) = miss
let over = false;
for (let i = 0; i < 400 && !over; i++) over = step(g, 1).some((e) => e.type === 'over');
assert.ok(over, 'a wild shot must end the run');
assert.equal(g.phase, 'over');

// 4. Beating a previous best fires a record event exactly once.
g = createGame({ best: 1, guide: true, rng: seeded(7) });
const evs = aimedShot(g);
assert.equal(evs.filter((e) => e.type === 'record').length, 1);

// 5. Faster as you score; guide-off flies straight out from the firefly.
g = createGame({ best: 0, guide: false, rng: seeded(5) });
g.fly.ang = -Math.PI / 2; 
tap(g);
assert.ok(Math.abs(g.fly.vx) < 1e-9 && g.fly.vy < 0, 'above the lantern => flies up');
g = createGame({ best: 0, guide: false, rng: seeded(5) });
g.fly.ang = Math.PI;
tap(g);
assert.ok(g.fly.vx < 0 && Math.abs(g.fly.vy) < 1e-9, 'left of the lantern => flies left');

// 6. You can skip ahead: landing on a lantern further up marks the ones before it as passed.
let skipped = 0;
for (let seed = 1; seed <= 30; seed++) {
  const gg = createGame({ best: 0, guide: true, rng: seeded(seed) });
  const far = gg.lanterns[3];
  const f = gg.fly;
  let ready = false;
  for (let i = 0; i < 4000; i++) {
    const dx = far.x - f.x, dy = far.y - f.y, l = Math.hypot(dx, dy);
    if ((-Math.sin(f.ang) * f.dir * dx + Math.cos(f.ang) * f.dir * dy) / l > 0.9995) { ready = true; break; }
    step(gg, 0.25, { l: 0, r: 400, t: gg.cam - 40, b: gg.cam + 760 });
  }
  if (!ready) continue;
  const from = gg.lanterns.indexOf(gg.held);
  tap(gg);
  for (let i = 0; i < 500 && gg.phase === 'fly'; i++) step(gg, 1, { l: 0, r: 400, t: gg.cam - 40, b: gg.cam + 760 });
  if (gg.phase === 'orbit' && gg.lanterns.indexOf(gg.held) > from + 1) skipped++;
}
assert.ok(skipped > 0, 'should be able to land on a lantern further up the screen');

// 7. Only leaving the screen ends the run (no timer).
const w = createGame({ best: 0, guide: true, rng: seeded(9) });
w.fly.ang = -Math.PI / 2; step(w, 0.1); tap(w); // top of the ring, guide on: flies sideways, off the screen
let n = 0;
while (w.phase === 'fly' && n++ < 2000) step(w, 1);
assert.equal(w.phase, 'over');

console.log('engine tests passed');
