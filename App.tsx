import Ionicons from '@expo/vector-icons/Ionicons';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { BackHandler, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton } from './src/components/GlowButton';
import { GameStage, type Hud, type OverInfo } from './src/GameStage';
import { GameOverScreen } from './src/screens/GameOverScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { IntroScreen } from './src/screens/IntroScreen';
import { HowToScreen } from './src/screens/HowToScreen';
import { PauseScreen } from './src/screens/PauseScreen';
import { PrivacyScreen } from './src/screens/PrivacyScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { SkinsScreen } from './src/screens/SkinsScreen';
import { initAudio, play } from './src/services/audio';
import { StoreProvider, useStore } from './src/state/store';
import { FONT } from './src/theme';

// keep the native splash screen on until the opening animation is ready to take over
SplashScreen.preventAutoHideAsync().catch(() => {});

type Screen = 'home' | 'playing' | 'over';
type Panel = null | 'settings' | 'skins' | 'how' | 'privacy';

function Root() {
  const { theme, ready, best, seenHowTo, markHowToSeen } = useStore();
  const insets = useSafeAreaInsets();
  const [screen, setScreen] = useState<Screen>('home');
  const [panel, setPanel] = useState<Panel>(null);
  const [phase, setPhase] = useState<'intro' | 'reveal' | 'done'>('intro'); // opening animation
  const [paused, setPaused] = useState(false);
  const [gameKey, setGameKey] = useState(0);
  const [hud, setHud] = useState<Hud>({ score: 0, combo: 0 });
  const [result, setResult] = useState<OverInfo>({ score: 0, best: 0, beat: false });
  const [afterHow, setAfterHow] = useState(false); // start playing once the first-time guide is closed

  useEffect(() => {
    initAudio();
  }, []);

  const startGame = useCallback(() => {
    setGameKey((k) => k + 1);
    setHud({ score: 0, combo: 0 });
    setPaused(false);
    setPanel(null);
    setScreen('playing');
  }, []);

  const onPlay = () => {
    if (!seenHowTo) {
      markHowToSeen();
      setAfterHow(true);
      setPanel('how');
    } else startGame();
  };
  const closePanel = () => {
    const wasHow = panel === 'how';
    setPanel(panel === 'privacy' ? 'settings' : null);
    if (wasHow && afterHow) {
      setAfterHow(false);
      startGame();
    }
  };

  // Android back button: pause while playing, close panels, otherwise leave default behaviour
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (panel) {
        closePanel();
        return true;
      }
      if (screen === 'playing' && !paused) {
        setPaused(true);
        return true;
      }
      if (paused) {
        setPaused(false);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  });

  if (!ready) return <View style={[styles.fill, { backgroundColor: theme.sky[0] }]} />;

  return (
    <View style={[styles.fill, { backgroundColor: theme.sky[0] }]}>
      <StatusBar style={theme.statusBar} />
      <GameStage mode={screen === 'playing' ? 'play' : 'attract'} paused={paused || panel !== null} gameKey={gameKey} onHud={setHud} onOver={(o) => { setResult(o); setScreen('over'); }} />

      {screen === 'playing' && !paused && (
        <View style={[styles.hud, { paddingTop: insets.top + 10 }]} pointerEvents="box-none">
          <View style={styles.hudTop} pointerEvents="box-none">
            <IconButton icon="close" label="Main menu" onPress={() => { setGameKey((k) => k + 1); setScreen('home'); }} />
            <View style={styles.center} pointerEvents="none">
              <Text style={[styles.score, { color: theme.title }]}>{hud.score}</Text>
              <View style={styles.dots}>
                {[0, 1, 2].map((i) => {
                  const filled = hud.combo === 0 ? 0 : ((hud.combo - 1) % 3) + 1;
                  return <View key={i} style={[styles.dot, { backgroundColor: i < filled ? theme.title : 'transparent', borderColor: theme.title }]} />;
                })}
              </View>
            </View>
            <IconButton icon="pause" label="Pause" onPress={() => setPaused(true)} />
          </View>
        </View>
      )}

      {screen === 'home' && !panel && phase !== 'intro' && <HomeScreen onPlay={onPlay} onSkins={() => setPanel('skins')} onHow={() => setPanel('how')} onSettings={() => setPanel('settings')} />}
      {screen === 'over' && !panel && <GameOverScreen score={result.score} best={result.best} beat={result.beat} onRetry={startGame} onHome={() => { setGameKey((k) => k + 1); setScreen('home'); }} />}
      {screen === 'playing' && paused && !panel && (
        <PauseScreen onResume={() => setPaused(false)} onRestart={startGame} onSettings={() => setPanel('settings')} onHome={() => { setPaused(false); setGameKey((k) => k + 1); setScreen('home'); }} />
      )}

      {panel === 'settings' && <SettingsScreen onClose={closePanel} onHow={() => setPanel('how')} onPrivacy={() => setPanel('privacy')} />}
      {panel === 'skins' && <SkinsScreen onClose={closePanel} />}
      {panel === 'how' && <HowToScreen onClose={closePanel} />}
      {panel === 'privacy' && <PrivacyScreen onClose={closePanel} />}

      {phase !== 'done' && <IntroScreen onReveal={() => setPhase((p) => (p === 'intro' ? 'reveal' : p))} onDone={() => setPhase('done')} />}
    </View>
  );
}

export default function App() {
  const [loaded] = useFonts({
    Fredoka_500Medium: require('./assets/fonts/Fredoka_500Medium.ttf'),
    Fredoka_700Bold: require('./assets/fonts/Fredoka_700Bold.ttf'),
    ...Ionicons.font,
  });
  if (!loaded) return null;
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Root />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  hud: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  hudTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 20 },
  center: { alignItems: 'center' },
  score: { fontFamily: FONT.bold, fontSize: 76, lineHeight: 82, textShadowColor: 'rgba(255,198,92,0.6)', textShadowRadius: 18, textShadowOffset: { width: 0, height: 0 } },
  bestSmall: { fontFamily: FONT.regular, fontSize: 15 },
  dots: { flexDirection: 'row', gap: 10, marginTop: 6 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2 },
});
