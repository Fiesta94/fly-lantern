import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { play } from '../services/audio';
import { tapHaptic } from '../services/feedback';
import { useStore } from '../state/store';
import { FONT } from '../theme';

export function ToggleRow({ label, hint, value, onChange }: { label: string; hint?: string; value: boolean; onChange: (v: boolean) => void }) {
  const { theme } = useStore();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      onPress={() => {
        play('tap');
        tapHaptic();
        onChange(!value);
      }}
      style={[styles.row, { backgroundColor: theme.surface, borderColor: theme.border }]}
    >
      <View style={{ flex: 1 }}>
        <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
        {hint ? <Text style={[styles.hint, { color: theme.sub }]}>{hint}</Text> : null}
      </View>
      <View style={[styles.track, { backgroundColor: value ? theme.accent : 'rgba(255,255,255,0.25)' }]}>
        <View style={[styles.knob, { alignSelf: value ? 'flex-end' : 'flex-start', backgroundColor: value ? theme.onAccent : '#fff' }]} />
      </View>
    </Pressable>
  );
}

/** Pill-shaped tab switch: the chosen option is filled gold. */
export function Segmented<T extends string>({ options, value, onChange }: { options: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  const { theme } = useStore();
  return (
    <View style={[styles.seg, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable
            key={o.id}
            onPress={() => {
              play('tap');
              tapHaptic();
              onChange(o.id);
            }}
            style={[styles.segItem, on && { backgroundColor: theme.accent }]}
          >
            <Text style={[styles.segText, { color: on ? theme.onAccent : theme.text }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 24, borderWidth: 1.5 },
  label: { fontFamily: FONT.bold, fontSize: 20 },
  hint: { fontFamily: FONT.regular, fontSize: 14, marginTop: 2 },
  track: { width: 54, height: 31, borderRadius: 16, padding: 3, justifyContent: 'center' },
  knob: { width: 25, height: 25, borderRadius: 13 },
  seg: { flexDirection: 'row', padding: 4, borderRadius: 30, borderWidth: 2 },
  segItem: { flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: 26 },
  segText: { fontFamily: FONT.bold, fontSize: 22 },
});
