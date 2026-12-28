import type { Language } from '../i18n/language.ts';

// The topics phones follow and the content job sends to. The content tools read this file too, so it uses relative
// imports. A build with a prefix gets only the test alerts sent with the same prefix.
const PREFIX = process.env.EXPO_PUBLIC_TOPIC_PREFIX ?? '';

export function allBooksTopic(language: Language): string {
  return `${PREFIX}releases-${language}`;
}

export function bookTopic(bookId: string, language: Language): string {
  return `${PREFIX}book-${bookId}-${language}`;
}
