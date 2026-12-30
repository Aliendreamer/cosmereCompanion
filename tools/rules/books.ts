import type { RulesBook } from '../../src/rules/types.ts';

export type RulesBookSource = RulesBook & {
  // The first and last PDF page of an adventure inside the book.
  hiddenPages?: readonly [number, number];
  // The id of the full book this one is a short version of.
  shortOf?: string;
};

// The books of the rules file, by the names of their records in DndMcpAICsharpFun. An adventure does not belong here.
export const RULES_BOOKS: RulesBookSource[] = [
  { id: 'stormlight-handbook', title: 'Stormlight Handbook', world: 'stormlight' },
  { id: 'stormlight-world-guide', title: 'Stormlight World Guide', world: 'stormlight' },
  {
    id: 'stormlight-starter-rules',
    title: 'Stormlight Starter Rules',
    world: 'stormlight',
    shortOf: 'stormlight-handbook',
  },
  { id: 'welcome-to-roshar', title: 'Welcome to Roshar', world: 'stormlight' },
  { id: 'mistborn-handbook', title: 'Mistborn Handbook', world: 'mistborn' },
  { id: 'mistborn-world-guide', title: 'Mistborn World Guide', world: 'mistborn' },
  { id: 'welcome-to-scadrial', title: 'Welcome to Scadrial', world: 'mistborn' },
  { id: 'chasmfiend-magazine-1', title: 'Chasmfiend Magazine 1', world: 'stormlight' },
  {
    id: 'chasmfiend-magazine-2',
    title: 'Chasmfiend Magazine 2',
    world: 'stormlight',
    hiddenPages: [18, 21],
  },
  // The ready characters that come with two adventures, without the adventures.
  { id: 'bridge-nine-heroes', title: 'Bridge Nine Characters', world: 'stormlight' },
  { id: 'speak-the-words-heroes', title: 'Speak the Words Characters', world: 'stormlight' },
];
