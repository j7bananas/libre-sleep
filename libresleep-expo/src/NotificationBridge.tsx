import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { useToast } from './ui';
import { snoozeNotification } from './notifications';

/** Listens for the notification «Posponer» action and reschedules the alarm. */
export function NotificationBridge() {
  const toast = useToast();

  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      if (response.actionIdentifier !== 'snooze') return;
      const data = response.notification.request.content.data as Record<string, unknown>;
      const minutes = Number(data.snooze) || 9;
      void snoozeNotification(data, minutes)
        .then(() => toast.show(`Alarma pospuesta ${minutes} min`))
        .catch(() => toast.show('No se pudo posponer la alarma'));
    });
    return () => sub.remove();
  }, [toast]);

  return null;
}
