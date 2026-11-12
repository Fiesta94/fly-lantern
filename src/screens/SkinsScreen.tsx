import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SkinArt } from '../components/Backdrop';
import { Sheet } from '../components/Sheet';
import { Segmented } from '../components/Toggle';
import { play } from '../services/audio';
import { tapHaptic } from '../services/feedback';
import { FIREFLIES, LANTERNS, isUnlocked, type FireflySkin, type LanternSkin } from '../skins';
import { useStore } from '../state/store';
import { FONT } from '../theme';

export function SkinsScreen({ onClose }: { onClose: () => void }) {
  const { theme, best, firefly, lantern, pickFirefly, pickLantern, t } = useStore();
  const [tab, setTab] = useState<'firefly' | 'lantern'>('firefly');
  const list: (FireflySkin | LanternSkin)[] = tab === 'firefly' ? FIREFLIES : LANTERNS;
  const selectedId = tab === 'firefly' ? firefly.id : lantern.id;
  return (
    <Sheet title={t('skins')} onClose={onClose}>
      <Segmented options={[{ id: 'firefly', label: t('firefly') }, { id: 'lantern', label: t('lantern') }]} value={tab} onChange={setTab} />
      <View style={styles.grid}>
        {list.map((s) => {
          const open = isUnlocked(s.unlock, best);
          const on = s.id === selectedId;
          const need = s.unlock.type === 'score' ? s.unlock.best : 0;
          return (
            <Pressable
              key={s.id}
              disabled={!open}
              onPress={() => {
                play('tap');
                tapHaptic();
                tab === 'firefly' ? pickFirefly(s.id) : pickLantern(s.id);
              }}
              style={[styles.card, { backgroundColor: theme.surface, borderColor: on ? theme.accent : 'transparent', borderWidth: on ? 3 : 0 }]}
            >
              {on && (
                <View style={[styles.check, { backgroundColor: theme.accent }]}>
                  <Ionicons name="checkmark" size={20} color={theme.onAccent} />
                </View>
              )}
              {tab === 'firefly' ? <SkinArt kind="firefly" firefly={s as FireflySkin} /> : <SkinArt kind="lantern" lantern={s as LanternSkin} />}
              <Text style={[styles.name, { color: theme.text }]}>{open ? s.name : `${s.name} ${need}`}</Text>
              {!open && (
                <View style={[styles.lock, { backgroundColor: 'rgba(255,255,255,0.14)' }]}>
                  <Ionicons name="lock-closed" size={15} color={theme.text} />
                  <Text style={[styles.req, { color: theme.text }]}>{t('scoreReq', { n: need })}</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 6 },
  card: { width: '48%', flexGrow: 1, alignItems: 'center', paddingTop: 10, paddingBottom: 14, borderRadius: 26, gap: 2 },
  check: { position: 'absolute', top: 10, right: 10, width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  name: { fontFamily: FONT.bold, fontSize: 22 },
  lock: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, marginTop: 6 },
  req: { fontFamily: FONT.bold, fontSize: 14 },
});
