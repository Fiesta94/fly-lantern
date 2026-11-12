import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet } from 'react-native';
import { play } from '../services/audio';

// The opening animation. It starts looking exactly like the native splash screen (same color,
// same logo, same size) so there is no jump, then the logo glows, lifts away and the menu appears.
// Change these numbers to make it faster or slower (milliseconds).
const PULSE_MS = 700; // logo breathes and a glow ring spreads
const HOLD_MS = 250; // small pause
const LEAVE_MS = 650; // logo lifts away while the overlay fades
export const INTRO_TOTAL_MS = PULSE_MS + HOLD_MS + LEAVE_MS;

const SPLASH_COLOR = '#170f40'; // must match the splash backgroundColor in app.json

type Props = { onReveal: () => void; onDone: () => void };

export function IntroScreen({ onReveal, onDone }: Props) {
  const pulse = useRef(new Animated.Value(0)).current; // 0 -> 1 during the glow
  const leave = useRef(new Animated.Value(0)).current; // 0 -> 1 while leaving
  const fade = useRef(new Animated.Value(1)).current; // overlay opacity
  const ended = useRef(false);

  const finish = () => {
    if (ended.current) return;
    ended.current = true;
    pulse.stopAnimation();
    leave.stopAnimation();
    fade.stopAnimation();
    onReveal();
    onDone();
  };

  useEffect(() => {
    // the native splash can go now: this screen looks identical underneath it
    SplashScreen.hideAsync().catch(() => {});
    const revealTimer = setTimeout(() => {
      if (ended.current) return;
      onReveal();
      play('perfect', 0.5);
    }, PULSE_MS + HOLD_MS);
    const anim = Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: PULSE_MS, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.delay(HOLD_MS),
      Animated.parallel([
        Animated.timing(leave, { toValue: 1, duration: LEAVE_MS, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
        Animated.timing(fade, { toValue: 0, duration: LEAVE_MS, delay: 120, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]),
    ]);
    anim.start(({ finished }) => {
      if (finished) finish();
    });
    return () => {
      clearTimeout(revealTimer);
      anim.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const logoScale = Animated.multiply(
    pulse.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.06, 1] }),
    leave.interpolate({ inputRange: [0, 1], outputRange: [1, 1.5] }),
  );

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: SPLASH_COLOR, opacity: fade }]}>
      <Pressable style={styles.center} onPress={finish} accessibilityLabel="Skip intro">
        <Animated.View
          style={[
            styles.ring,
            {
              opacity: pulse.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 0.35, 0] }),
              transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.9] }) }],
            },
          ]}
        />
        <Animated.View style={{ opacity: leave.interpolate({ inputRange: [0, 0.8, 1], outputRange: [1, 0.4, 0] }), transform: [{ scale: logoScale }, { translateY: leave.interpolate({ inputRange: [0, 1], outputRange: [0, -60] }) }] }}>
          <Image source={require('../../assets/splash-icon.png')} style={styles.logo} resizeMode="contain" />
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 240, height: 240 },
  ring: { position: 'absolute', width: 240, height: 240, borderRadius: 120, borderWidth: 3, borderColor: '#ffc65c' },
});
