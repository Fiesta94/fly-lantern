import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getLocales } from 'expo-localization';
import { LANGUAGES, translate, type Key, type Lang } from '../i18n';
import { setSfxEnabled } from '../services/audio';
import { setHapticsEnabled } from '../services/feedback';
import { fireflyById, lanternById, type FireflySkin, type LanternSkin } from '../skins';
import { THEMES, type Theme, type ThemeName } from '../theme';

export type Settings = { sfx: boolean; haptics: boolean; guide: boolean; confetti: boolean; theme: ThemeName; lang: Lang };
const deviceLang = (): Lang => {
  try {
    const code = getLocales()[0]?.languageCode ?? 'en';
    return LANGUAGES.some((l) => l.id === code) ? (code as Lang) : 'en';
  } catch {
    return 'en';
  }
};
type Saved = { best: number; settings: Settings; fireflyId: string; lanternId: string; seenHowTo: boolean };

const KEY = 'fly-lantern/v1';
const DEFAULTS: Saved = {
  best: 0,
  settings: { sfx: true, haptics: true, guide: true, confetti: true, theme: 'night', lang: deviceLang() },
  fireflyId: 'classic',
  lanternId: 'ruby',
  seenHowTo: false,
};

type Store = {
  ready: boolean;
  best: number;
  settings: Settings;
  t: (key: Key, vars?: Record<string, string | number>) => string;
  lang: Lang;
  theme: Theme;
  firefly: FireflySkin;
  lantern: LanternSkin;
  seenHowTo: boolean;
  setBest: (n: number) => void;
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  pickFirefly: (id: string) => void;
  pickLantern: (id: string) => void;
  markHowToSeen: () => void;
};

const Ctx = createContext<Store | null>(null);
export const useStore = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside <StoreProvider>');
  return s;
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Saved>(DEFAULTS);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          const p = JSON.parse(raw) as Partial<Saved>;
          setData({ ...DEFAULTS, ...p, settings: { ...DEFAULTS.settings, ...(p.settings ?? {}) } });
        }
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
    setSfxEnabled(data.settings.sfx);
    setHapticsEnabled(data.settings.haptics);
  }, [data]);

  const setBest = useCallback((n: number) => setData((d) => (n > d.best ? { ...d, best: n } : d)), []);
  const setSetting = useCallback(
    <K extends keyof Settings>(key: K, value: Settings[K]) => setData((d) => ({ ...d, settings: { ...d.settings, [key]: value } })),
    [],
  );
  const pickFirefly = useCallback((id: string) => setData((d) => ({ ...d, fireflyId: id })), []);
  const pickLantern = useCallback((id: string) => setData((d) => ({ ...d, lanternId: id })), []);
  const markHowToSeen = useCallback(() => setData((d) => ({ ...d, seenHowTo: true })), []);

  const value = useMemo<Store>(
    () => ({
      ready,
      best: data.best,
      settings: data.settings,
      lang: data.settings.lang,
      t: (key: Key, vars?: Record<string, string | number>) => translate(data.settings.lang, key, vars),
      theme: THEMES[data.settings.theme],
      firefly: fireflyById(data.fireflyId),
      lantern: lanternById(data.lanternId),
      seenHowTo: data.seenHowTo,
      setBest,
      setSetting,
      pickFirefly,
      pickLantern,
      markHowToSeen,
    }),
    [ready, data, setBest, setSetting, pickFirefly, pickLantern, markHowToSeen],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
