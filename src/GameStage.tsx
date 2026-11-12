import { Canvas, Picture, Skia } from '@shopify/react-native-skia';
import type { SkPicture } from '@shopify/react-native-skia';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { H, W } from './game/config';
import { createGame, step, tap, type Game, type GameEvent } from './game/engine';
import { confettiBurst, createFx, ringPulse, shake, sparkBurst, updateFx, type Fx } from './game/fx';
import { drawFrame } from './game/render';
import { play } from './services/audio';
import { failHaptic, latchHaptic, successHaptic, tapHaptic } from './services/feedback';
import { useStore } from './state/store';
import { FONT } from './theme';

export type Hud = { score: number; combo: number };
export type OverInfo = { score: number; best: number; beat: boolean };
type Popup = { id: number; main: string; sub?: string; x: number; y: number; big: boolean };

type Props = {
  mode: 'attract' | 'play'; // attract = firefly just circles behind the menu
  paused: boolean;
  gameKey: number; // change this number to start a fresh game
  onHud: (h: Hud) => void;
  onOver: (o: OverInfo) => void;
};

export function GameStage({ mode, paused, gameKey, onHud, onOver }: Props) {
  const store = useStore();
  const storeRef = useRef(store);
  storeRef.current = store;
  const props = useRef({ mode, paused, onHud, onOver });
  props.current = { mode, paused, onHud, onOver };

  const size = useRef({ w: 1, h: 1 });
  const game = useRef<Game>(createGame({ best: store.best, guide: store.settings.guide }));
  const fx = useRef<Fx>(createFx());
  const [picture, setPicture] = useState<SkPicture | null>(null);
  const [popups, setPopups] = useState<Popup[]>([]);
  const popupId = useRef(0);

  // fresh game when gameKey changes, and a fresh calm one behind the menus
  useEffect(() => {
    game.current = createGame({ best: storeRef.current.best, guide: storeRef.current.settings.guide });
    if (mode === 'play') props.current.onHud({ score: 0, combo: 0 });
  }, [gameKey, mode]);
  useEffect(() => {
    game.current.guide = store.settings.guide;
  }, [store.settings.guide]);

  const addPopup = useCallback((main: string, sub: string | undefined, wx: number, wy: number, big = false) => {
    const { w, h } = size.current;
    const s = Math.min(w / W, h / H);
    const x = (w - W * s) / 2 + wx * s;
    const y = (h - H * s) / 2 + (wy - game.current.cam) * s;
    const id = ++popupId.current;
    setPopups((p) => [...p, { id, main, sub, x, y, big }]);
    setTimeout(() => setPopups((p) => p.filter((q) => q.id !== id)), 1000);
  }, []);

  const handle = useCallback(
    (events: GameEvent[]) => {
      const g = game.current;
      const st = storeRef.current;
      for (const e of events) {
        if (e.type === 'release') {
          play('release', 0.8);
          sparkBurst(fx.current, g.fly.x, g.fly.y, st.firefly.glow, 6, 2);
        } else if (e.type === 'latch') {
          play(e.perfect ? 'perfect' : 'latch');
          if (e.bonus) play('bonus');
          latchHaptic(e.perfect);
          sparkBurst(fx.current, e.x, e.y, st.lantern.glow, e.perfect ? 28 : 14, e.perfect ? 5 : 3.5);
          ringPulse(fx.current, e.x, e.y, st.firefly.glow, e.perfect);
          if (e.perfect) shake(fx.current, 4);
          addPopup(`+${e.pts}`, e.bonus ? st.t('bonus') : e.perfect ? st.t('perfect') : undefined, e.x + 40, e.y + 10, e.perfect);
          st.setBest(g.best);
          props.current.onHud({ score: g.score, combo: e.combo });
        } else if (e.type === 'record') {
          play('record');
          successHaptic();
          if (st.settings.confetti) confettiBurst(fx.current, 1);
          addPopup(st.t('newRecord'), undefined, g.held.x, g.held.y - 150, true);
        } else if (e.type === 'over') {
          play('over');
          failHaptic();
          shake(fx.current, 10);
          if (g.beat && st.settings.confetti) confettiBurst(fx.current, 1.2);
          sparkBurst(fx.current, g.fly.x, g.fly.y, st.firefly.glow, 18, 3);
          props.current.onOver({ score: g.score, best: g.best, beat: g.beat });
        }
      }
    },
    [addPopup],
  );

  // the game loop
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (t: number) => {
      const dt = Math.min(3, (t - last) / 16.667);
      last = t;
      const p = props.current;
      if (!p.paused) {
        const g = game.current;
        if (g.phase !== 'over' || p.mode === 'attract') {
          const { w, h } = size.current;
          const sc = Math.min(w / W, h / H);
          const view = { l: -(w - W * sc) / 2 / sc, r: (w + W * sc) / 2 / sc, t: g.cam - (h - H * sc) / 2 / sc, b: g.cam + (h + H * sc) / 2 / sc };
          handle(step(g, dt, view));
        }
        updateFx(fx.current, dt);
      }
      const { w, h } = size.current;
      const s = storeRef.current;
      const rec = Skia.PictureRecorder();
      const canvas = rec.beginRecording(Skia.XYWHRect(0, 0, w, h));
      drawFrame(canvas, { g: game.current, fx: fx.current, width: w, height: h, theme: s.theme, firefly: s.firefly, lantern: s.lantern, scene: p.mode === 'play' ? 'play' : 'menu' });
      setPicture(rec.finishRecordingAsPicture());
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [handle]);

  const onTap = () => {
    const p = props.current;
    if (p.mode !== 'play' || p.paused) return;
    handle(tap(game.current));
  };
  const onLayout = (e: LayoutChangeEvent) => {
    size.current = { w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height };
  };

  return (
    <View style={StyleSheet.absoluteFill} onLayout={onLayout}>
      <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
        {picture ? <Picture picture={picture} /> : null}
      </Canvas>
      <Pressable style={StyleSheet.absoluteFill} onPressIn={onTap} accessibilityLabel="Tap to release the firefly" />
      {popups.map((p) => (
        <PopupText key={p.id} p={p} />
      ))}
    </View>
  );
}

function PopupText({ p }: { p: Popup }) {
  const v = useRef(new Animated.Value(0)).current;
  const { theme } = useStore();
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 950, useNativeDriver: true }).start();
  }, [v]);
  const word = p.main.startsWith('+') && p.main.length <= 4;
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: p.x - 110,
        top: p.y - 50,
        width: 220,
        alignItems: 'center',
        opacity: v.interpolate({ inputRange: [0, 0.12, 0.8, 1], outputRange: [0, 1, 1, 0] }),
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [10, -46] }) }, { rotate: '-8deg' }, { scale: v.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.6, 1.12, 1] }) }],
      }}
    >
      <Text style={{ fontFamily: FONT.bold, fontSize: word ? (p.big ? 60 : 44) : 34, color: theme.title, textShadowColor: 'rgba(255,198,92,0.7)', textShadowRadius: 14, textShadowOffset: { width: 0, height: 0 } }}>{p.main}</Text>
      {p.sub ? <Text style={{ fontFamily: FONT.bold, fontSize: 24, marginTop: -8, color: '#ffffff', textShadowColor: 'rgba(0,0,0,0.3)', textShadowRadius: 6 }}>{p.sub}</Text> : null}
    </Animated.View>
  );
}
