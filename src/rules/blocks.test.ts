import { blocksOf } from '@/rules/blocks';
import { sampleRules } from '@/rules/testing';

const textOf = (id: string) => sampleRules.entries.find((entry) => entry.id === id)!.text;

describe('blocksOf', () => {
  test('gives each line its own paragraph, and marks the symbols', () => {
    expect(blocksOf(textOf('storm.sleepy'))).toEqual([
      {
        type: 'paragraph',
        parts: [
          { text: 'You yawn. Spend ' },
          { text: '1 action', symbol: true },
          { text: ' to stretch.' },
        ],
      },
      { type: 'paragraph', parts: [{ text: 'It ends after a nap.' }] },
    ]);
  });

  test('leaves other brackets as they are', () => {
    expect(blocksOf('Roll [1d4 vital] now.')).toEqual([
      { type: 'paragraph', parts: [{ text: 'Roll [1d4 vital] now.' }] },
    ]);
  });

  test('makes rows into a table between the paragraphs', () => {
    expect(blocksOf(textOf('storm.naps'))).toEqual([
      { type: 'paragraph', parts: [{ text: 'How long a nap takes.' }] },
      {
        type: 'table',
        rows: [
          ['Nap', 'Hours'],
          ['Short', '1'],
          ['Long', '3'],
        ],
      },
      { type: 'paragraph', parts: [{ text: 'Round up.' }] },
    ]);
  });

  test('gives nothing for an entry without text', () => {
    expect(blocksOf('')).toEqual([]);
  });
});
