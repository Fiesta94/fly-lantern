import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { Sheet } from '../components/Sheet';
import { STRINGS } from '../i18n';
import { useStore } from '../state/store';
import { FONT } from '../theme';

// IMPORTANT: placeholder wording for development. Before you publish on Google Play or the App Store,
// replace it with a real privacy policy hosted at a public web address (both stores ask for that link),
// and update it if you add ads, analytics, accounts or purchases.
export function PrivacyScreen({ onClose }: { onClose: () => void }) {
  const { theme, t, lang } = useStore();
  return (
    <Sheet title={t('privacy')} onClose={onClose}>
      {STRINGS[lang].privacyText.map((line, i) => (
        <Text key={i} style={[styles.p, { color: theme.text }]}>
          {line}
        </Text>
      ))}
    </Sheet>
  );
}
const styles = StyleSheet.create({ p: { fontFamily: FONT.regular, fontSize: 19, lineHeight: 28 } });
