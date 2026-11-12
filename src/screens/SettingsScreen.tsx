import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LANGUAGES } from '../i18n';
import { play } from '../services/audio';
import { tapHaptic } from '../services/feedback';
import { GlowButton } from '../components/GlowButton';
import { Sheet } from '../components/Sheet';
import { Segmented, ToggleRow } from '../components/Toggle';
import { useStore } from '../state/store';
import { FONT } from '../theme';

export function SettingsScreen({ onClose, onHow, onPrivacy }: { onClose: () => void; onHow: () => void; onPrivacy: () => void }) {
  const { settings, setSetting, theme, t } = useStore();
  return (
    <Sheet title={t('settings')} onClose={onClose}>
      <ToggleRow label={t('sound')} value={settings.sfx} onChange={(v) => setSetting('sfx', v)} />
      <ToggleRow label={t('vibration')} value={settings.haptics} onChange={(v) => setSetting('haptics', v)} />
      <ToggleRow label={t('guide')} hint={t('guideHint')} value={settings.guide} onChange={(v) => setSetting('guide', v)} />
      <ToggleRow label={t('confetti')} hint={t('confettiHint')} value={settings.confetti} onChange={(v) => setSetting('confetti', v)} />
      <Text style={[styles.section, { color: theme.sub }]}>{t('look')}</Text>
      <Segmented options={[{ id: 'night', label: t('night') }, { id: 'light', label: t('light') }]} value={settings.theme} onChange={(v) => setSetting('theme', v)} />
      <Text style={[styles.section, { color: theme.sub }]}>{t('language')}</Text>
      <View style={styles.langs}>
        {LANGUAGES.map((l) => {
          const on = l.id === settings.lang;
          return (
            <Pressable
              key={l.id}
              onPress={() => {
                play('tap');
                tapHaptic();
                setSetting('lang', l.id);
              }}
              style={[styles.lang, { backgroundColor: on ? theme.accent : theme.surface, borderColor: on ? theme.accent : theme.border }]}
            >
              <Text style={[styles.langText, { color: on ? theme.onAccent : theme.text }]}>{l.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={[styles.section, { color: theme.sub }]}>{t('about')}</Text>
      <GlowButton label={t('howToPlay')} variant="quiet" onPress={onHow} />
      <GlowButton label={t('privacy')} variant="quiet" onPress={onPrivacy} />
    </Sheet>
  );
}
const styles = StyleSheet.create({
  section: { fontFamily: FONT.bold, fontSize: 17, marginTop: 8 },
  langs: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  lang: { flexBasis: '47%', flexGrow: 1, paddingVertical: 14, borderRadius: 22, borderWidth: 2, alignItems: 'center' },
  langText: { fontFamily: FONT.bold, fontSize: 19 },
});
