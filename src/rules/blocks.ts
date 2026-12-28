export type TextPart = { text: string; symbol?: true };
export type TextBlock =
  { type: 'paragraph'; parts: TextPart[] } | { type: 'table'; rows: string[][] };

const SYMBOL =
  /\[(\d actions?|free action|reaction|opportunity|complication|special|always active)\]/;

// Each line of a text is a paragraph, and lines with | between the cells are the rows of a table.
export function blocksOf(text: string): TextBlock[] {
  const blocks: TextBlock[] = [];
  for (const line of text.split('\n')) {
    if (line.trim() === '') continue;
    const last = blocks.at(-1);
    if (!line.includes(' | ')) blocks.push({ type: 'paragraph', parts: symbolsIn(line) });
    else if (last?.type === 'table') last.rows.push(line.split(' | '));
    else blocks.push({ type: 'table', rows: [line.split(' | ')] });
  }
  return blocks;
}

// Splitting by a pattern with a group gives the text between and the found words in turn.
export function symbolsIn(line: string): TextPart[] {
  return line
    .split(SYMBOL)
    .map((text, index): TextPart => (index % 2 === 1 ? { text, symbol: true } : { text }))
    .filter(({ text }) => text !== '');
}
