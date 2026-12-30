import { sampleContent } from '@/content/testing';
import { isWiki, wikiPage, wordsFor } from '@/wiki/pages';

const book = sampleContent.books[0]!;

describe('wikiPage', () => {
  test('goes through the search of the wiki, whatever the words', () => {
    expect(wikiPage('Roshar')).toBe('https://coppermind.net/wiki/Special:Search?search=Roshar');
    expect(wikiPage('what & why/100%?')).toBe(
      'https://coppermind.net/wiki/Special:Search?search=what%20%26%20why%2F100%25%3F',
    );
  });
});

describe('isWiki', () => {
  test.each([
    'https://coppermind.net',
    'https://coppermind.net/wiki/Roshar#History',
    'https://www.coppermind.net/wiki/Roshar',
    'https://coppermind.net:443/wiki/Shard',
  ])('knows %s', (url) => expect(isWiki(url)).toBe(true));

  test.each([
    'https://example.com/coppermind.net',
    'https://coppermind.net.example.com/wiki/Roshar',
    'https://coppermind.net@example.com/',
    'https://coppermind.net:443@example.com/',
    'https://coppermind.net:@example.com/',
    'https://notcoppermind.net/',
    'javascript:alert(1)',
  ])('refuses %s', (url) => expect(isWiki(url)).toBe(false));
});

describe('wordsFor', () => {
  test('is the title of a Cosmere book, as the wiki writes it', () => {
    expect(wordsFor(book)).toBe('The Final Empire');
    expect(wordsFor({ ...book, id: 'x', title: 'The Emperor’s Soul' })).toBe("The Emperor's Soul");
  });

  test('is the name the wiki has for it when that is another one', () => {
    expect(wordsFor({ ...book, id: 'elantris', title: 'Elantris' })).toBe('Elantris (book)');
  });

  test('is nothing for a book outside the Cosmere', () => {
    expect(wordsFor({ ...book, universe: 'cytoverse' })).toBeUndefined();
  });
});
