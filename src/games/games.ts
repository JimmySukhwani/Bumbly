// The math games, as the game picker lists them and the Progress page records them.

import type { GradeId } from '../curriculum';

export type GameId = 'bubbles' | 'shop' | 'clock';

export interface GameInfo {
  id: GameId;
  emoji: string;
  name: string;
  /** One line on the picker card, for this grade */
  blurb: (grade: GradeId) => string;
  /** Progress page topic and label */
  topic: string;
  label: string;
}

const young = (g: GradeId) => g === 'prek' || g === 'k';

export const MATH_GAMES: GameInfo[] = [
  {
    id: 'bubbles',
    emoji: '🫧',
    name: 'Bubble Pop',
    blurb: () => 'Pop the bubbles that fit the rule.',
    topic: 'game:bubbles',
    label: 'Game · Bubble Pop',
  },
  {
    id: 'shop',
    emoji: '🐝',
    name: 'Bee Shop',
    blurb: (g) => (young(g) ? 'Count fruit into the basket for bug customers.' : g === 'g3' ? 'Pay with bills and coins, and give the change.' : 'Help bug customers pay with coins.'),
    topic: 'game:shop',
    label: 'Game · Bee Shop',
  },
  {
    id: 'clock',
    emoji: '⏰',
    name: 'Clock Catch',
    blurb: (g) => (g === 'prek' ? 'Catch the morning and night pictures.' : g === 'k' ? 'Catch the morning, afternoon and night pictures.' : 'Catch the falling card with the right time.'),
    topic: 'game:clock',
    label: 'Game · Clock Catch',
  },
];

export const gameInfo = (id: GameId) => MATH_GAMES.find((g) => g.id === id)!;
