import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GlowButton } from '../components/GlowButton';
import { Sheet } from '../components/Sheet';
import { STRINGS } from '../i18n';
import { useStore } from '../state/store';
import { FONT } from '../theme';

export function HowToScreen({ onClose }: { onClose: () => void }) {
  const { theme, t, lang } = useStore();
  const S = STRINGS[lang];
  const pages = [
    { title: S.how1t, lines: S.how1 },
    { title: S.how2t, lines: S.how2 },
    { title: S.how3t, lines: S.how3 },
  ];
  const [i, setI] = useState(0);
  const last = i === pages.length - 1;
  const P = pages[i];
  return (
    <Sheet title={t('howToPlay')} onClose={onClose} scroll={false}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.h, { color: theme.title }]}>{P.title}</Text>
        {P.lines.map((line, k) => (
          <Text key={k} style={[styles.p, { color: theme.text }]}>
            {line}
          </Text>
        ))}
      </View>
      <View style={styles.dots}>
        {pages.map((_, k) => (
          <View key={k} style={[styles.dot, { backgroundColor: k === i ? theme.accent : theme.border }]} />
        ))}
      </View>
      <View style={styles.nav}>
        <GlowButton label={t('back')} variant="quiet" compact onPress={() => (i > 0 ? setI(i - 1) : onClose())} style={styles.navBtn} />
        <GlowButton label={last ? t('gotIt') : t('next')} variant="pill" compact onPress={() => (last ? onClose() : setI(i + 1))} style={styles.navBtn} />
      </View>
    </Sheet>
  );
}
const styles = StyleSheet.create({
  h: { fontFamily: FONT.bold, fontSize: 30, marginBottom: 14 },
  p: { fontFamily: FONT.regular, fontSize: 19, lineHeight: 28, marginBottom: 12 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  nav: { flexDirection: 'row', gap: 12 },
  navBtn: { flex: 1, flexBasis: 0 }, // equal width, whatever the language
});
