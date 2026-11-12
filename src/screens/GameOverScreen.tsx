import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlowButton, IconButton } from '../components/GlowButton';
import { useStore } from '../state/store';
import { FONT } from '../theme';

type Props = { score: number; best: number; beat: boolean; onRetry: () => void; onHome: () => void };

export function GameOverScreen({ score, best, beat, onRetry, onHome }: Props) {
  const { theme, t } = useStore();
  const insets = useSafeAreaInsets();
  const glow = { textShadowColor: 'rgba(255,198,92,0.6)', textShadowRadius: 28, textShadowOffset: { width: 0, height: 0 } };
  return (
    <View style={[StyleSheet.absoluteFill, { paddingTop: insets.top + 10, paddingBottom: insets.bottom + 16 }]} pointerEvents="box-none">
      <View style={styles.top} pointerEvents="box-none">
        <IconButton icon="close" label={t('mainMenu')} onPress={onHome} />
      </View>
      <View style={styles.center} pointerEvents="none">
        {beat ? (
          <View style={[styles.badge, { backgroundColor: theme.accent, shadowColor: theme.accentDeep }]}>
            <Text style={[styles.badgeText, { color: theme.onAccent }]}>{t('newRecord')}</Text>
          </View>
        ) : null}
        <Text style={[styles.score, glow, { color: theme.title }]}>{score}</Text>
        <Text style={[styles.best, { color: theme.title }]}>✦  {t('bestScore', { n: best })}  ✦</Text>
      </View>
      <View style={{ flex: 1 }} pointerEvents="none" />
      <View style={styles.buttons}>
        <GlowButton label={t('playAgain')} variant="pill" onPress={onRetry} />
        <GlowButton label={t('mainMenu')} variant="quiet" onPress={onHome} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'flex-end', paddingHorizontal: 20, height: 56 },
  center: { alignItems: 'center', marginTop: 6 },
  badge: { paddingHorizontal: 30, paddingVertical: 10, borderRadius: 30, shadowOpacity: 0.7, shadowRadius: 20, shadowOffset: { width: 0, height: 0 }, elevation: 10 },
  badgeText: { fontFamily: FONT.bold, fontSize: 30 },
  score: { fontFamily: FONT.bold, fontSize: 190, lineHeight: 205, marginTop: 8 },
  best: { fontFamily: FONT.bold, fontSize: 22 },
  buttons: { paddingHorizontal: 26, gap: 14 },
});
