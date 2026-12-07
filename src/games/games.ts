// The games, as the game picker lists them and the Progress page records them.

import type { GradeId } from '../curriculum';
import type { Subject } from '../profiles/model';

export type GameId = 'bubbles' | 'shop' | 'clock' | 'letters' | 'beats' | 'wordbeats' | 'scibubbles';

export interface GameInfo {
  id: GameId;
  emoji: string;
  name: string;
  /** One line on the picker card, for this grade */
  blurb: (grade: GradeId) => string;
  subject: Subject;
  /** Progress page topic and label */
  topic: string;
  label: string;
}

const young = (g: GradeId) => g === 'prek' || g === 'k';
const older = (g: GradeId) => g === 'g3' || g === 'g4' || g === 'g5';

export const MATH_GAMES: GameInfo[] = [
  {
    id: 'bubbles',
    emoji: '🫧',
    name: 'Bubble Pop',
    blurb: () => 'Pop the bubbles that fit the rule.',
    subject: 'math',
    topic: 'game:bubbles',
    label: 'Game · Bubble Pop',
  },
  {
    id: 'shop',
    emoji: '🐝',
    name: 'Bee Shop',
    blurb: (g) => (young(g) ? 'Count fruit into the basket for bug customers.' : older(g) ? 'Pay with bills and coins, and give the change.' : 'Help bug customers pay with coins.'),
    subject: 'math',
    topic: 'game:shop',
    label: 'Game · Bee Shop',
  },
  {
    id: 'clock',
    emoji: '⏰',
    name: 'Clock Catch',
    blurb: (g) => (g === 'prek' ? 'Catch the morning and night pictures.' : g === 'k' ? 'Catch the morning, afternoon and night pictures.' : 'Catch the falling card with the right time.'),
    subject: 'math',
    topic: 'game:clock',
    label: 'Game · Clock Catch',
  },
  {
    id: 'beats',
    emoji: '🎵',
    name: 'Bee Beats',
    blurb: (g) =>
      g === 'prek' ? 'Tap the numbers in order to play a song.' : g === 'g3' ? 'Count by 3s, 4s, 6s… and play a song.' : g === 'g4' ? 'Count by 6s to 12s and play a song.' : g === 'g5' ? 'Count by 12s, 15s, 25s and 1,000s to play a song.' : 'Count and skip count to play a song.',
    subject: 'math',
    topic: 'game:beats',
    label: 'Game · Bee Beats',
  },
];

export const ENGLISH_GAMES: GameInfo[] = [
  {
    id: 'letters',
    emoji: '🫧',
    name: 'Letter Bubbles',
    blurb: (g) =>
      g === 'prek'
        ? 'Pop the letter, or the pictures that start with its sound.'
        : g === 'k'
          ? 'Pop letters, first sounds, rhymes and sight words.'
          : g === 'g1'
            ? 'Pop sight words, rhymes and short vowel words.'
            : 'Pop sight words, vowel sounds and word parts.',
    subject: 'english',
    topic: 'game:letters',
    label: 'Game · Letter Bubbles',
  },
  {
    id: 'wordbeats',
    emoji: '🎵',
    name: 'Bee Beats',
    blurb: (g) =>
      g === 'prek' ? 'Tap the ABCs in order to play the ABC song.' : g === 'k' ? 'Tap the ABCs and spell words to play a song.' : 'Spell words and build sentences to play a song.',
    subject: 'english',
    topic: 'game:wordbeats',
    label: 'Game · Bee Beats',
  },
];

export const SCIENCE_GAMES: GameInfo[] = [
  {
    id: 'scibubbles',
    emoji: '🫧',
    name: 'Science Bubbles',
    blurb: (g) =>
      g === 'prek'
        ? 'Pop the living things, or the things that float.'
        : g === 'k'
          ? 'Pop plants, animals, and what things are made of.'
          : g === 'g1'
            ? 'Pop what a magnet pulls, what makes light, loud or soft.'
            : g === 'g2'
              ? 'Pop solids, liquids, and animals that hatch from eggs.'
              : g === 'g3'
                ? 'Pop what gives off heat, solids and liquids.'
                : g === 'g4'
                  ? 'Pop see-through things, producers and consumers.'
                  : 'Pop conductors, vertebrates and chemical changes.',
    subject: 'science',
    topic: 'game:scibubbles',
    label: 'Game · Science Bubbles',
  },
];

export const gamesFor = (subject: Subject) => (subject === 'math' ? MATH_GAMES : subject === 'science' ? SCIENCE_GAMES : ENGLISH_GAMES);

export const gameInfo = (id: GameId) => [...MATH_GAMES, ...ENGLISH_GAMES, ...SCIENCE_GAMES].find((g) => g.id === id)!;
