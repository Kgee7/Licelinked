'use client';

import { atom } from 'jotai';

export interface NotificationSettings {
  enabled: boolean;
  firstReminder: number;
  secondReminder: number;
  finalReminder: number;
}

export const notificationSettingsAtom = atom<NotificationSettings>({
  enabled: true,
  firstReminder: 90,
  secondReminder: 30,
  finalReminder: 3,
});
