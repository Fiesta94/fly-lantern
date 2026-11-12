import { Canvas, Picture, Skia } from '@shopify/react-native-skia';
import React, { useMemo, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { drawBackdrop, drawFireflyArt, drawLanternArt } from '../game/art';
import { useStore } from '../state/store';
import type { FireflySkin, LanternSkin } from '../skins';

/** The static night scene (sky, stars, pagoda, gate, hills) used behind full-screen panels. */
export function Backdrop() {
  const { theme, lantern } = useStore();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const picture = useMemo(() => {
    if (!size.w) return null;
    const rec = Skia.PictureRecorder();
    const c = rec.beginRecording(Skia.XYWHRect(0, 0, size.w, size.h));
    drawBackdrop(c, size.w, size.h, theme, 0, true, lantern);
    return rec.finishRecordingAsPicture();
  }, [size, theme, lantern]);
  const onLayout = (e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
  return (
    <View style={StyleSheet.absoluteFill} onLayout={onLayout} pointerEvents="none">
      <Canvas style={StyleSheet.absoluteFill}>{picture ? <Picture picture={picture} /> : null}</Canvas>
    </View>
  );
}

/** A small picture of one skin, used on the Skins screen. */
export function SkinArt({ kind, firefly, lantern, size = 110 }: { kind: 'firefly' | 'lantern'; firefly?: FireflySkin; lantern?: LanternSkin; size?: number }) {
  const { theme } = useStore();
  const picture = useMemo(() => {
    const rec = Skia.PictureRecorder();
    const c = rec.beginRecording(Skia.XYWHRect(0, 0, size, size));
    if (kind === 'firefly' && firefly) drawFireflyArt(c, firefly, theme, size * 0.5, size * 0.52, size / 38, 0.8, 1);
    if (kind === 'lantern' && lantern) drawLanternArt(c, lantern, size * 0.5, size * 0.4, size / 150, 1);
    // a few sparkles around, like the artwork
    return rec.finishRecordingAsPicture();
  }, [kind, firefly, lantern, size, theme]);
  return (
    <Canvas style={{ width: size, height: size }}>
      <Picture picture={picture} />
    </Canvas>
  );
}
