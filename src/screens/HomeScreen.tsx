import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlowButton, IconButton } from '../components/GlowButton';
import { useStore } from '../state/store';
import { FONT } from '../theme';

type Props = { onPlay: () => void; onSkins: () => void; onHow: () => void; onSettings: () => void };

export function HomeScreen({ onPlay, onSkins, onHow, onSettings }: Props) {
  const { theme, best, t } = useStore();
  const insets = useSafeAreaInsets();
  // entrance: the title drops in, then the buttons rise, then the best score fades up
  const a = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  useEffect(() => {
    Animated.stagger(
      160,
      a.map((v) => Animated.timing(v, { toValue: 1, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: true })),
    ).start();
  }, [a]);
  const rise = (v: Animated.Value, from: number) => ({ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }] });
  const glow = { textShadowColor: 'rgba(255,198,92,0.55)', textShadowRadius: 26, textShadowOffset: { width: 0, height: 0 } };
  return (
    <View style={[StyleSheet.absoluteFill, { paddingTop: insets.top + 10, paddingBottom: insets.bottom + 16 }]} pointerEvents="box-none">
      <View style={styles.top} pointerEvents="box-none">
        <IconButton icon="settings" label={t('settings')} onPress={onSettings} />
      </View>
      <Animated.View style={[styles.titleWrap, rise(a[0], -40)]} pointerEvents="none">
        <Text style={[styles.title, glow, { color: theme.title }]} numberOfLines={1} adjustsFontSizeToFit>Fly</Text>
        <Text style={[styles.title, glow, styles.second, { color: theme.title }]} numberOfLines={1} adjustsFontSizeToFit>Lantern</Text>
      </Animated.View>
      <View style={{ flex: 1 }} pointerEvents="none" />
      <View style={styles.buttons}>
        <Animated.View style={rise(a[1], 50)}>
          <GlowButton label={t('play')} variant="tag" onPress={onPlay} />
        </Animated.View>
        <Animated.View style={[{ gap: 14 }, rise(a[1], 60)]}>
          <GlowButton label={t('skins')} variant="quiet" onPress={onSkins} style={styles.narrow} />
          <GlowButton label={t('howToPlay')} variant="quiet" onPress={onHow} style={styles.narrow} />
        </Animated.View>
        <Animated.Text style={[styles.best, { color: theme.title }, { opacity: a[2] }]}>✦  {t('bestScore', { n: best })}  ✦</Animated.Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'flex-end', paddingHorizontal: 20, height: 56 },
  titleWrap: { alignItems: 'center', marginTop: -6, paddingHorizontal: 24 },
  title: { fontFamily: FONT.bold, fontSize: 96, lineHeight: 96, letterSpacing: -1, textAlign: 'center' },
  second: { marginTop: -8 },
  buttons: { paddingHorizontal: 34, gap: 14 },
  narrow: { marginHorizontal: 12 },
  best: { fontFamily: FONT.bold, fontSize: 20, textAlign: 'center', marginTop: 8 },
});
