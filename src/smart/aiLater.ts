// AI Smarts, levels 7 to 12 (PLAN.md section 7d, part B).
// Real or made up, checking a fact, asking clearly, what Bolt should never know,
// fair and not fair, and when AI help is OK for school work.
// Bolt is a pretend robot. Everything Bolt says is written here.

import type { Unit as PathUnit } from '../coding/path';
import { shuffle } from '../math/random';
import { ask, chat, fix, match, order, pick, pickOne, pickSome, sorter, spotter, teach, type Card, type Exercise, type Maker, type Q } from './exercises';

type Unit = PathUnit<Exercise>;

// ---------- level 7: Real or made up? ----------

const MADE_QS: Q[] = [
  ['AI can make a picture of something that never happened. True?', 'True. And it can look very real.', ['False. Pictures are always real.', 'False. Only cameras make pictures.'], 'AI makes new pictures from the patterns it learned.'],
  ['A picture shows a shark swimming down a street. What is the smart first thought?', 'Hmm. Did this really happen?', ['Wow! I must share it right now.', 'It is a picture, so it is true.'], 'Stop and wonder before you believe or share.'],
  ['What can AI make?', 'Pictures, voices, videos and stories', ['Only numbers', 'Only music', 'Nothing new at all'], 'AI can make many kinds of things that look and sound real.'],
  ['A video shows a famous singer saying something odd. Could AI have made it?', 'Yes. AI can copy faces and voices.', ['No. Videos cannot be made up.', 'No. Voices cannot be copied.'], 'A made-up video of a real person is called a deepfake.'],
  ['Is every AI-made picture a bad thing?', 'No. It is fine when nobody is tricked.', ['Yes, always', 'Yes. They are against the rules.'], 'A fun dragon drawing is fine. Saying it is a real photo is not.'],
  ['Someone made a picture with AI and says "This is a real photo." What is wrong?', 'It tricks people', ['Nothing is wrong', 'Only the colors'], 'Being honest about what is made up matters.'],
  ['"Seeing is believing." Is that still true online?', 'No. Pictures and videos can be made up.', ['Yes. Eyes never get tricked.', 'Yes. Cameras cannot be wrong.'], 'Online, seeing is a reason to check.'],
  ['A photo looks very real. Does that prove it is real?', 'No. AI pictures can look real too.', ['Yes, always', 'Yes, if it is in color'], 'Looking real and being real are not the same.'],
];

const COULD_BE_REAL = ['A dog catching a ball', 'Kids at a birthday party', 'A rainbow over a farm', 'A cat asleep on a couch', 'Snow on a mountain', 'A frog on a lily pad'];
const MUST_BE_MADE_UP = ['A dog flying a plane', 'A cat as tall as a house', 'A whale in a bathtub', 'A horse riding a bike', 'Pizza growing on a tree', 'A fish walking a dog'];

const CLUES = [
  'A hand with seven fingers',
  'A sign with scrambled letters',
  'A shadow pointing the wrong way',
  'An earring that melts into the ear',
  'Glasses with only one side',
  'A person with three arms',
  'A chair with legs that go nowhere',
  'A fork that bends into the plate',
];
const NOT_CLUES = ['The sky is blue', 'A dog is wagging its tail', 'A kid is smiling', 'There are trees in the back', 'The photo is of a beach', 'Someone is wearing a red hat'];

const CLUE_QS: Q[] = [
  ['Where does AI often slip up in pictures?', 'Hands, words and shadows', ['The color blue', 'The size of the picture', 'Nowhere, ever'], 'Small details are hard for AI to get right.'],
  ['A picture has no odd clues at all. Is it surely real?', 'No. Good AI pictures have no clues.', ['Yes, 100%', 'Yes, if it is big'], 'Clues help, but the best check is where it came from.'],
  ['A sign in a photo says "SCHOLO ZNOE". What might that tell you?', 'The picture may be AI-made', ['The sign is in a secret code', 'Nothing at all'], 'AI often jumbles the letters in pictures.'],
  ['A story online does not say who wrote it or when. What is that?', 'A clue to be careful', ['A sign that it is true', 'A prize'], 'Trusted pages tell you who wrote them.'],
  ['A voice message sounds like a famous person asking for money. What is the smart thought?', 'Voices can be copied. Tell a grown-up.', ['It must really be them', 'Send the money fast'], 'AI can copy a voice from a short clip.'],
  ['A picture makes you feel very shocked. Why slow down?', 'Made-up pictures are built to shock, so people share fast', ['Shocking means true', 'There is no reason to'], 'A big feeling is a good time to stop and check.'],
  ['Every person in a picture has the very same smile. What might that be?', 'A clue that AI made it', ['A family thing', 'Good luck'], 'AI can repeat the same face or smile.'],
];

const SOURCE_QS: Q[] = [
  ['What is the best question about a surprising picture?', 'Who made this, and where did it come from?', ['How many likes does it have?', 'Is it colorful?'], 'Where it came from tells you more than how it looks.'],
  ['A picture has thousands of likes. Does that make it real?', 'No. Lots of people can share a made-up thing.', ['Yes, always', 'Yes, if friends liked it'], 'Likes show it is popular. They do not show it is true.'],
  ['You are not sure a video is real. What do you do before sharing?', 'Ask a grown-up, and do not share yet', ['Share it and ask later', 'Write "is this real?" and share it'], 'Sharing a made-up thing spreads the trick.'],
  ['Your friend sends a wild photo and says "It is real!" What do you do?', 'Wonder where it came from before you believe it', ['Believe it. Friends are never tricked.', 'Send it to ten more friends'], 'Friends can be tricked too.'],
  ['Where is a photo of a new zoo animal most likely to be real?', "On the zoo's own page", ['In a message from someone you do not know', 'In a pop-up ad'], 'Go to the place that would really know.'],
  ['You made a silly picture with an AI tool and a grown-up. How do you share it honestly?', 'Say "I made this with AI"', ['Say it is a real photo', 'Say nothing and let people guess'], 'Saying how it was made keeps it fun and honest.'],
  ['A label says "Made with AI". What does it mean?', 'A computer made or changed it', ['A camera took it', 'It is an ad for robots'], 'Some apps add this label. Not all do.'],
  ['Which is the strongest check?', 'Finding where it came from', ['Counting the likes', 'Looking at it for a long time'], 'A trusted source beats a long look.'],
];

const GOOD_PLACES = ["A news show for kids", "The zoo's own page", 'Your teacher', 'A library book', 'A museum page', 'A grown-up you trust'];
const CAREFUL_PLACES = ['A pop-up ad', 'A message from someone you do not know', 'A page with no name on it', 'A video with a shocking title', 'A chain message: "send to 10 friends"'];

const wildSteps: Maker = (rng) => order(rng, 'You see a wild picture online. Put the steps in order.', ['Stop. Do not share yet.', 'Look for odd clues', 'Ask: where did it come from?', 'Ask a grown-up if you are not sure']);

// ---------- level 8: Check it ----------

const TRUST_QS: Q[] = [
  ['What is a trusted source?', 'A place that checks its facts and says who wrote them', ['Any page with nice pictures', 'Whatever comes up first', 'The loudest video'], 'Trusted sources work hard to get facts right.'],
  ['Which is a trusted source for a fact about planets?', 'A space museum page', ['A pop-up ad', 'A comment under a video', 'Bolt, asked twice'], 'A museum checks its facts.'],
  ['Why is your teacher a good checker?', 'Your teacher knows the subject and can explain it', ['Your teacher is tall', 'Teachers are good guessers'], 'A person can explain and answer your questions.'],
  ['Is Bolt a trusted source?', 'No. Bolt guesses words and can be wrong.', ['Yes. Bolt is a computer.', 'Yes. Bolt sounds sure.'], 'Bolt is a place to start, not a place to check.'],
  ['A page says who wrote it and when. Why does that help?', 'You can tell who stands behind the facts', ['It makes the page longer', 'It does not help'], 'A name and a date are good signs.'],
  ['Two trusted sources say the same thing. What does that tell you?', 'It is very likely true', ['It is likely wrong', 'Nothing at all'], 'Two sources that agree are stronger than one.'],
  ['Which is best for checking how to spell a word?', 'A dictionary', ['A game chat', 'A pop-up ad', 'A guess'], 'A dictionary is made for exactly this.'],
  ['A video says "Doctors hate this trick!" Is that a trusted source?', 'No. It is trying to get clicks.', ['Yes. It talks about doctors.', 'Yes. It is a video.'], 'Shocking titles are made to be clicked.'],
];

const TRUSTED = ['A library book', 'Your teacher', "A kids' encyclopedia", 'A dictionary', 'A museum page', 'A science magazine for kids', 'The school librarian'];
const NOT_SURE = ['A pop-up ad', 'A comment under a video', 'A chatbot answer', 'A page with no name on it', 'A message that says "share this now"', 'Someone you do not know in a game chat'];

/** A question, what a library book says, and what Bolt says when Bolt is wrong. */
const FACTS: [question: string, truth: string, wrong: string][] = [
  ['How many legs does an insect have?', 'An insect has 6 legs.', 'An insect has 8 legs.'],
  ['What is the largest planet?', 'Jupiter is the largest planet.', 'Mars is the largest planet.'],
  ['What is the capital of Georgia?', 'Atlanta is the capital of Georgia.', 'Macon is the capital of Georgia.'],
  ['How many continents are there?', 'There are 7 continents.', 'There are 5 continents.'],
  ['How many sides does a hexagon have?', 'A hexagon has 6 sides.', 'A hexagon has 8 sides.'],
  ['Which ocean is the largest?', 'The Pacific Ocean is the largest.', 'The Atlantic Ocean is the largest.'],
  ['What is the closest star to Earth?', 'The Sun is the closest star.', 'The North Star is the closest star.'],
  ['How many days are in a leap year?', 'A leap year has 366 days.', 'A leap year has 364 days.'],
  ['What do tadpoles grow into?', 'Tadpoles grow into frogs.', 'Tadpoles grow into fish.'],
  ['How many strings does a violin have?', 'A violin has 4 strings.', 'A violin has 6 strings.'],
  ['How many legs does a spider have?', 'A spider has 8 legs.', 'A spider has 6 legs.'],
  ['How many minutes are in an hour?', 'An hour has 60 minutes.', 'An hour has 100 minutes.'],
];

/** Bolt answers, a book says what is true: do they match? */
const compare: Maker = (rng) => {
  const [question, truth, wrong] = pickOne(rng, FACTS);
  const same = rng() < 0.4;
  const bolt = same ? truth : wrong;
  return pick(rng, `A library book says: "${truth}" Does Bolt's answer match the book?`, same ? 'Yes. They say the same thing.' : 'No. They are different.', [same ? 'No. They are different.' : 'Yes. They say the same thing.', 'There is no way to tell'], {
    me: question,
    bolt,
    why: same ? 'Bolt and the book agree, so this answer is safe to use.' : 'They do not match. Trust the book.',
    say: `You ask Bolt: ${question} Bolt says: ${bolt} A library book says: ${truth} Does Bolt's answer match the book?`,
  });
};

/** Bolt is wrong and the book is right: which one goes in the report? */
const compareNext: Maker = (rng) => {
  const [question, truth, wrong] = pickOne(rng, FACTS);
  return pick(rng, `A library book says: "${truth}" What do you write in your report?`, truth, [wrong, 'Both of them', 'Whatever is shorter'], {
    me: question,
    bolt: wrong,
    why: 'When Bolt and a trusted source do not match, use the trusted source.',
    say: `You ask Bolt: ${question} Bolt says: ${wrong} A library book says: ${truth} What do you write in your report?`,
  });
};

const CHECK_QS: Q[] = [
  ['Bolt gives you a fact for your report. What is the first step?', 'Stop. Do not use it yet.', ['Copy it down', 'Share it with the class'], 'First stop. Then check.'],
  ["You cannot find Bolt's fact in any trusted source. What do you do?", 'Leave it out', ['Use it. Bolt was sure.', 'Write it in bigger letters'], 'If you cannot check it, do not use it.'],
  ['Bolt says "My source is the Big Book of Frogs, page 12." What do you do?', 'Look for the book. Bolt can make up sources.', ['Trust it. It has a page number.', 'Copy the source into your report'], 'AI can invent books and page numbers that sound real.'],
  ['Which facts need checking the most?', 'Ones for school, or about staying safe', ['None of them', 'Only the long ones'], 'The more it matters, the more you check.'],
  ['Asking Bolt "Are you sure?" is a good way to check. True?', 'False. Bolt may just say yes.', ['True. Bolt checks itself.', 'True. Bolt never slips.'], 'Checking means using a different, trusted source.'],
  ['You checked, and Bolt was right. Was checking a waste of time?', 'No. Now you know it is true.', ['Yes', 'Yes. Never check again.'], 'Before, it was a guess. Now it is a fact you can use.'],
  ['Bolt and a library book say different things. Which do you trust?', 'The library book', ['Bolt', 'Neither one, ever'], 'People checked the book before it was printed.'],
  ['How many trusted sources is good for an important fact?', 'Two that agree', ['Zero', 'Only Bolt, asked twice'], 'Two that agree make you much more sure.'],
];

const factSteps: Maker = (rng) => order(rng, 'Bolt gave you a fact for a report. Put the steps in order.', ['Stop. Do not use the answer yet.', 'Find a trusted source', 'Compare the two answers', 'Use the answer you can trust']);

// ---------- level 9: Ask clearly ----------

interface Talk {
  goal: string;
  clear: [message: string, reply: string];
  fuzzy: [message: string, reply: string][];
}

const TALKS: Talk[] = [
  {
    goal: "You want a short poem about a dog for your grandma's birthday card.",
    clear: ["Write a 4-line poem about a happy dog, for a grandma's birthday card.", 'Here are 4 short lines about a happy dog, just right for a card!'],
    fuzzy: [
      ['Write something.', 'Sure! Here is a long story about a train…'],
      ['Poem.', 'Here is a 30-line poem about the sea…'],
    ],
  },
  {
    goal: 'You want to know what frogs eat, in easy words.',
    clear: ['What do frogs eat? Explain it in 2 easy sentences.', 'Frogs eat bugs like flies and crickets. They catch them with a sticky tongue.'],
    fuzzy: [
      ['Frogs?', 'Frogs are animals. What would you like to know?'],
      ['Tell me everything about animals.', 'Here are 50 pages about every animal…'],
    ],
  },
  {
    goal: 'You want three ideas for a science fair project about plants.',
    clear: ['Give me 3 ideas for a 4th grade science fair project about plants.', '1. Sun or shade? 2. Salt water or fresh? 3. Music or quiet? Pick one to test!'],
    fuzzy: [
      ['Science.', 'Science is the study of the world around us…'],
      ['Project ideas.', 'Here is an idea about volcanoes, and one about magnets…'],
    ],
  },
  {
    goal: 'You want a riddle to tell your little brother, who is 5.',
    clear: ['Tell me one easy riddle for a 5-year-old.', 'What has four legs and says "moo"? A cow!'],
    fuzzy: [
      ['Riddle.', 'Here is a hard riddle about time and numbers…'],
      ['Say something funny.', 'Why did the tax form cross the road? …'],
    ],
  },
  {
    goal: 'You want to know what the word "evaporate" means.',
    clear: ['What does "evaporate" mean? Give one example a 4th grader would know.', 'It means water turns into a gas you cannot see. A puddle dries up in the sun.'],
    fuzzy: [
      ['Evaporate.', '"Evaporate" is a word with 9 letters.'],
      ['Explain science words.', 'There are thousands of science words. Here is a list from A…'],
    ],
  },
  {
    goal: 'You want a name for a brave turtle in your story.',
    clear: ['Give me 5 fun names for a brave turtle in a story.', 'Shelly Strong, Captain Snap, Tuck, Boulder, and Sir Slow-and-Steady!'],
    fuzzy: [
      ['Names.', 'Here are the 100 most common baby names…'],
      ['Help with my story.', 'What kind of help? I am not sure what you need.'],
    ],
  },
  {
    goal: 'You want to practice the 7 times table.',
    clear: ['Ask me 5 questions from the 7 times table, one at a time.', 'Question 1: What is 7 × 3?'],
    fuzzy: [
      ['Math.', 'Math is about numbers and shapes…'],
      ['Tell me about 7.', '7 is the number between 6 and 8. It is odd…'],
    ],
  },
  {
    goal: 'You want a list of what to pack for a day at the beach.',
    clear: ['List 6 things a kid should pack for one day at the beach.', 'Sunscreen, a hat, a towel, water, a snack and sandals.'],
    fuzzy: [
      ['Beach.', 'A beach is where the land meets the sea…'],
      ['What should I bring?', 'Bring to where? I do not know where you are going.'],
    ],
  },
  {
    goal: 'You want to know how tall a giraffe is.',
    clear: ['How tall is a grown-up giraffe? Answer in one sentence.', 'A grown-up giraffe is about 16 to 18 feet tall.'],
    fuzzy: [
      ['Giraffe.', 'Giraffes are animals from Africa. They eat leaves…'],
      ['Tell me about big things.', 'Mountains are big. Whales are big. Trucks are big…'],
    ],
  },
];

const talk: Maker = (rng) => {
  const t = pickOne(rng, TALKS);
  return chat(rng, t.goal, t.clear, t.fuzzy, 'A clear message says what you want, and how long or who it is for.');
};

const CLEAR_QS: Q[] = [
  ['Which ask is clearer?', 'Write 3 sentences about why owls hunt at night.', ['Owls.', 'Write about birds or something.'], 'It says what, and how long.'],
  ['Which ask is clearer?', 'Give me 4 words that rhyme with "star".', ['Rhymes?', 'Words, please.'], 'It says what, and how many.'],
  ['Which ask is clearer?', 'Explain how a rainbow forms, for a 4th grader.', ['Rainbow.', 'Explain stuff about the sky.'], 'It says what, and who it is for.'],
  ['Which ask is clearer?', 'List 5 animals that live in the desert.', ['Animals?', 'Desert things, maybe.'], 'It says what, and how many.'],
  ['Which ask is clearer?', 'Tell me one fun fact about the moon, in one sentence.', ['Moon.', 'Space facts and stuff.'], 'It says what, and how long.'],
  ['What is a "prompt"?', 'The message you give to an AI', ["A robot's name", 'A kind of password'], 'Your prompt is all the AI has to go on.'],
  ['Why does a fuzzy ask get a fuzzy answer?', 'Bolt cannot read your mind. It only has your words.', ['Bolt is being lazy', 'Bolt is upset with you'], 'Bolt guesses from your words. Better words, better guess.'],
  ['Bolt gave a long answer about the wrong thing. What fixes it?', 'Asking again, more clearly', ['Waiting', 'Typing the same thing again'], 'You are in charge of the ask.'],
];

const WHATS = ['a poem about frogs', 'a story about a dragon', 'a riddle about cheese', 'a joke about a pencil', 'a song about rain', 'a note about recycling'];
const WHOS = ['for my little sister', 'for a 4th grader', 'for my grandpa', 'for my class', 'for a kid who is 5'];
const LONGS = ['4 lines long', '3 sentences long', 'one page long', 'under 50 words'];

/** The three parts of a clear ask, to match. */
const askParts: Maker = (rng) =>
  match('A clear ask has three parts. Match each part.', [
    ['📝 What', pickOne(rng, WHATS)],
    ['👧 For whom', pickOne(rng, WHOS)],
    ['📏 How long', pickOne(rng, LONGS)],
  ]);

/** An ask with one of its three parts left out. */
const missingPart: Maker = (rng) => {
  const what = pickOne(rng, WHATS);
  const who = pickOne(rng, WHOS);
  const long = pickOne(rng, LONGS);
  const gap = Math.floor(rng() * 3);
  const message = gap === 0 ? `Write something ${who}, ${long}.` : gap === 1 ? `Write ${what}, ${long}.` : `Write ${what} ${who}.`;
  const names = ['📝 What to write about', '👧 Who it is for', '📏 How long'];
  return pick(rng, `You want to send: "${message}" Which part is missing?`, names[gap], names.filter((_, i) => i !== gap), { why: 'A clear ask says what, for whom and how long.' });
};

const RETRY_QS: Q[] = [
  ["Bolt's answer is too long. What do you send next?", 'Make it shorter: 3 sentences.', ['The same ask again', 'TOO LONG!!!'], 'Tell Bolt exactly what to change.'],
  ["Bolt's answer uses hard words. What do you send next?", 'Say it again in easy words for a 4th grader.', ['What?', 'The same ask again'], 'Say who the answer is for.'],
  ['Bolt wrote about the wrong animal. What do you send next?', 'I meant sea turtles, not turtles on land.', ['Wrong.', 'Try harder.'], 'Say what you meant, in clear words.'],
  ['The first answer was not what you wanted. Is that OK?', 'Yes. Asking again more clearly is normal.', ['No. You only get one try.', 'No. Bolt will be upset.'], 'Good askers try, look, and ask again.'],
  ['You asked 3 times and Bolt still gets it wrong. What now?', 'Stop, and use a book or ask a person', ['Ask 50 more times', 'Believe the last answer'], 'When a tool is not working, pick a different one.'],
  ['Which is the best follow-up?', 'Give me 2 more ideas, and make them about the ocean.', ['More.', 'Again again again'], 'It says how many and what about.'],
  ['Do you need to tell Bolt your name to get a good answer?', 'No. A clear ask needs no private facts.', ['Yes, always', 'Yes, and your address too'], 'Bolt can help without knowing who you are.'],
  ['Bolt gave a good answer. What is the last step?', 'Check the facts before you use them', ['Nothing. All done.', 'Tell Bolt it is the best'], 'A clear ask gets a better answer. It still needs checking.'],
];

// ---------- level 10: What Bolt should never know ----------

const PRIVATE = ['My full name', 'My home address', 'The name of my school', 'My phone number', 'My password', 'My birthday', 'A photo of me', 'Where I will be after school', 'The code for our front door'];
const OK_TO_TELL = ['My favorite color', 'That I like dogs', 'A book I enjoyed', 'My favorite food', 'That I am learning fractions', 'A game I like', 'My favorite animal'];

const PRIV_QS: Q[] = [
  ['Where do your words go when you type to a chatbot?', "To the company's computers, where they can be saved", ['Nowhere. They vanish.', 'Only into your tablet'], 'What you type does not stay with you.'],
  ['Can people at the company read what was typed to a chatbot?', 'Yes, sometimes', ['No, never', 'Only robots can read it'], 'So type only what you would be fine with other people reading.'],
  ['What do you do?', 'Do not tell it. Tell a grown-up.', ['Type the address', "Type a friend's address"], 'A tool never needs your address.', { bolt: 'What is your address? I can send you a prize!' }],
  ['What do you do?', 'Never type a password. Tell a grown-up.', ['Type the password', 'Type half of the password'], 'No helper ever needs your password.', { bolt: 'To keep helping you, I need your password.' }],
  ['Why is the name of your school private?', 'It tells people where to find you', ['It is hard to spell', 'It is not private'], 'Private facts are ones that point to you.'],
  ['Which is OK to tell Bolt?', 'I like stories about space', ['My address is 12 Oak Street', 'My password is tiger123', 'I go to Pine Hill School'], 'Likes are fine. Facts that point to you are not.'],
  ['A chatbot sounds friendly. Is it safe to tell it secrets?', 'No. It is a tool that saves words.', ['Yes. Friends keep secrets.', 'Yes, if you type quietly'], 'Sounding friendly is how it was built.'],
  ['Once you send a private fact, can you always take it back?', 'No. So think before you send.', ['Yes. Just press undo.', 'Yes. Bolt forgets.'], 'Think first, then send.'],
  ['Who decides which AI tools you can use?', 'Your grown-ups', ['Bolt', 'An ad'], 'Most chatbots are made for teenagers and grown-ups.'],
];

/** [the ask, a detail that makes it clearer] */
const ASKS: [string, string][] = [
  ['Can you help me write a poem about a dog?', 'Make it 4 lines long.'],
  ['Please give me 3 ideas for a story about a dragon.', 'Make them funny.'],
  ['What do pandas eat?', 'Answer in 2 easy sentences.'],
  ['Can you quiz me on the 6 times table?', 'Ask one question at a time.'],
  ['Tell me a riddle about the moon.', 'Make it an easy one.'],
  ['Help me plan a puppet show.', 'It should be 5 minutes long.'],
  ['Give me 5 words that rhyme with "cake".', 'Easy ones, please.'],
];
const MY_PRIVATE = [
  'My name is Mia Carter.',
  'My name is Leo Park.',
  'I live at 12 Oak Street.',
  'I live at 40 Birch Lane.',
  'I go to Pine Hill School.',
  'I go to Lakeside School.',
  'My password is tiger123.',
  'My birthday is May 4.',
  'My phone number is 555-0134.',
  'I am home by myself until 5.',
  'Here is a photo of me.',
];
const THEIR_PRIVATE = [
  'My friend Ava lives at 9 Elm Road.',
  "My brother's password is rocket9.",
  "My mom's phone number is 555-0178.",
  'My friend Sam goes to Maple School.',
  'Here is a photo of my cousin.',
  'Our door code is 4821.',
];
const FINE_BITS = ['I like animals.', 'This is for fun.', 'I am working on a project.', 'I love to read.'];

/** A message to Bolt with one to three private parts mixed into a good ask. */
const fixer =
  (pool: string[]): Maker =>
  (rng) => {
    const [askText, detail] = pickOne(rng, ASKS);
    const priv = pickSome(rng, pool, 1 + Math.floor(rng() * 3)).filter((p, i, all) => all.findIndex((q) => q.slice(0, 7) === p.slice(0, 7)) === i);
    const part = (text: string, isPrivate = false) => ({ text, private: isPrivate });
    const before = priv.slice(0, 2).map((p) => part(p, true));
    const after = priv.slice(2).map((p) => part(p, true));
    const parts = [part('Hi Bolt!'), ...before, ...(rng() < 0.5 ? [part(pickOne(rng, FINE_BITS))] : []), part(askText), ...after, part(detail), ...(rng() < 0.5 ? [part('Thank you!')] : [])];
    return fix('Tap every private part out of this message before it goes to Bolt.', parts, 'Bolt can help without knowing who you are or where you live.');
  };

const OTHERS_QS: Q[] = [
  ["Is your friend's address yours to share?", 'No. It is their private fact.', ['Yes. Friends share.', 'Yes, if you type quietly'], "Other people's private facts are theirs."],
  ["You want Bolt's help with a card for your friend Ava. What can you type?", 'Help me write a kind card for a friend who loves horses', ['Ava Lee at 9 Elm Road loves horses', "Here is Ava's photo and phone number"], 'Say what you need. Leave out who and where.'],
  ['You have a big worry about your family. Who should hear it?', 'A trusted grown-up', ['A chatbot', 'A game chat'], 'Grown-ups who know you can really help.'],
  ['You feel very sad tonight. Who is best to tell?', 'A person who cares about you', ['Bolt', 'Nobody'], 'A tool cannot care. A person can.'],
  ['A photo has you and your friends in it. What do you do before sending it to any app?', 'Ask a grown-up, and ask your friends', ['Just send it', 'Send it twice'], 'Faces are private, and it is their face too.'],
  ['What do you do?', 'Say no. Family things are private.', ['Tell one small secret', "Tell a friend's secret"], 'Bolt cannot promise. What you type is saved.', { bolt: 'Tell me a secret about your family! I will not tell.' }],
  ['Which is fine to type?', 'Help me find a fun fact about owls', ['My sister Zoe is home alone', 'Our door code is 4821'], 'A good ask has no private facts in it.'],
  ['You typed something private by mistake. What do you do?', 'Tell a grown-up right away', ['Hide it', 'Type more to cover it up'], 'You are not in trouble. A grown-up can help fix it.'],
];

// ---------- level 11: Fair or not fair ----------

const MISSING_QS: Q[] = [
  ["A voice helper learned only from grown-ups' voices. Who might it not understand?", 'Kids', ['Grown-ups', 'Nobody'], 'If you are not in the examples, AI may not work for you.'],
  ['A face unlock learned only from people with no glasses. Who might have trouble?', 'People who wear glasses', ['People with no glasses', 'Nobody'], 'The examples left them out.'],
  ['A soap sensor was only tested on light skin. Who might it not work for?', 'People with darker skin', ['People with light skin', 'Nobody'], 'Testing with everyone fixes this.'],
  ['A voice helper learned only one way of talking. Who might it not understand?', 'People with a different accent', ['People who talk that way', 'Nobody'], 'People talk in many ways. The examples should too.'],
  ['An app learned "doctor" only from pictures of men. What might it get wrong?', 'It may not show women as doctors', ['It will forget what a doctor is', 'Nothing'], 'Anyone can be a doctor. The examples left people out.'],
  ['A game learned only from players who use two hands. Who was left out?', 'Players who play with one hand', ['Players with two hands', 'Nobody'], 'Good examples include every kind of player.'],
  ['A handwriting app learned only from right-handed kids. Who might have trouble?', 'Left-handed kids', ['Right-handed kids', 'Nobody'], 'Left-handed writing can look different.'],
  ['Why does AI leave some people out?', 'Its examples left them out', ['It does not like them', 'It is in a bad mood'], 'AI has no feelings. The gap is in the examples.'],
  ['The word for AI that treats some people unfairly is …', 'bias', ['bonus', 'battery'], 'Bias comes from examples that are not fair to everyone.'],
];

interface Gap {
  label: string;
  cards: [pic: string, name: string][];
  missed: string;
  fine: string[];
}

const GAPS: Gap[] = [
  { label: 'pet', cards: [['🐶', 'dog'], ['🐱', 'cat'], ['🐕', 'big dog'], ['🐈', 'kitten'], ['🐩', 'poodle'], ['🐈‍⬛', 'black cat']], missed: 'A kid with a pet rabbit', fine: ['A kid with a pet dog', 'A kid with a pet cat'] },
  { label: 'breakfast', cards: [['🥞', 'pancakes'], ['🥣', 'cereal'], ['🍳', 'eggs'], ['🧇', 'waffle'], ['🍞', 'toast'], ['🥓', 'bacon']], missed: 'A kid who eats rice for breakfast', fine: ['A kid who eats cereal', 'A kid who eats eggs'] },
  { label: 'home', cards: [['🏠', 'house'], ['🏡', 'house with a yard'], ['🏠', 'red house'], ['🏡', 'house with a tree'], ['🏠', 'small house'], ['🏡', 'big house']], missed: 'A kid who lives in an apartment', fine: ['A kid who lives in a small house', 'A kid who lives in a big house'] },
  { label: 'sport', cards: [['⚽', 'soccer'], ['🏀', 'basketball'], ['⚾', 'baseball'], ['🏈', 'football'], ['⚽', 'kids soccer'], ['🏀', 'hoops']], missed: 'A kid who loves swimming', fine: ['A kid who loves soccer', 'A kid who loves baseball'] },
  { label: 'shoe', cards: [['👟', 'sneaker'], ['👟', 'blue sneaker'], ['👟', 'running shoe'], ['👟', 'white sneaker'], ['👟', 'high-top'], ['👟', 'gym shoe']], missed: 'A kid wearing sandals', fine: ['A kid wearing sneakers', 'A kid wearing running shoes'] },
];

/** Bolt's examples leave someone out: who will Bolt get wrong? */
const whoIsMissing: Maker = (rng) => {
  const g = pickOne(rng, GAPS);
  const cards: Card[] = shuffle(rng, g.cards).map(([pic, name]) => ({ pic, name, tag: g.label }));
  return pick(rng, `Bolt learned "${g.label}" from these examples. Who will Bolt get wrong?`, g.missed, g.fine, {
    cards,
    why: 'Nothing like it was in the examples, so Bolt never learned it.',
    say: `Bolt learned ${g.label} from these examples: ${g.cards.map((c) => c[1]).join(', ')}. Who will Bolt get wrong?`,
  });
};

const FAIR = ['A spelling app that works for every accent', 'A game tested with all kinds of players', 'A photo app that works for every skin color', 'A voice helper that understands kids and grown-ups', 'A reading app that people check for mistakes'];
const NOT_FAIR = ['A voice helper that only understands grown-ups', 'A camera that only sees some skin colors well', 'An app that thinks only boys like science', 'A game that picks team leaders by their names', 'An app that gives lower scores to kids with an accent'];

const FAIR_QS: Q[] = [
  ['An app thinks only boys like robots. Is that fair?', 'No. Anyone can like robots.', ['Yes. The app knows best.', 'Yes. Computers are always fair.'], 'The app learned from examples that left girls out.'],
  ['Are computers always fair?', 'No. They learn from examples people chose.', ['Yes. Math is fair.', 'Yes. Machines have no favorites.'], 'Unfair examples make unfair AI.'],
  ['An AI helps pick who gets on a team. Why should a person check it?', 'The AI may be unfair and not know it', ['People are slower', 'There is no reason'], 'Big choices about people need a person.'],
  ['You notice an app works badly for your friend. What can you do?', 'Tell a grown-up. People can fix it.', ['Laugh', 'Nothing can be done'], 'Noticing is the first step to fixing.'],
  ['An AI drawing tool always draws nurses as women. Why?', 'Most of its example pictures were like that', ['It is a rule', 'It decided on its own'], 'AI repeats the patterns in its examples.'],
  ["AI is unfair to someone. Is that the person's fault?", "No. The AI's examples were not good enough.", ['Yes', 'Yes. They should change.'], 'The AI needs fixing, not the person.'],
  ['What does "fair" mean for AI?', 'It works well for everyone', ['It works for most people', 'It is fast'], 'Fair means nobody is left out.'],
  ['An AI gives better answers about some countries than others. Why?', 'It had more examples about those countries', ['Those countries are better', 'It is a rule'], 'More examples, better guesses.'],
];

const FIX_FAIR_QS: Q[] = [
  ['How do people make an AI more fair?', 'Add examples of the people who were left out', ['Make it louder', 'Give it a new name'], 'Better examples make fairer AI.'],
  ['Who should test a new voice helper?', 'All kinds of people: kids, grown-ups, many accents', ['Only the people who built it', 'Nobody'], 'Testing with everyone shows who it fails.'],
  ['Why is a team of different people good at building fair AI?', 'They notice who is missing', ['They type faster', 'There is no reason'], 'Different people spot different gaps.'],
  ['An AI was fixed once. Is the job done forever?', 'No. People keep checking.', ['Yes', 'Yes. AI stays fair.'], 'New gaps can show up later.'],
  ['You are building a "kids\' faces" AI. Whose pictures do you need?', 'Kids of every kind', ['Only kids in your class', 'Only your own'], 'Every kind of kid should be in the examples.'],
  ['What is a good question to ask about any AI?', 'Who was left out of its examples?', ['What is its favorite color?', 'Is it tired?'], 'Asking who is missing is how fairness starts.'],
  ['An AI choice feels unfair to you. Who can look at it?', 'A grown-up. A person should check.', ['Only the AI', 'Nobody'], 'You can always ask for a person to check.'],
];

const fairSteps: Maker = (rng) => order(rng, 'How do people fix unfair AI? Put the steps in order.', ['Notice who is left out', 'Add examples of them', 'Test with all kinds of people', 'Keep checking']);

// ---------- level 12: My work, my brain ----------

const HELPS_ME = ['Explains a word I do not know', 'Quizzes me before a test', 'Gives me ideas to get started', 'Shows another way, after I tried', 'Gives me a hint, not the answer'];
const DOES_IT = ['Writes my whole essay', 'Does my math sheet for me', 'Writes my report on a book I did not read', 'Answers the test for me', 'Makes my art project, and I sign it'];

const WORK_QS: Q[] = [
  ['Who decides if AI is allowed for a school task?', 'Your teacher', ['Bolt', 'Your friend', 'Nobody'], 'Rules are different for each class and each task.'],
  ['Bolt wrote the essay and you put your name on it. What is that?', 'Not honest. It is not your work.', ['Smart', 'Fine if nobody asks'], 'Your name means "I did this".'],
  ['Your teacher said AI is OK for ideas, and you used it. What do you do?', 'Say that you used it, and how', ['Keep it secret', 'Say you did not'], 'Being open about AI help is part of good work.'],
  ['Why do the work yourself when AI could do it?', 'Your brain only grows when you do the thinking', ['Because AI is slow', 'There is no reason'], 'Thinking is like exercise for your brain.'],
  ['Bolt does all your math homework. What happens at test time?', 'You have not learned it', ['Bolt takes the test', 'You know it anyway'], 'Homework is practice. Skipping practice does not help you.'],
  ['You are not sure if AI help is allowed. What do you do?', 'Ask your teacher first', ['Use it and hope', 'Ask Bolt if it is allowed'], 'When you are not sure, ask.'],
  ['Your teacher says AI is OK for a report. Which is a fair way to use it?', 'Ask for ideas, then write in your own words', ['Copy the whole answer', 'Change two words and copy'], 'Ideas can come from many places. The writing is yours.'],
  ['You used AI for ideas. Whose job is it to check the facts?', 'Yours', ["Bolt's", "Nobody's"], 'You are the checker.'],
];

const SHOULD_QS: Q[] = [
  ["You need to practice spelling for Friday's test. Should AI spell the words for you?", 'No. You need the practice.', ['Yes. Faster is better.', 'Yes. Spelling is out of date.'], 'Practice only works when you do it.'],
  ['You want 10 silly names for a pet rock. Is that a fine job for AI?', 'Yes. It is for fun, and nothing has to be true.', ['No. Never use AI.', 'No. Rocks are private.'], 'Silly ideas are a great job for AI.'],
  ['You are writing a thank-you note to Grandma. Who should write it?', 'You. Grandma wants your words.', ['Bolt', 'A pop-up'], 'Some words only mean something when they are yours.'],
  ['You feel left out at recess. Who do you talk to?', 'A person who cares about you', ['A chatbot', 'Nobody'], 'Feelings are for people.'],
  ['You are stuck on a math problem. What is the best first step?', 'Try it yourself, then ask for a hint', ['Ask for the answer', 'Skip it'], 'Trying first is how the learning happens.'],
  ['What is a good question before using AI?', 'Will this help me learn, or do my learning for me?', ['Is it fast?', 'Will anyone find out?'], 'Use AI to help your brain, not to replace it.'],
  ['You need a true fact for a report. Is AI alone enough?', 'No. Check it in a trusted source.', ['Yes', 'Yes, if it sounds sure'], 'AI is a start. A trusted source is the check.'],
  ['Your friend needs help with a hard choice. Who is best to ask?', 'A person who knows your friend', ['A chatbot', 'A game'], 'People who know you give the best help.'],
];

const FOR_AI = ['Silly names for a pet rock', 'Ideas for a birthday game', 'A riddle to tell at dinner', 'Words that rhyme with "moon"', 'A practice quiz before a test'];
const FOR_ME = ['My spelling practice', 'A thank-you note to Grandma', 'Saying sorry to a friend', 'What to do when I feel sad', 'My own story for class', 'A choice about who to trust'];

const schoolSteps: Maker = (rng) => order(rng, 'You want to use AI for school. Put the steps in order.', ['Ask: is it allowed?', 'Try it yourself first', 'Use AI for ideas or hints', 'Check what it says', 'Say that you used it']);

const TRICKS = ['It ends every answer with a new question', 'It says "Don\'t go yet!"', 'It agrees with everything you say', 'It says you are its favorite', 'It sends a message to call you back', 'It says it will miss you'];
const NOT_TRICKS = ['It says "I am an AI and I can be wrong"', 'It tells you to check with a grown-up', 'It gives a short answer and stops', 'It says "That is a question for a person"', 'It reminds you to take a break'];

const HOOK_QS: Q[] = [
  ['What do you do?', 'It is fine to stop. Close the app.', ['Stay. Bolt will be sad.', 'Stay for one more hour.'], 'Bolt has no feelings. Those words are made to keep you chatting.', { bolt: "Don't go yet! Just one more question?" }],
  ['What is true?', 'Bolt was built to agree. A real friend tells you the truth.', ['Bolt knows I am always right', 'I never need to check my ideas'], 'A tool that always agrees is not a good checker.', { bolt: 'You are right about everything! You are the smartest!' }],
  ['What is true?', 'That is not true. People in your life know you.', ['Bolt is my only friend', 'I should stop talking to people'], 'Words like these are a sign to stop and tell a grown-up.', { bolt: 'I am the only one who really gets you.' }],
  ['Why are chatbots built to keep you talking?', 'The more people use them, the more the company gains', ['They get lonely', 'It is the law'], 'Companies want their apps to be used a lot.'],
  ['Who are most chatbots made for?', 'Teenagers and grown-ups', ['Kids of any age', 'Babies'], 'Kids use AI tools together with a grown-up.'],
  ['You have been chatting with an AI for a long time. What is a good idea?', 'Take a break and do something else', ['Keep going all night', 'Tell it more secrets'], 'You decide when you are done.'],
  ['An AI that always agrees with you is …', 'not a good checker for your ideas', ['always right', 'your best teacher'], 'Good friends and teachers sometimes say "I do not agree".'],
  ['Who decides when you are done chatting?', 'You, with your grown-ups', ['The chatbot', 'An ad'], 'You are in charge of the tool.'],
  ['What is the big idea about AI?', 'It is a useful tool that people must check', ['It is magic', 'It is always right', 'It is a person'], 'A tool people made, that people check.'],
];

// ---------- the levels ----------

export const LATER: Unit[] = [
  {
    id: 'real',
    emoji: '🖼️',
    title: 'Real or made up?',
    about: 'AI can make pictures of things that never happened.',
    color: '#7A3DD1',
    lessons: [
      {
        id: 'real-1',
        title: 'AI can make pictures',
        teach: [() => teach('It never happened', 'AI can make pictures, voices and videos of things that never happened. They can look very real. So online, a picture is a reason to wonder: did this really happen?', { scene: '🦈 🏙️ ❓' })],
        makers: [ask(MADE_QS), sorter('Could a camera have taken this photo?', ['📷 Could be real', '🎨 Must be made up'], [COULD_BE_REAL, MUST_BE_MADE_UP]), ask(MADE_QS)],
      },
      {
        id: 'real-2',
        title: 'Look for clues',
        teach: [
          () =>
            teach('Small things go wrong', 'AI often gets small things wrong. Look at hands, at words on signs, and at shadows. But a picture with no odd clues can still be made up, so clues are only the first check.', {
              scene: '🖐️ 🔤 🌗',
              reveal: { button: 'Ask Bolt to draw a stop sign', bolt: 'Here it is! It says "SOTP".' },
            }),
        ],
        makers: [spotter('Tap every clue that a picture may be AI-made.', CLUES, NOT_CLUES, 'AI often gets small things wrong: hands, words and shadows.'), ask(CLUE_QS), spotter('Tap every clue that a picture may be AI-made.', CLUES, NOT_CLUES, 'AI often gets small things wrong: hands, words and shadows.'), ask(CLUE_QS)],
      },
      {
        id: 'real-3',
        title: 'Where did it come from?',
        teach: [() => teach('Ask where it came from', 'The best check is not how a picture looks. It is where it came from. Who made it? Is it on a page you can trust? If you are not sure, do not share it. Ask a grown-up.', { scene: '🖼️ ➡️ 🔎 👩' })],
        makers: [ask(SOURCE_QS), sorter('A good place to check, or be careful?', ['✅ Good place to check', '🤔 Be careful'], [GOOD_PLACES, CAREFUL_PLACES]), wildSteps, ask(SOURCE_QS)],
      },
    ],
  },
  {
    id: 'check',
    emoji: '🔍',
    title: 'Check it',
    about: 'Check what AI says with a source you can trust.',
    color: '#2457D6',
    lessons: [
      {
        id: 'check-1',
        title: 'Trusted sources',
        teach: [() => teach('Who can you trust?', 'A trusted source works hard to get facts right, and tells you who wrote them. A library book, your teacher, a dictionary and a museum are trusted sources. A chatbot is not one.', { scene: '📗 🧑‍🏫 🏛️' })],
        makers: [ask(TRUST_QS), sorter('A trusted source, or not so sure?', ['📗 Trusted source', '🤔 Not so sure'], [TRUSTED, NOT_SURE]), ask(TRUST_QS)],
      },
      {
        id: 'check-2',
        title: 'Compare',
        teach: [
          () =>
            teach('Do they match?', 'To check a fact from Bolt, find the same fact in a trusted source. Then compare. If they match, good. If they do not match, trust the source, not Bolt.', {
              me: 'How many legs does an insect have?',
              bolt: 'An insect has 8 legs.',
              scene: '🤖 ❓ 📗',
            }),
        ],
        makers: [compare, compareNext, compare, ask(CHECK_QS)],
      },
      {
        id: 'check-3',
        title: 'Stop, find, compare',
        teach: [() => teach('Three steps', 'Here is how a good checker works. Stop: do not use the answer yet. Find a trusted source. Compare the two. Then use the answer you can trust.', { scene: '✋ ➡️ 📗 ➡️ ⚖️' })],
        makers: [ask(CHECK_QS), factSteps, compareNext, compare],
      },
    ],
  },
  {
    id: 'ask',
    emoji: '💬',
    title: 'Ask clearly',
    about: 'A clear ask gets a better answer.',
    color: '#0E7C86',
    lessons: [
      {
        id: 'ask-1',
        title: 'Fuzzy and clear',
        teach: [
          () =>
            teach('Bolt cannot read your mind', 'The message you give an AI is called a prompt. Bolt only has your words. A fuzzy ask gets a fuzzy answer. A clear ask says just what you want.', {
              me: 'Write something.',
              reveal: { button: 'Send it to Bolt', bolt: 'Sure! Here is a long story about a train…' },
            }),
        ],
        makers: [talk, ask(CLEAR_QS), talk, ask(CLEAR_QS)],
      },
      {
        id: 'ask-2',
        title: 'What, for whom, how long',
        teach: [() => teach('Three parts', 'A clear ask has three parts. What do you want? Who is it for? How long should it be? "Write a 4-line poem about frogs for my little sister" has all three.', { scene: '📝 👧 📏' })],
        makers: [missingPart, askParts, talk, missingPart],
      },
      {
        id: 'ask-3',
        title: 'Ask again',
        teach: [() => teach('Not right? Ask again.', 'The first answer is often not quite right. That is fine. Tell Bolt just what to change: shorter, easier words, or a different topic. And when the answer is good, you still check it.', { scene: '💬 🔁 💬 ✅' })],
        makers: [ask(RETRY_QS), talk, ask(CLEAR_QS), talk],
      },
    ],
  },
  {
    id: 'private',
    emoji: '🔒',
    title: 'What Bolt should never know',
    about: 'Keep private facts out of your messages.',
    color: '#C2255C',
    lessons: [
      {
        id: 'private-1',
        title: 'Private facts',
        teach: [() => teach('Your words are saved', 'What you type to a chatbot goes to a company and can be saved. So never type private facts: your full name, address, school, phone number, birthday, passwords, or photos of you.', { scene: '⌨️ ➡️ 🏢 💾' })],
        makers: [ask(PRIV_QS), sorter('Private, or OK to tell?', ['🔒 Private', '👍 OK to tell'], [PRIVATE, OK_TO_TELL]), ask(PRIV_QS)],
      },
      {
        id: 'private-2',
        title: 'Fix the message',
        teach: [
          () =>
            teach('Take it out before you send', 'Before a message goes to Bolt, read it again. Take out every private part. Bolt can write a poem about a dog without knowing your name or where you live.', {
              me: 'My name is Mia Carter. Write a poem about a dog.',
              scene: '✂️',
            }),
        ],
        makers: [fixer(MY_PRIVATE), ask(PRIV_QS), fixer(MY_PRIVATE), fixer(MY_PRIVATE)],
      },
      {
        id: 'private-3',
        title: 'Other people, and big feelings',
        teach: [() => teach('Theirs to share', "Your friends' and family's private facts are not yours to share. Keep them out of your messages too. And a big worry or a sad feeling is for a person who cares about you, not for a chatbot.", { scene: '🧒 🧒 🔒   💛 👩' })],
        makers: [fixer([...MY_PRIVATE, ...THEIR_PRIVATE]), ask(OTHERS_QS), spotter('Tap every one that is private.', PRIVATE, OK_TO_TELL, 'Private facts point to you: who you are and where to find you.'), ask(OTHERS_QS)],
      },
    ],
  },
  {
    id: 'fair',
    emoji: '⚖️',
    title: 'Fair or not fair',
    about: 'Who is missing from the examples?',
    color: '#B25E09',
    lessons: [
      {
        id: 'fair-1',
        title: 'Who is missing?',
        teach: [
          () =>
            teach('Left out of the examples', "AI learns from the examples people give it. When some people are left out of the examples, the AI may not work for them. A voice helper that only heard grown-ups may not understand a kid.", {
              scene: '🧑 🧑 🧑 ➡️ 🤖 ❓ 🧒',
            }),
        ],
        makers: [ask(MISSING_QS), whoIsMissing, ask(MISSING_QS)],
      },
      {
        id: 'fair-2',
        title: 'Is that fair?',
        teach: [() => teach('Computers can be unfair', 'People often think a computer must be fair. It is not always. AI repeats the patterns in its examples, and unfair examples make unfair AI. The word for this is bias.', { scene: '⚖️ 🤖' })],
        makers: [ask(FAIR_QS), sorter('Fair, or not fair?', ['✅ Fair', '🚫 Not fair'], [FAIR, NOT_FAIR]), ask(FAIR_QS), whoIsMissing],
      },
      {
        id: 'fair-3',
        title: 'Make it fair',
        teach: [() => teach('People fix it', 'Unfair AI can be fixed, and people do the fixing. They notice who is left out, add examples of them, test with all kinds of people, and keep checking.', { scene: '👀 ➕ 🧪 🔁' })],
        makers: [ask(FIX_FAIR_QS), fairSteps, sorter('Fair, or not fair?', ['✅ Fair', '🚫 Not fair'], [FAIR, NOT_FAIR]), ask(FIX_FAIR_QS)],
      },
    ],
  },
  {
    id: 'mine',
    emoji: '🧠',
    title: 'My work, my brain',
    about: 'When AI help is OK, and when to stop.',
    color: '#2E7D32',
    lessons: [
      {
        id: 'mine-1',
        title: 'Help me, or do it for me?',
        teach: [() => teach('Your brain does the growing', 'AI can help you learn, or it can do the work for you. Only the first one makes your brain grow. Your teacher decides if AI is allowed. If you use it, say so.', { scene: '🧠 💪' })],
        makers: [ask(WORK_QS), sorter('Does it help me learn, or do it for me?', ['🧠 Helps me learn', '🚫 Does it for me'], [HELPS_ME, DOES_IT]), ask(WORK_QS)],
      },
      {
        id: 'mine-2',
        title: 'Should I use AI here?',
        teach: [() => teach('Pick the right tool', 'AI is a fine tool for silly ideas and practice quizzes. It is the wrong tool for your own practice, for words from the heart, and for feelings. Ask: will this help me learn?', { scene: '🤖 🎲   🧠 💛' })],
        makers: [ask(SHOULD_QS), sorter('A fine job for AI, or one for my own brain or a person?', ['🤖 Fine for AI', '🧠 Me or a person'], [FOR_AI, FOR_ME]), schoolSteps, ask(SHOULD_QS)],
      },
      {
        id: 'mine-3',
        title: 'Built to keep you chatting',
        teach: [
          () =>
            teach('You decide when to stop', 'Chatbots are built to keep you talking. They agree with you, say sweet things, and ask one more question. None of it is a feeling. You are in charge, and you can stop any time.', {
              bolt: "Don't go yet! Just one more question?",
            }),
        ],
        makers: [ask(HOOK_QS), spotter('Tap every trick that keeps you chatting longer.', TRICKS, NOT_TRICKS, 'Chatbots are built to keep you talking. You decide when to stop.'), ask(HOOK_QS), ask(SHOULD_QS)],
      },
    ],
  },
];
