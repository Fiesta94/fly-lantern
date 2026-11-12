import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GlowButton } from '../components/GlowButton';
import { useStore } from '../state/store';
import { FONT } from '../theme';

type Props = { onResume: () => void; onRestart: () => void; onSettings: () => void; onHome: () => void };

export function PauseScreen({ onResume, onRestart, onSettings, onHome }: Props) {
  const { theme, t } = useStore();
  return (
    <View style={[StyleSheet.absoluteFill, styles.wrap, { backgroundColor: theme.overlay }]}>
      <Text style={[styles.title, { color: theme.title }]}>{t('paused')}</Text>
      <View style={styles.list}>
        <GlowButton label={t('resume')} variant="pill" onPress={onResume} />
        <GlowButton label={t('restart')} variant="quiet" onPress={onRestart} />
        <GlowButton label={t('settings')} variant="quiet" onPress={onSettings} />
        <GlowButton label={t('mainMenu')} variant="quiet" onPress={onHome} />
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', padding: 30 },
  title: { fontFamily: FONT.bold, fontSize: 56, marginBottom: 28, textShadowColor: 'rgba(255,198,92,0.5)', textShadowRadius: 20, textShadowOffset: { width: 0, height: 0 } },
  list: { width: '100%', maxWidth: 380, gap: 14 },
});
