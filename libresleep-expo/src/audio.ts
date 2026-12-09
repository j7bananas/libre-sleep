import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { useSyncExternalStore } from 'react';
import type { IconName } from './icons';

export type SoundId = 'brown' | 'rain' | 'white' | 'ocean' | 'wind' | 'fan' | 'stream';

export type SoundDef = {
  id: SoundId;
  name: string;
  desc: string;
  icon: IconName;
  source: number;
};

export const SOUNDS: SoundDef[] = [
  { id: 'brown', name: 'Ruido marrón', desc: 'Grave y envolvente · ideal para dormir', icon: 'moon', source: require('../assets/sounds/brown.wav') },
  { id: 'rain', name: 'Lluvia', desc: 'Goteo suave sobre la ventana', icon: 'drop', source: require('../assets/sounds/rain.wav') },
  { id: 'white', name: 'Ruido blanco', desc: 'Espectro completo · enmascara ruidos', icon: 'wave', source: require('../assets/sounds/white.wav') },
  { id: 'ocean', name: 'Olas del mar', desc: 'Vaivén lento que sube y baja', icon: 'shell', source: require('../assets/sounds/ocean.wav') },
  { id: 'wind', name: 'Viento nocturno', desc: 'Ráfagas tenues entre los árboles', icon: 'wind', source: require('../assets/sounds/wind.wav') },
  { id: 'fan', name: 'Ventilador', desc: 'Zumbido constante y familiar', icon: 'fan', source: require('../assets/sounds/fan.wav') },
  { id: 'stream', name: 'Arroyo', desc: 'Agua corriendo sobre piedras', icon: 'stream', source: require('../assets/sounds/stream.wav') },
];

type Snapshot = { playing: SoundId[]; remaining: number; total: number; vol: number };

const listeners = new Set<() => void>();
let snapshot: Snapshot = { playing: [], remaining: 0, total: 0, vol: 55 };
const players = new Map<SoundId, AudioPlayer>();
let timer: ReturnType<typeof setInterval> | null = null;
let modeReady = false;

const emit = () => {
  snapshot = { ...snapshot, playing: [...players.keys()] };
  listeners.forEach((fn) => fn());
};

const applyVolume = () => {
  const base = (snapshot.vol / 100) * 0.85;
  players.forEach((player) => {
    try {
      player.volume = base;
    } catch {
      // player may have been released
    }
  });
};

const ensureMode = async () => {
  if (modeReady) return;
  modeReady = true;
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'mixWithOthers',
    });
  } catch {
    modeReady = false;
  }
};

const stopTimer = () => {
  if (timer) clearInterval(timer);
  timer = null;
  snapshot = { ...snapshot, remaining: 0, total: 0 };
};

export const audioEngine = {
  play(id: SoundId) {
    if (players.has(id)) return;
    const def = SOUNDS.find((s) => s.id === id);
    if (!def) return;
    void ensureMode();
    try {
      const player = createAudioPlayer(def.source);
      player.loop = true;
      player.volume = (snapshot.vol / 100) * 0.85;
      player.play();
      players.set(id, player);
      emit();
    } catch {
      // Audio is best-effort; a broken asset must never crash the app.
    }
  },
  stop(id: SoundId) {
    const player = players.get(id);
    if (!player) return;
    try {
      player.pause();
      player.remove();
    } catch {
      // ignore
    }
    players.delete(id);
    emit();
  },
  isPlaying(id: SoundId) {
    return players.has(id);
  },
  stopAll() {
    players.forEach((player) => {
      try {
        player.pause();
        player.remove();
      } catch {
        // ignore
      }
    });
    players.clear();
    stopTimer();
    emit();
  },
  setVolume(value: number) {
    snapshot = { ...snapshot, vol: Math.round(Math.max(0, Math.min(100, value))) };
    applyVolume();
    emit();
  },
  startTimer(minutes: number) {
    if (timer) clearInterval(timer);
    timer = null;
    if (!minutes) {
      snapshot = { ...snapshot, remaining: 0, total: 0 };
      emit();
      return;
    }
    snapshot = { ...snapshot, remaining: minutes * 60, total: minutes * 60 };
    emit();
    timer = setInterval(() => {
      const remaining = Math.max(0, snapshot.remaining - 1);
      snapshot = { ...snapshot, remaining };
      if (remaining <= 20 && remaining > 0 && players.size) {
        players.forEach((player) => {
          try {
            player.volume = (snapshot.vol / 100) * 0.85 * (remaining / 20);
          } catch {
            // ignore
          }
        });
      }
      if (remaining <= 0) {
        audioEngine.stopAll();
      }
      emit();
    }, 1000);
  },
};

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const getSnapshot = () => snapshot;

export const useAudio = () => useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
