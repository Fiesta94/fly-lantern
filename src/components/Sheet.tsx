import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../state/store';
import { FONT } from '../theme';
import { Backdrop } from './Backdrop';
import { IconButton } from './GlowButton';

/** A full-screen panel on the night scene: "Fly Lantern" heading, a subtitle and a close button. */
export function Sheet({ title, onClose, children, scroll = true }: { title: string; onClose: () => void; children: React.ReactNode; scroll?: boolean }) {
  const { theme, t } = useStore();
  const insets = useSafeAreaInsets();
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.sky[0], paddingTop: insets.top + 8, paddingBottom: insets.bottom + 8 }]}>
      <Backdrop />
      <View style={styles.header}>
        <View>
          <Text style={[styles.brand, { color: theme.title }]}>Fly Lantern</Text>
          <Text style={[styles.title, { color: theme.sub }]}>{title}</Text>
        </View>
        <IconButton icon="close" label={t('close')} onPress={onClose} />
      </View>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={styles.body}>{children}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', paddingHorizontal: 22, paddingBottom: 6 },
  brand: { fontFamily: FONT.bold, fontSize: 40, lineHeight: 46, textShadowColor: 'rgba(255,198,92,0.45)', textShadowRadius: 14, textShadowOffset: { width: 0, height: 0 } },
  title: { fontFamily: FONT.bold, fontSize: 24 },
  body: { padding: 22, paddingBottom: 120, gap: 14, flexGrow: 1 },
});
