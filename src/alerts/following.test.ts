import { moveTopics, NO_ALERTS, setChoice } from '@/alerts/following';
import { messaging } from '@/alerts/messaging';

const follow = jest.mocked(messaging.follow);
const unfollow = jest.mocked(messaging.unfollow);

beforeEach(() => {
  follow.mockReset().mockResolvedValue(undefined);
  unfollow.mockReset().mockResolvedValue(undefined);
});
afterEach(() => jest.useRealTimers());

describe('setChoice', () => {
  test('follows one book or all books in the language of the app', async () => {
    const one = await setChoice(NO_ALERTS, { bookId: 'songrise' }, true, 'en');
    const both = await setChoice(one, 'all', true, 'en');

    expect(both).toEqual({ all: true, books: ['songrise'], language: 'en' });
    expect(follow.mock.calls).toEqual([['book-songrise-en'], ['releases-en']]);
  });

  test('turning one off leaves the others', async () => {
    const choices = { all: true, books: ['songrise', 'elantris-2'], language: 'en' as const };

    expect(await setChoice(choices, { bookId: 'songrise' }, false, 'en')).toEqual({
      ...choices,
      books: ['elantris-2'],
    });
    expect(unfollow.mock.calls).toEqual([['book-songrise-en']]);
  });

  test('gives up without a connection, and takes the request back', async () => {
    jest.useFakeTimers();
    follow.mockReturnValue(new Promise(() => {}));

    const result = expect(setChoice(NO_ALERTS, 'all', true, 'en')).rejects.toThrow();
    await jest.advanceTimersByTimeAsync(10_000);

    await result;
    expect(unfollow).toHaveBeenCalledWith('releases-en');
  });
});

describe('moveTopics', () => {
  const choices = { all: true, books: ['songrise'], language: 'en' as const };

  test('moves every alert to the new language', async () => {
    expect(await moveTopics(choices, 'bg')).toEqual({ ...choices, language: 'bg' });

    expect(follow.mock.calls.flat().sort()).toEqual(['book-songrise-bg', 'releases-bg']);
    expect(unfollow.mock.calls.flat().sort()).toEqual(['book-songrise-en', 'releases-en']);
  });

  test('does nothing in the same language', async () => {
    expect(await moveTopics(choices, 'en')).toBe(choices);
    expect(follow).not.toHaveBeenCalled();
  });
});
