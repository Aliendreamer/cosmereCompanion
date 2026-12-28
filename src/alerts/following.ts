import { messaging } from '@/alerts/messaging';
import { allBooksTopic, bookTopic } from '@/alerts/topics';
import type { Language } from '@/i18n/language';

// The alerts the user turned on, and the language this phone gets them in.
export type AlertChoices = { all: boolean; books: string[]; language: Language };
export type Choice = 'all' | { bookId: string };

export const NO_ALERTS: AlertChoices = { all: false, books: [], language: 'en' };

// Without a connection, Firebase never answers.
const PATIENCE = 10_000;

export function isChosen(choices: AlertChoices, choice: Choice): boolean {
  return choice === 'all' ? choices.all : choices.books.includes(choice.bookId);
}

// Turns an alert on or off and returns the new choices. Throws when Firebase could not do it.
export async function setChoice(
  choices: AlertChoices,
  choice: Choice,
  on: boolean,
  language: Language,
): Promise<AlertChoices> {
  const current = await moveTopics(choices, language);
  if (choice === 'all') {
    await apply(allBooksTopic(language), on);
    return { ...current, all: on };
  }
  const { bookId } = choice;
  await apply(bookTopic(bookId, language), on);
  const others = current.books.filter((id) => id !== bookId);
  return { ...current, books: on ? [...others, bookId] : others };
}

// Moves the alerts that are on to another language. Doing it again after a failure is harmless.
export async function moveTopics(choices: AlertChoices, language: Language): Promise<AlertChoices> {
  if (choices.language === language) return choices;
  const topics = (from: Language) => [
    ...(choices.all ? [allBooksTopic(from)] : []),
    ...choices.books.map((bookId) => bookTopic(bookId, from)),
  ];
  await Promise.all(topics(language).map((topic) => apply(topic, true)));
  await Promise.all(topics(choices.language).map((topic) => apply(topic, false)));
  return { ...choices, language };
}

async function apply(topic: string, on: boolean): Promise<void> {
  const { follow, unfollow } = messaging;
  const [act, undo] = on ? [follow, unfollow] : [unfollow, follow];
  try {
    await inTime(act(topic));
  } catch (error) {
    // Firebase keeps the request and does it once there is a connection, so take it back.
    undo(topic).catch(() => {});
    throw error;
  }
}

async function inTime(work: Promise<void>): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('Firebase did not answer')), PATIENCE);
  });
  try {
    await Promise.race([work, late]);
  } finally {
    clearTimeout(timer);
  }
}
