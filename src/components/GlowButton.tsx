import Ionicons from '@expo/vector-icons/Ionicons';
import { Canvas, LinearGradient as SkiaGradient, Path, Skia, vec } from '@shopify/react-native-skia';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useRef, useState } from 'react';
import { Animated, LayoutChangeEvent, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { play } from '../services/audio';
import { tapHaptic } from '../services/feedback';
import { useStore } from '../state/store';
import { FONT } from '../theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

function usePress() {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (v: number) => Animated.spring(scale, { toValue: v, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
  return { scale, onPressIn: () => to(0.96), onPressOut: () => to(1) };
}

type Props = {
  label: string;
  onPress: () => void;
  /** tag = ticket shape with a hole (main Play button), pill = glossy rounded button, quiet = outlined */
  variant?: 'tag' | 'pill' | 'quiet';
  style?: StyleProp<ViewStyle>;
  icon?: IconName;
  /** same smaller size for every variant (used for paired Back / Next buttons) */
  compact?: boolean;
};

export function GlowButton({ label, onPress, variant = 'pill', style, icon, compact }: Props) {
  const { theme } = useStore();
  const { scale, onPressIn, onPressOut } = usePress();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
  const primary = variant !== 'quiet';
  const h = compact || variant === 'quiet' ? 60 : 72;
  const fontSize = compact ? 22 : variant === 'quiet' ? 24 : 34;
  const press = () => {
    play('tap');
    tapHaptic();
    onPress();
  };
  const text = (
    <View style={styles.row}>
      {icon ? <Ionicons name={icon} size={24} color={primary ? theme.onAccent : theme.text} style={{ marginRight: 8 }} /> : null}
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.55} style={[styles.label, { color: primary ? theme.onAccent : theme.text, fontSize }]}>
        {label}
      </Text>
    </View>
  );
  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <Pressable onPress={press} onPressIn={onPressIn} onPressOut={onPressOut} accessibilityRole="button" accessibilityLabel={label}>
        {variant === 'tag' ? (
          <View style={{ height: h, alignItems: 'center', justifyContent: 'center' }} onLayout={onLayout}>
            {box.w > 0 && <TagShape w={box.w} h={box.h} top={theme.accent} bottom={theme.accentDeep} />}
            <View style={{ paddingLeft: 22 }}>{text}</View>
          </View>
        ) : variant === 'pill' ? (
          <View style={[styles.glow, { shadowColor: theme.accentDeep, borderRadius: h / 2 }]}>
            <LinearGradient colors={[theme.accent, theme.accentDeep]} style={[styles.pill, { height: h, borderRadius: h / 2 }]}>
              <View style={[styles.sheen, { borderTopLeftRadius: h / 2, borderTopRightRadius: h / 2 }]} />
              {text}
            </LinearGradient>
          </View>
        ) : (
          <View style={[styles.pill, { height: h, borderRadius: h / 2, backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 2 }]}>{text}</View>
        )}
      </Pressable>
    </Animated.View>
  );
}

/** Ticket-shaped button background with a gradient, sheen and punched hole. */
function TagShape({ w, h, top, bottom }: { w: number; h: number; top: string; bottom: string }) {
  const pad = 20;
  const built = useMemo(() => {
    const cut = h * 0.34;
    const r = 16;
    const path = Skia.PathBuilder.Make()
      .moveTo(cut, 0)
      .lineTo(w - r, 0)
      .quadTo(w, 0, w, r)
      .lineTo(w, h - cut)
      .lineTo(w - cut, h)
      .lineTo(r, h)
      .quadTo(0, h, 0, h - r)
      .lineTo(0, cut)
      .close()
      .build();
    const hole = Skia.PathBuilder.Make().addCircle(h * 0.32, h * 0.5, h * 0.075).build();
    const sheen = Skia.PathBuilder.Make().moveTo(cut, 0).lineTo(w - r, 0).quadTo(w, 0, w, r).lineTo(w, h * 0.42).lineTo(0, h * 0.42).lineTo(0, cut).close().build();
    return { path, hole, sheen };
  }, [w, h]);
  return (
    <Canvas style={{ position: 'absolute', left: -pad, top: -pad, width: w + pad * 2, height: h + pad * 2 }} pointerEvents="none">
      <Path path={built.path} transform={[{ translateX: pad }, { translateY: pad }]} color={bottom} opacity={0.6} style="fill" />
      <Path path={built.path} transform={[{ translateX: pad }, { translateY: pad }]} style="fill">
        <SkiaGradient start={vec(0, 0)} end={vec(0, h)} colors={[top, bottom]} />
      </Path>
      <Path path={built.sheen} transform={[{ translateX: pad }, { translateY: pad }]} color="rgba(255,255,255,0.22)" />
      <Path path={built.hole} transform={[{ translateX: pad }, { translateY: pad }]} color="#7a3a2a" opacity={0.75} />
      <Path path={built.path} transform={[{ translateX: pad }, { translateY: pad }]} style="stroke" strokeWidth={2.5} color="rgba(255,255,255,0.5)" />
    </Canvas>
  );
}

/** Round button for close, pause and settings. */
export function IconButton({ icon, onPress, label, style }: { icon: IconName; onPress: () => void; label: string; style?: StyleProp<ViewStyle> }) {
  const { theme } = useStore();
  const { scale, onPressIn, onPressOut } = usePress();
  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        hitSlop={8}
        onPress={() => {
          play('tap');
          tapHaptic();
          onPress();
        }}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        style={[styles.round, { backgroundColor: 'rgba(190,150,255,0.32)', borderColor: 'rgba(255,236,205,0.25)' }]}
      >
        <Ionicons name={icon} size={28} color={theme.name === 'night' ? '#ffffff' : theme.text} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pill: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, overflow: 'hidden' },
  glow: { shadowOpacity: 0.6, shadowRadius: 18, shadowOffset: { width: 0, height: 4 }, elevation: 10 },
  sheen: { position: 'absolute', top: 0, left: 0, right: 0, height: '42%', backgroundColor: 'rgba(255,255,255,0.22)' },
  row: { flexDirection: 'row', alignItems: 'center', maxWidth: '100%' },
  label: { fontFamily: FONT.bold, flexShrink: 1, textAlign: 'center' },
  round: { width: 54, height: 54, borderRadius: 27, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
