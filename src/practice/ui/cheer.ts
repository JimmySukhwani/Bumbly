// What the app says after an answer: warm and encouraging, shown and read aloud.
// Shared by the math, English and topic practice screens.

const PRAISE = [
  'Yay, you got it!',
  'Great job!',
  'Woohoo! That’s right!',
  'You’re a star!',
  'Nice work!',
  'Way to go!',
  'Awesome!',
  'Yes! You did it!',
];

const TRY_AGAIN = ['Ooh, so close! Try again.', 'Good try! Let’s try one more time.', 'Almost! You can do it.'];

/** Praise for question n (it changes from one question to the next). */
export const praise = (n: number) => PRAISE[n % PRAISE.length];

/** After a wrong try: kind words, then try again. */
export const tryAgain = (n: number) => TRY_AGAIN[n % TRY_AGAIN.length];

export const HINT_INTRO = 'Here’s a little hint.';

/** Before the answer is shown, after a few misses. */
export const SHOWN_INTRO = 'That’s okay! The answer is';

export const NEXT_ONE = 'Let’s try the next one!';
