import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import type { AudioPlayer } from 'expo-audio';

// Sound effects live in assets/sounds. To change a sound, replace the .wav file
// (or edit tools/make_sounds.py and run it again). To add one, add a line here.
const SOURCES = {
  tap: require('../../assets/sounds/tap.wav'),
  release: require('../../assets/sounds/release.wav'),
  latch: require('../../assets/sounds/latch.wav'),
  perfect: require('../../assets/sounds/perfect.wav'),
  bonus: require('../../assets/sounds/bonus.wav'),
  over: require('../../assets/sounds/over.wav'),
  record: require('../../assets/sounds/record.wav'),
};
export type SoundName = keyof typeof SOURCES;

const POOL = 2; // two players per sound so quick repeats can overlap
const pools = new Map<SoundName, AudioPlayer[]>();
const cursor = new Map<SoundName, number>();
let enabled = true;

export async function initAudio() {
  try {
    await setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' });
  } catch {}
  (Object.keys(SOURCES) as SoundName[]).forEach((name) => {
    pools.set(
      name,
      Array.from({ length: POOL }, () => createAudioPlayer(SOURCES[name])),
    );
  });
}

export const setSfxEnabled = (on: boolean) => {
  enabled = on;
};

export function play(name: SoundName, volume = 1) {
  if (!enabled) return;
  const list = pools.get(name);
  if (!list) return;
  const i = ((cursor.get(name) ?? 0) + 1) % list.length;
  cursor.set(name, i);
  const p = list[i];
  try {
    p.volume = volume;
    p.seekTo(0);
    p.play();
  } catch {}
}
