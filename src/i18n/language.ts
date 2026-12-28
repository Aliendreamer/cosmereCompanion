// The languages of the app. English is the source of every text.
export const LANGUAGES = ['en', 'bg'] as const;
export type Language = (typeof LANGUAGES)[number];

function isLanguage(value: unknown): value is Language {
  return LANGUAGES.includes(value as Language);
}

// The language picked in the app, else the first supported phone language, else English.
export function chooseLanguage(saved: string | null, phone: readonly string[]): Language {
  return [saved, ...phone].find(isLanguage) ?? 'en';
}
