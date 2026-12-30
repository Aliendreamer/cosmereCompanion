// The rules file. The content job publishes the one of the label, and every phone downloads it. The one that tools/rules
// makes from the owner's own books is private: it is never published.

export const RULES_FORMAT = 'sanderson-hub-rules';
// Raise it when an app that knows only the old shape would show the new one wrongly.
export const RULES_VERSION = 1;

export type RulesWorld = 'stormlight' | 'mistborn';

// A book about more than one world has none.
export type RulesBook = { id: string; title: string; world?: RulesWorld };

// A piece of a value. One with `to` leads to the entry with that id.
export type ValuePart = { text: string; to?: string };
export type RuleValue = { label: string; parts: ValuePart[] };

// A short number of a sheet, such as a skill, with its ranks as the note.
export type SheetTile = { label: string; text: string; note?: string; to?: string };
// Something on a sheet with a name, a text or both, such as a talent and what it costs to use.
export type SheetNote = { name?: string; to?: string; activation?: string; text?: string };
export type SheetSection = {
  title?: string;
  tiles?: SheetTile[];
  values?: RuleValue[];
  notes?: SheetNote[];
};

export type RuleEntry = {
  id: string;
  kind: string;
  name: string;
  // A line that tells it from the others in a list.
  about?: string;
  // The id of its book.
  book: string;
  // The headings it stands under, from the outside in.
  place: string[];
  // The page as the book prints it.
  page: number;
  era?: string;
  // The talent tree it belongs to.
  tree?: string;
  text: string;
  // What its text does not say already.
  values?: RuleValue[];
  // The sheet of a ready character, in the order it is shown.
  sheet?: SheetSection[];
  // What sets its mood, and what the book prints beside it.
  flavour?: string;
  asides?: string[];
};

export type RulesFile = {
  format: typeof RULES_FORMAT;
  version: number;
  // Only a file that says false here is published, and gets past the commit hook.
  private?: boolean;
  madeOn: string;
  books: RulesBook[];
  entries: RuleEntry[];
};

// The document rules/index. The text of the file is in the documents rules/<id>-0, rules/<id>-1 and so on.
export type PublishedRules = {
  // Another text has another id.
  id: string;
  version: number;
  madeOn: string;
  count: number;
  parts: number;
};
