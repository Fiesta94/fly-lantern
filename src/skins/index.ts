// ─────────────────────────────────────────────────────────────────────────────
// SKINS  — this is the one file to edit when you want to add more.
//
// To add a skin: copy any entry below, give it a unique `id`, change the colors,
// and choose how it unlocks. Nothing else in the app needs to change; the Skins
// screen, saving and unlocking all read from these lists.
//
// unlock: { type: 'free' }                    available from the start
//         { type: 'score', best: 50 }         unlocks once the player's best score reaches 50
// (To add other kinds of unlock, such as coins or purchases, extend `Unlock` and
//  `isUnlocked` below.)
// ─────────────────────────────────────────────────────────────────────────────

export type Unlock = { type: 'free' } | { type: 'score'; best: number };

export type FireflySkin = {
  id: string;
  name: string;
  core: string; // the glowing body
  glow: string; // halo and trail color
  wing: string; // wing color
  unlock: Unlock;
};

export type LanternSkin = {
  id: string;
  name: string;
  top: string; // paper color at the top
  bottom: string; // paper color at the bottom
  glow: string; // halo color
  trim: string; // caps and tassel color
  unlock: Unlock;
};

export const FIREFLIES: FireflySkin[] = [
  { id: 'classic', name: 'Classic', core: '#fff7b0', glow: '#fff5a0', wing: '#ffffff', unlock: { type: 'free' } },
  { id: 'ember', name: 'Ember', core: '#ffd0a0', glow: '#ff783c', wing: '#ffbe96', unlock: { type: 'score', best: 10 } },
  { id: 'mint', name: 'Mint', core: '#d8ffe9', glow: '#6effbe', wing: '#c8ffe6', unlock: { type: 'score', best: 25 } },
  { id: 'violet', name: 'Violet', core: '#f1d8ff', glow: '#be78ff', wing: '#e1beff', unlock: { type: 'score', best: 50 } },
  { id: 'aqua', name: 'Aqua', core: '#d6f6ff', glow: '#4fd6ff', wing: '#bfeeff', unlock: { type: 'score', best: 75 } },
  { id: 'rose', name: 'Rose', core: '#ffdbe8', glow: '#ff6fa5', wing: '#ffc2d8', unlock: { type: 'score', best: 100 } },
  { id: 'solar', name: 'Solar', core: '#fff0a8', glow: '#ffc400', wing: '#ffe58a', unlock: { type: 'score', best: 150 } },
  { id: 'ghost', name: 'Ghost', core: '#ffffff', glow: '#b8c4ff', wing: '#e6ebff', unlock: { type: 'score', best: 200 } },
];

export const LANTERNS: LanternSkin[] = [
  { id: 'ruby', name: 'Ruby', top: '#ff6a3d', bottom: '#ffb347', glow: '#ff9a3c', trim: '#6b2a14', unlock: { type: 'free' } },
  { id: 'jade', name: 'Jade', top: '#2fbf8f', bottom: '#b6f2a0', glow: '#5fe0a8', trim: '#0f4a36', unlock: { type: 'score', best: 10 } },
  { id: 'sapphire', name: 'Sapphire', top: '#3a6bff', bottom: '#9fd0ff', glow: '#6aa8ff', trim: '#12286b', unlock: { type: 'score', best: 25 } },
  { id: 'gold', name: 'Gold', top: '#ffb300', bottom: '#fff3a0', glow: '#ffd54a', trim: '#7a4b00', unlock: { type: 'score', best: 50 } },
  { id: 'amethyst', name: 'Amethyst', top: '#8a4dff', bottom: '#e0b3ff', glow: '#b384ff', trim: '#3a1a7a', unlock: { type: 'score', best: 75 } },
  { id: 'peach', name: 'Peach', top: '#ff8a7a', bottom: '#ffe1c2', glow: '#ffb59c', trim: '#7a2f25', unlock: { type: 'score', best: 100 } },
  { id: 'frost', name: 'Frost', top: '#5fc8ff', bottom: '#eaf9ff', glow: '#9fe0ff', trim: '#1a4f73', unlock: { type: 'score', best: 150 } },
  { id: 'sakura', name: 'Sakura', top: '#ff7fb0', bottom: '#ffe0ee', glow: '#ffa6cb', trim: '#7a2250', unlock: { type: 'score', best: 200 } },
];

export function isUnlocked(u: Unlock, bestScore: number): boolean {
  return u.type === 'free' || bestScore >= u.best;
}
export function unlockLabel(u: Unlock): string {
  return u.type === 'free' ? 'Free' : `Best score ${u.best}`;
}
export const fireflyById = (id: string) => FIREFLIES.find((s) => s.id === id) ?? FIREFLIES[0];
export const lanternById = (id: string) => LANTERNS.find((s) => s.id === id) ?? LANTERNS[0];
