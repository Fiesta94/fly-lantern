import * as Haptics from 'expo-haptics';

let on = true;
export const setHapticsEnabled = (v: boolean) => {
  on = v;
};
export const tapHaptic = () => on && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
export const latchHaptic = (perfect: boolean) =>
  on && Haptics.impactAsync(perfect ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
export const successHaptic = () => on && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
export const failHaptic = () => on && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
