/* eslint-disable import/namespace -- the Android enums are re-exported at runtime via `export *` from .d.ts modules; eslint cannot see them. */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { Alarm } from './types';
import { to12 } from './date';

export const ALARM_CHANNEL = 'alarm';
export const ALARM_CATEGORY = 'alarm';

export function initNotifications() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  const setup = async () => {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(ALARM_CHANNEL, {
        name: 'Alarmas',
        description: 'Alarmas programadas de Libre Sleep',
        importance: Notifications.AndroidImportance.MAX,
        sound: 'default',
        vibrationPattern: [0, 320, 180, 320],
        lightColor: '#e8d5ab',
        enableVibrate: true,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        bypassDnd: false,
        audioAttributes: {
          usage: Notifications.AndroidAudioUsage.ALARM,
          contentType: Notifications.AndroidAudioContentType.SONIFICATION,
        },
      });
    }
    try {
      await Notifications.setNotificationCategoryAsync(ALARM_CATEGORY, [
        {
          identifier: 'snooze',
          buttonTitle: 'Posponer',
          options: { opensAppToForeground: true },
        },
      ]);
    } catch {
      // Categories are best-effort; scheduling still works without them.
    }
  };

  void setup();
}

export async function ensureNotificationPermission() {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

export async function scheduleAlarm(alarm: Alarm): Promise<{ ids: string[]; warning?: string }> {
  if (!alarm.enabled || alarm.days.length === 0) return { ids: [] };
  const granted = await ensureNotificationPermission();
  if (!granted) {
    return {
      ids: [],
      warning: 'Sin permiso de notificaciones la alarma no sonará. Actívalo en Ajustes del sistema.',
    };
  }
  const ids: string[] = [];
  const [hour, minute] = alarm.time.split(':').map(Number);
  for (const day of alarm.days) {
    try {
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: alarm.label || 'Alarma',
          body: `Son las ${to12(alarm.time).full}. Buenos días.`,
          sound: 'default',
          categoryIdentifier: ALARM_CATEGORY,
          priority: Notifications.AndroidNotificationPriority.MAX,
          data: {
            kind: 'alarm',
            alarmId: alarm.id,
            label: alarm.label,
            snooze: alarm.snooze,
            time: alarm.time,
          },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: day + 1,
          hour,
          minute,
          channelId: ALARM_CHANNEL,
        },
      });
      ids.push(id);
    } catch {
      // Keep scheduling the remaining days.
    }
  }
  return { ids };
}

export async function cancelNotifications(ids: string[]) {
  await Promise.all(
    ids.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined)),
  );
}

export async function snoozeNotification(data: Record<string, unknown>, minutes: number) {
  const label = typeof data.label === 'string' ? data.label : 'Alarma';
  const time = typeof data.time === 'string' ? data.time : '';
  await Notifications.scheduleNotificationAsync({
    content: {
      title: label,
      body: time ? `Son las ${to12(time).full}. Posposición de ${minutes} min.` : `Posposición de ${minutes} min.`,
      sound: 'default',
      categoryIdentifier: ALARM_CATEGORY,
      priority: Notifications.AndroidNotificationPriority.MAX,
      data: { ...data, kind: 'alarm' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: Math.max(60, minutes * 60),
      channelId: ALARM_CHANNEL,
    },
  });
}
