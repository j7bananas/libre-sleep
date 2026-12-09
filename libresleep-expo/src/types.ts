export type Stages = { deep: number; light: number; rem: number; awake: number };

export type Night = {
  id: string;
  date: string;
  durMin: number;
  quality: number;
  wakes: number | null;
  noise: number | null;
  stages: Stages;
  note: string;
  tags: string[];
  simulated: boolean;
};

export type Alarm = {
  id: string;
  time: string;
  label: string;
  days: number[];
  snooze: number;
  enabled: boolean;
  notifIds: string[];
};

export type Profile = { name: string; onboarded: boolean; tourSeen: boolean };

export type Settings = { reduceMotion: boolean; keepAwake: boolean; summary: boolean };

export type AppState = {
  version: 3;
  profile: Profile;
  alarms: Alarm[];
  nights: Night[];
  sounds: { vol: number };
  settings: Settings;
  session: { start: number } | null;
};
