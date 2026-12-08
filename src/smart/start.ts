// First Steps (PLAN.md section 7d): one small level for Pre-K to 1st grade.
// Three ideas only: ask first, my trusted grown-ups, and tell if it feels yucky.
// Short words and pictures; the voice reads everything for Pre-K and K.

import { makePath, pathInfo, type Unit as PathUnit } from '../coding/path';
import { ask, order, sorter, teach, type Exercise, type Maker, type Q } from './exercises';

export type Unit = PathUnit<Exercise>;

const ASK = '🙋 Ask a grown-up first';

const ASK_FIRST: Q[] = [
  ['A new game pops up on the tablet. What do you do?', ASK, ['👆 Tap it right away', '🙈 Hide the tablet'], 'A grown-up can check if it is a good game for you.'],
  ['You want to watch a new show. What do you do?', ASK, ['▶️ Just press play', '🤫 Watch it in secret'], 'Grown-ups help pick shows that are right for you.'],
  ['The screen says "Tap here to win a prize!" What do you do?', ASK, ['🎁 Tap to get the prize', '👆 Tap it lots of times'], 'Prizes on a screen are often a trick.'],
  ['A box on the screen asks for your name. What do you do?', ASK, ['✍️ Tell it your name', '🏠 Tell it where you live'], 'Your name is yours. A grown-up decides who gets it.'],
  ['The game asks "Buy more coins?" What do you do?', ASK, ['💰 Tap Buy', '👆 Tap Yes, yes, yes'], 'Buying costs real money.'],
  ["You find a tablet that is not yours. What do you do?", ASK, ['👆 Play on it', '🎒 Put it in your bag'], 'It belongs to someone. A grown-up can help.'],
  ['You want to take a photo and send it. What do you do?', ASK, ['📤 Send it to everyone', '📸 Send lots of photos'], 'A grown-up helps decide who can see your photos.'],
  ['A button says "Download". What do you do?', ASK, ['⬇️ Tap Download', '👆 Tap it and walk away'], 'Downloads can bring bad things onto the tablet.'],
];

const ASK_SORT = sorter(
  'Ask first, or OK to do?',
  ['🙋 Ask first', '👍 OK to do'],
  [
    ['Tap a new game', 'Buy coins in a game', 'Tell a screen my name', 'Tap "You win a prize!"', 'Send a photo', 'Tap Download', 'Talk to someone new in a game'],
    ['Draw in my drawing app', 'Watch the show Mom picked', 'Play the game Dad set up', 'Read my story app', 'Turn the sound down', 'Do my Bumbly practice'],
  ],
  3,
);

const TEAM = ['👩 Mom', '👨 Dad', '👵 Grandma', '👴 Grandpa', '🧑‍🏫 My teacher', '👩‍🦱 My aunt', '👨‍🦰 My uncle'];
const NOT_TEAM = ['🎮 A player I never met', '📺 A pop-up ad', '💬 Someone new who sends a message', '🤖 A robot on a screen', '🦸 A cartoon hero'];

const GROWN_UPS: Q[] = [
  ['Who is on your grown-up team?', '👩 Mom or 👨 Dad', NOT_TEAM, 'Your team is grown-ups who take care of you.'],
  ['Who can help you with the tablet?', '👵 Grandma or 👴 Grandpa', NOT_TEAM, 'A grown-up you know and trust can help.'],
  ['Who can you tell at school?', '🧑‍🏫 My teacher', NOT_TEAM, 'Teachers are trusted grown-ups.'],
  ['Someone in a game says "I am a grown-up. Trust me." Are they on your team?', '🚫 No. I do not know them.', ['✅ Yes. They said so.', '✅ Yes. They are nice.'], 'Your team is people you know in real life.'],
  ['A pop-up says "Ask me! I can help!" Is it on your team?', '🚫 No. A pop-up is not a person I know.', ['✅ Yes. It wants to help.', '✅ Yes. It is on my screen.'], 'Only real grown-ups you know are on your team.'],
  ['Who picks your grown-up team?', '👨‍👩‍👧 Me and my family', ['🎮 A game', '📺 A show'], 'You and your family choose who to trust.'],
  ['Which one is a trusted grown-up?', '👩‍🦱 My aunt', NOT_TEAM, 'Family who take care of you are on your team.'],
  ['How many grown-ups can be on your team?', '🖐️ Lots! More is better.', ['☝️ Only one', '🚫 None'], 'If one is busy, you can tell another.'],
];

const TELL = '🛑 Stop and tell a grown-up';

const TELL_QS: Q[] = [
  ['A picture on the screen feels scary. What do you do?', TELL, ['👀 Keep looking', '🤫 Keep it a secret'], 'Telling a grown-up makes yucky feelings smaller.'],
  ['Someone in a game says mean words. What do you do?', TELL, ['😠 Say mean words back', '🤫 Tell nobody'], 'A grown-up can help make it stop.'],
  ['A message asks "Where do you live?" What do you do?', TELL, ['🏠 Tell them', '✍️ Type your street'], 'Where you live is private.'],
  ['You tapped something by mistake and now it looks strange. What do you do?', TELL, ['🙈 Hide the tablet', '👆 Keep tapping'], 'You are not in trouble. Grown-ups can fix it.'],
  ['Someone on a screen says "Don\'t tell your mom." What do you do?', TELL, ['🤐 Keep the secret', '👍 Say OK'], 'If someone says "don\'t tell", that is when you tell.'],
  ['Your tummy feels funny about a video. What do you do?', TELL, ['▶️ Watch more', '🔊 Turn it up'], 'That funny feeling is your body saying "uh-oh".'],
  ['Will you be in trouble for telling?', '💛 No. Telling is brave.', ['😟 Yes, big trouble', '🤷 Maybe, so do not tell'], 'Grown-ups want you to tell. Always.'],
  ['The grown-up you tell is busy. What do you do?', '🧑‍🤝‍🧑 Tell another grown-up on your team', ['🤫 Give up', '🙈 Forget about it'], 'Keep telling until someone helps.'],
];

const FEEL_SORT = sorter(
  'Feels good, or tell a grown-up?',
  ['😊 Feels good', '🛑 Tell a grown-up'],
  [
    ['A funny cat video', 'A song I like', 'A video call with Grandma', 'My drawing app', 'A story about a puppy'],
    ['A scary picture', 'Mean words in a game', 'A message asking where I live', 'Someone says "keep it a secret"', 'A video that feels yucky', 'Someone I do not know wants to chat'],
  ],
  3,
);

const steps: Maker = (rng) => order(rng, 'Something feels yucky. Put the steps in order.', ['🛑 Stop', '📴 Put it down', '🗣️ Tell a grown-up']);

export const COURSE: Unit[] = [
  {
    id: 'first',
    emoji: '🐣',
    title: 'First steps',
    about: 'Ask first, know your grown-ups, and tell.',
    color: '#0E7C86',
    lessons: [
      {
        id: 'first-1',
        title: 'Ask first',
        teach: [() => teach('Ask first', 'Before you tap something new, ask a grown-up. New games, new shows, buttons that say Buy or Download: ask first!', { scene: '📱 🙋 👩' })],
        makers: [ask(ASK_FIRST), ASK_SORT, ask(ASK_FIRST), ASK_SORT],
      },
      {
        id: 'first-2',
        title: 'My grown-ups',
        teach: [() => teach('My grown-up team', 'Your grown-up team is the grown-ups who take care of you. Mom, Dad, Grandma, Grandpa, your teacher. You know them in real life.', { scene: '👩 👨 👵 👴 🧑‍🏫' })],
        makers: [ask(GROWN_UPS), sorter('On my grown-up team, or not?', ['💛 On my team', '🚫 Not on my team'], [TEAM, NOT_TEAM], 3), ask(GROWN_UPS)],
      },
      {
        id: 'first-3',
        title: 'Stop and tell',
        teach: [
          () => teach('The uh-oh feeling', 'Sometimes a screen shows something that feels yucky, scary or mean. Your body says "uh-oh". Stop. Put it down. Tell a grown-up. You are never in trouble for telling.', { scene: '😟 🛑 🗣️ 💛' }),
        ],
        makers: [ask(TELL_QS), FEEL_SORT, ask(TELL_QS), steps],
      },
    ],
  },
];

export const PATH = makePath(COURSE);
export const INFO = pathInfo('bumbly:start:v1', PATH);
