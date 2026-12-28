// "purchasePrice" reads "Purchase price", and "stat-block" reads "Stat block".
export function labelOf(key: string): string {
  const words = key.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`).replace(/-/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

// A letter other than a to z, or an accent of its own.
const ACCENTED = /[^\P{L}a-z]|\p{M}/u;

// For comparing: without upper case, accents and curly quotes.
export function plain(text: string): string {
  const lower = text.toLowerCase().replace(/[‘’]/g, "'");
  // Taking accents off is slow on a phone, and few texts have any.
  return ACCENTED.test(lower) ? lower.normalize('NFD').replace(/\p{M}/gu, '') : lower;
}
