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


export interface MessageTemplate {
  id: string;
  name: string;
  content: string;
}

const initialTemplates: MessageTemplate[] = [
    {
        id: '1',
        name: 'License Expiration Reminder',
        content: 'Dear {{companyName}},\nThis is a friendly reminder that your {{licenseType}} license is expiring on {{expirationDate}}. Please take the necessary steps to renew it.\nThank you.'
    },
    {
        id: '2',
        name: 'Welcome Message',
        content: 'Welcome, {{companyName}}! We are happy to have you on board. Let us know if you need any assistance.'
    }
];

export const messageTemplatesAtom = atom<MessageTemplate[]>(initialTemplates);
