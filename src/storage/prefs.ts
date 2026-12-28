import AsyncStorage from '@react-native-async-storage/async-storage';

import { type AlertChoices, NO_ALERTS } from '@/alerts/following';
import type { BookOrder } from '@/content/catalog';
import type { Language } from '@/i18n/language';

// The user's choices, kept on the phone.
const KEYS = { language: 'language', bookOrder: 'bookOrder', alerts: 'alerts' };

export async function getSavedLanguage(): Promise<string | null> {
  return AsyncStorage.getItem(KEYS.language);
}

export async function saveLanguage(language: Language): Promise<void> {
  await AsyncStorage.setItem(KEYS.language, language);
}

export async function getBookOrder(): Promise<BookOrder> {
  return (await AsyncStorage.getItem(KEYS.bookOrder)) === 'published' ? 'published' : 'reading';
}

export async function saveBookOrder(order: BookOrder): Promise<void> {
  await AsyncStorage.setItem(KEYS.bookOrder, order);
}

export async function getAlertChoices(): Promise<AlertChoices> {
  const saved = await AsyncStorage.getItem(KEYS.alerts);
  return saved ? (JSON.parse(saved) as AlertChoices) : NO_ALERTS;
}

export async function saveAlertChoices(choices: AlertChoices): Promise<void> {
  await AsyncStorage.setItem(KEYS.alerts, JSON.stringify(choices));
}
