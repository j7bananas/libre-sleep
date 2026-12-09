import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { clamp, todayISO } from './date';
import { cancelNotifications, scheduleAlarm } from './notifications';
import type { Alarm, AppState, Night, Profile, Settings } from './types';
import { stagesFor } from './sleep';

const KEY = 'libresleep.v3';
export const HISTORY_DAYS = 182; // ~6 months, treated as cache

const demoAlarms = (): Alarm[] => [
  { id: 'a1', time: '07:30', label: 'Trabajo', days: [1, 2, 3, 4, 5], snooze: 9, enabled: true, notifIds: [] },
  { id: 'a2', time: '09:00', label: 'Fin de semana', days: [0, 6], snooze: 10, enabled: true, notifIds: [] },
  { id: 'a3', time: '06:45', label: 'Entreno', days: [2, 4], snooze: 5, enabled: false, notifIds: [] },
];

const seedNights = (): Night[] => {
  const base: [number, number, number, number][] = [
    [438, 88, 3, 24], [402, 74, 5, 33], [461, 91, 2, 21], [389, 66, 7, 41],
    [447, 83, 4, 28], [421, 79, 4, 30], [472, 93, 2, 19], [396, 71, 6, 37],
    [433, 85, 3, 26], [410, 77, 5, 32], [455, 89, 3, 23], [383, 64, 8, 44],
  ];
  return base.map(([durMin, quality, wakes, noise], i) => ({
    id: 'n' + i,
    date: todayISO(-(i + 1)),
    durMin,
    quality,
    wakes,
    noise,
    stages: stagesFor(quality, i),
    note: i === 0 ? 'Cena ligera y sin pantallas después de las 22:30.' : '',
    tags: i === 0 ? ['Ejercicio'] : [],
    simulated: true,
  }));
};

const defaults = (): AppState => ({
  version: 3,
  profile: { name: '', onboarded: false, tourSeen: false },
  alarms: [],
  nights: [],
  sounds: { vol: 55 },
  settings: { reduceMotion: false, keepAwake: false, summary: true },
  session: null,
});

const purgeNights = (nights: Night[]) => {
  const cutoff = todayISO(-HISTORY_DAYS);
  return nights.filter((n) => n.date >= cutoff);
};

const normalizeNight = (n: Partial<Night>, i: number): Night => {
  const quality = clamp(Math.round(Number(n.quality) || 75), 1, 100);
  const stages =
    n.stages && ['deep', 'light', 'rem', 'awake'].every((k) => Number.isFinite(Number((n.stages as never)[k])))
      ? {
          deep: clamp(Number(n.stages.deep), 0, 100),
          light: clamp(Number(n.stages.light), 0, 100),
          rem: clamp(Number(n.stages.rem), 0, 100),
          awake: clamp(Number(n.stages.awake), 0, 100),
        }
      : stagesFor(quality, i);
  return {
    id: String(n.id || 'n' + i),
    date: String(n.date),
    durMin: clamp(Math.round(Number(n.durMin)), 1, 1440),
    quality,
    wakes: n.wakes == null ? null : clamp(Math.round(Number(n.wakes)), 0, 30),
    noise: n.noise == null ? null : clamp(Math.round(Number(n.noise)), 0, 120),
    stages,
    note: typeof n.note === 'string' ? n.note : '',
    tags: Array.isArray(n.tags) ? n.tags.filter((t) => typeof t === 'string').slice(0, 6) : [],
    simulated: Boolean(n.simulated),
  };
};

const normalizeState = (raw: Partial<AppState> | null): AppState => {
  const base = defaults();
  if (!raw || typeof raw !== 'object') return base;
  const session =
    raw.session && Number.isFinite(Number(raw.session.start)) && Date.now() - Number(raw.session.start) < 14 * 3600_000
      ? { start: Number(raw.session.start) }
      : null;
  return {
    version: 3,
    profile: {
      name: String(raw.profile?.name || '').slice(0, 28),
      onboarded: Boolean(raw.profile?.onboarded),
      tourSeen: Boolean(raw.profile?.tourSeen),
    },
    alarms: (Array.isArray(raw.alarms) ? raw.alarms : [])
      .filter((a) => a && /^\d{2}:\d{2}$/.test(String(a.time || '')))
      .map((a) => ({
        id: String(a.id || 'a' + Math.random()),
        time: String(a.time),
        label: String(a.label || 'Alarma').slice(0, 28),
        days: Array.isArray(a.days) ? a.days.map(Number).filter((d) => d >= 0 && d <= 6) : [],
        snooze: Number(a.snooze) || 0,
        enabled: Boolean(a.enabled),
        notifIds: Array.isArray(a.notifIds) ? a.notifIds.filter((x) => typeof x === 'string') : [],
      })),
    nights: purgeNights(
      (Array.isArray(raw.nights) ? raw.nights : [])
        .filter((n) => n && typeof n.date === 'string' && Number.isFinite(Number(n.durMin)))
        .map(normalizeNight),
    ),
    sounds: { vol: clamp(Number(raw.sounds?.vol ?? base.sounds.vol), 0, 100) },
    settings: { ...base.settings, ...(raw.settings && typeof raw.settings === 'object' ? raw.settings : {}) },
    session,
  };
};

type SaveAlarmInput = Omit<Alarm, 'notifIds' | 'id'> & { id?: string; notifIds?: string[] };
type SaveResult = { warning?: string };

type Store = {
  state: AppState;
  loaded: boolean;
  nameOpen: boolean;
  nameEdit: boolean;
  openName: (edit?: boolean) => void;
  closeName: () => void;
  setProfile: (patch: Partial<Profile>) => void;
  setSetting: (key: keyof Settings, value: boolean) => void;
  setVolume: (value: number) => void;
  saveAlarm: (input: SaveAlarmInput) => Promise<SaveResult>;
  deleteAlarm: (id: string) => Promise<void>;
  toggleAlarm: (id: string) => Promise<SaveResult>;
  startSession: () => void;
  stopSession: (note: string, tags: string[]) => Night | null;
  addNight: (night: Night) => void;
  updateNight: (id: string, patch: Partial<Night>) => void;
  removeNight: (id: string) => Night | undefined;
  restoreNight: (night: Night) => void;
  loadDemo: () => Promise<void>;
  clearHistory: () => void;
  exportAll: () => string;
};

const StoreContext = createContext<Store | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(defaults);
  const [loaded, setLoaded] = useState(false);
  const [nameOpen, setNameOpen] = useState(false);
  const [nameEdit, setNameEdit] = useState(false);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        const next = normalizeState(raw ? JSON.parse(raw) : null);
        if (!cancelled) {
          setState(next);
          setLoaded(true);
          void AsyncStorage.setItem(KEY, JSON.stringify(next));
        }
      } catch {
        if (!cancelled) setLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const t = setTimeout(() => {
      void AsyncStorage.setItem(KEY, JSON.stringify(state));
    }, 250);
    return () => clearTimeout(t);
  }, [state, loaded]);

  const setProfile = useCallback((patch: Partial<Profile>) => {
    setState((s) => ({ ...s, profile: { ...s.profile, ...patch } }));
  }, []);

  const openName = useCallback((edit = false) => {
    setNameEdit(edit);
    setNameOpen(true);
  }, []);
  const closeName = useCallback(() => setNameOpen(false), []);

  const setSetting = useCallback((key: keyof Settings, value: boolean) => {
    setState((s) => ({ ...s, settings: { ...s.settings, [key]: value } }));
  }, []);

  const setVolume = useCallback((value: number) => {
    setState((s) => ({ ...s, sounds: { vol: clamp(Math.round(value), 0, 100) } }));
  }, []);

  const saveAlarm = useCallback(async (input: SaveAlarmInput): Promise<SaveResult> => {
    const id = input.id || 'a' + Date.now();
    const previous = stateRef.current.alarms.find((a) => a.id === id);
    const alarm: Alarm = { ...input, id, notifIds: [] };
    let warning: string | undefined;
    if (previous?.notifIds.length) await cancelNotifications(previous.notifIds);
    if (alarm.enabled && alarm.days.length) {
      const result = await scheduleAlarm(alarm);
      alarm.notifIds = result.ids;
      warning = result.warning;
    }
    setState((s) => {
      const idx = s.alarms.findIndex((a) => a.id === id);
      const alarms = idx >= 0 ? s.alarms.map((a) => (a.id === id ? alarm : a)) : [...s.alarms, alarm];
      return { ...s, alarms };
    });
    return { warning };
  }, []);

  const deleteAlarm = useCallback(async (id: string) => {
    const alarm = stateRef.current.alarms.find((a) => a.id === id);
    if (alarm?.notifIds.length) await cancelNotifications(alarm.notifIds);
    setState((s) => ({ ...s, alarms: s.alarms.filter((a) => a.id !== id) }));
  }, []);

  const toggleAlarm = useCallback(async (id: string): Promise<SaveResult> => {
    const alarm = stateRef.current.alarms.find((a) => a.id === id);
    if (!alarm) return {};
    let warning: string | undefined;
    let notifIds: string[] = [];
    if (alarm.notifIds.length) await cancelNotifications(alarm.notifIds);
    if (!alarm.enabled && alarm.days.length) {
      const result = await scheduleAlarm({ ...alarm, enabled: true });
      notifIds = result.ids;
      warning = result.warning;
    }
    setState((s) => ({
      ...s,
      alarms: s.alarms.map((a) => (a.id === id ? { ...a, enabled: !a.enabled, notifIds } : a)),
    }));
    return { warning };
  }, []);

  const startSession = useCallback(() => {
    setState((s) => ({ ...s, session: { start: Date.now() } }));
  }, []);

  const stopSession = useCallback((note: string, tags: string[]): Night | null => {
    const current = stateRef.current;
    if (!current.session) return null;
    const realMin = Math.max(1, Math.round((Date.now() - current.session.start) / 60000));
    const durMin = Math.min(realMin, 12 * 60);
    const quality = clamp(Math.round(46 + (durMin / 480) * 48), 55, 95);
    const night: Night = {
      id: 'n' + Date.now(),
      date: todayISO(0),
      durMin,
      quality,
      wakes: null,
      noise: null,
      stages: stagesFor(quality, current.nights.length + 3),
      note: note.trim().slice(0, 400),
      tags: tags.slice(0, 6),
      simulated: false,
    };
    setState((s) => ({
      ...s,
      session: null,
      nights: purgeNights([...s.nights.filter((n) => n.date !== night.date), night]),
    }));
    return night;
  }, []);

  const addNight = useCallback((night: Night) => {
    setState((s) => ({
      ...s,
      nights: purgeNights([...s.nights.filter((n) => n.date !== night.date), night]),
    }));
  }, []);

  const updateNight = useCallback((id: string, patch: Partial<Night>) => {
    setState((s) => ({ ...s, nights: s.nights.map((n) => (n.id === id ? { ...n, ...patch } : n)) }));
  }, []);

  const removeNight = useCallback((id: string) => {
    const night = stateRef.current.nights.find((n) => n.id === id);
    setState((s) => ({ ...s, nights: s.nights.filter((n) => n.id !== id) }));
    return night;
  }, []);

  const restoreNight = useCallback((night: Night) => {
    setState((s) => ({
      ...s,
      nights: purgeNights([...s.nights.filter((n) => n.date !== night.date), night]),
    }));
  }, []);

  const loadDemo = useCallback(async () => {
    const previous = stateRef.current.alarms;
    await cancelNotifications(previous.flatMap((a) => a.notifIds));
    const alarms: Alarm[] = [];
    for (const alarm of demoAlarms()) {
      if (alarm.enabled) {
        const result = await scheduleAlarm(alarm);
        alarms.push({ ...alarm, notifIds: result.ids });
      } else {
        alarms.push(alarm);
      }
    }
    setState((s) => ({ ...s, alarms, nights: seedNights() }));
  }, []);

  const clearHistory = useCallback(() => {
    setState((s) => ({ ...s, nights: [] }));
  }, []);

  const exportAll = useCallback(() => JSON.stringify(stateRef.current, null, 2), []);

  const value = useMemo<Store>(
    () => ({
      state,
      loaded,
      nameOpen,
      nameEdit,
      openName,
      closeName,
      setProfile,
      setSetting,
      setVolume,
      saveAlarm,
      deleteAlarm,
      toggleAlarm,
      startSession,
      stopSession,
      addNight,
      updateNight,
      removeNight,
      restoreNight,
      loadDemo,
      clearHistory,
      exportAll,
    }),
    [
      state,
      loaded,
      nameOpen,
      nameEdit,
      openName,
      closeName,
      setProfile,
      setSetting,
      setVolume,
      saveAlarm,
      deleteAlarm,
      toggleAlarm,
      startSession,
      stopSession,
      addNight,
      updateNight,
      removeNight,
      restoreNight,
      loadDemo,
      clearHistory,
      exportAll,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside AppProvider');
  return store;
}
