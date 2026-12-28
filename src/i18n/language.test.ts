import { chooseLanguage } from '@/i18n/language';

describe('chooseLanguage', () => {
  test('uses the phone language when it is supported', () => {
    expect(chooseLanguage(null, ['bg', 'en'])).toBe('bg');
  });

  test('uses English when the phone language is not supported', () => {
    expect(chooseLanguage(null, ['fr'])).toBe('en');
    expect(chooseLanguage(null, [])).toBe('en');
  });

  test('uses the next phone language when the first is not supported', () => {
    expect(chooseLanguage(null, ['fr', 'bg'])).toBe('bg');
  });

  test('prefers the language picked in the app', () => {
    expect(chooseLanguage('en', ['bg'])).toBe('en');
  });

  test('ignores a saved language it does not know', () => {
    expect(chooseLanguage('xx', ['bg'])).toBe('bg');
  });
});
