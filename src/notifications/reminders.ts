/**
 * Local medicine reminders (bonus: local notifications).
 *
 * Schedules a daily local notification per timing band (morning / afternoon /
 * night) for a prescription. No server, no push — everything is on-device, so
 * it works offline. Best-effort: on web or when permission is denied it returns
 * 0 rather than throwing.
 */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { DoseTiming, Prescription } from '@/config/types';

const TIMING_HOURS: Record<DoseTiming, { hour: number; minute: number }> = {
  morning: { hour: 8, minute: 0 },
  afternoon: { hour: 14, minute: 0 },
  night: { hour: 21, minute: 0 },
};

let handlerConfigured = false;

function configureHandler(): void {
  if (handlerConfigured) {
    return;
  }
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
  handlerConfigured = true;
}

export async function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }
  configureHandler();
  const settings = await Notifications.getPermissionsAsync();
  if (settings.granted) {
    return true;
  }
  const request = await Notifications.requestPermissionsAsync();
  return request.granted;
}

/**
 * Schedule daily reminders for every distinct timing a prescription uses.
 * Returns the number of reminders scheduled (0 if unavailable).
 */
export async function schedulePrescriptionReminders(
  prescription: Prescription,
): Promise<number> {
  const granted = await ensureNotificationPermission();
  if (!granted) {
    return 0;
  }

  const timings = new Set<DoseTiming>();
  prescription.medicines.forEach((m) => m.timing.forEach((t) => timings.add(t)));

  let scheduled = 0;
  for (const timing of timings) {
    const when = TIMING_HOURS[timing];
    const meds = prescription.medicines
      .filter((m) => m.timing.includes(timing))
      .map((m) => m.name)
      .join(', ');

    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Time for your ${timing} medicines`,
        body: meds || 'Tap to see your schedule',
        data: { prescriptionId: prescription.id, timing },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: when.hour,
        minute: when.minute,
      },
    });
    scheduled += 1;
  }
  return scheduled;
}
