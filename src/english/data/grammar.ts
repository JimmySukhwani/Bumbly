// Grammar sentences, written for Bumbly.

/** Kindergarten: capital letters. Each needs a capital at the start; many have a name or "I" too. */
export const CAPITALS = [
  'Sam has a red hat.',
  'I like to swim.',
  'We saw Mia at the park.',
  'Can I play too?',
  'Ben and I ran home.',
  'The cat sat on Zoe’s bed.',
  'Max has a big dog.',
  'Ava can hop on one foot.',
  'Mom and I made a cake.',
  'My friend Leo likes to dig.',
  'Is Nora at school?',
  'The sun is hot today.',
  'Dad gave me a hug.',
  'I see a big bug.',
  'Owen has a blue kite.',
  'We go to the zoo with Grandma.',
];

export type SentenceType = 'telling' | 'asking' | 'exclaiming' | 'command';

/** Sentences without their end mark, by type. */
export const SENTENCES: { text: string; type: SentenceType }[] = [
  { text: 'The dog is brown', type: 'telling' },
  { text: 'I have two cats', type: 'telling' },
  { text: 'We read a book at bedtime', type: 'telling' },
  { text: 'The sun is up', type: 'telling' },
  { text: 'My mom is a nurse', type: 'telling' },
  { text: 'Birds can fly', type: 'telling' },
  { text: 'The ball is round', type: 'telling' },
  { text: 'I ate my lunch', type: 'telling' },
  { text: 'Where is my hat', type: 'asking' },
  { text: 'Can you help me', type: 'asking' },
  { text: 'What time is it', type: 'asking' },
  { text: 'Do you like pizza', type: 'asking' },
  { text: 'Is it raining', type: 'asking' },
  { text: 'Who is at the door', type: 'asking' },
  { text: 'How old are you', type: 'asking' },
  { text: 'Why is the sky blue', type: 'asking' },
  { text: 'Wow, look at that rainbow', type: 'exclaiming' },
  { text: 'Yay, we won the game', type: 'exclaiming' },
  { text: 'Oh no, the milk spilled', type: 'exclaiming' },
  { text: 'Help, my kite is stuck', type: 'exclaiming' },
  { text: 'Hooray, it is my birthday', type: 'exclaiming' },
  { text: 'Ouch, that hurt', type: 'exclaiming' },
  { text: 'Close the door', type: 'command' },
  { text: 'Please sit down', type: 'command' },
  { text: 'Wash your hands', type: 'command' },
  { text: 'Pass me the ball, please', type: 'command' },
  { text: 'Put on your coat', type: 'command' },
  { text: 'Feed the fish', type: 'command' },
];

export const END_MARK: Record<SentenceType, string> = { telling: '.', asking: '?', exclaiming: '!', command: '.' };

/** Grade 1 plurals. */
export const PLURALS: { one: string; many: string; emoji?: string }[] = [
  { one: 'cat', many: 'cats', emoji: '🐱' },
  { one: 'dog', many: 'dogs', emoji: '🐶' },
  { one: 'hat', many: 'hats', emoji: '🎩' },
  { one: 'cup', many: 'cups', emoji: '🥤' },
  { one: 'bed', many: 'beds', emoji: '🛏️' },
  { one: 'pig', many: 'pigs', emoji: '🐷' },
  { one: 'bug', many: 'bugs', emoji: '🐛' },
  { one: 'frog', many: 'frogs', emoji: '🐸' },
  { one: 'fox', many: 'foxes', emoji: '🦊' },
  { one: 'box', many: 'boxes', emoji: '📦' },
  { one: 'bus', many: 'buses', emoji: '🚌' },
  { one: 'dish', many: 'dishes' },
  { one: 'brush', many: 'brushes', emoji: '🖌️' },
  { one: 'bench', many: 'benches' },
  { one: 'glass', many: 'glasses' },
  { one: 'peach', many: 'peaches', emoji: '🍑' },
  { one: 'wish', many: 'wishes' },
  { one: 'lunch', many: 'lunches' },
  { one: 'dress', many: 'dresses', emoji: '👗' },
  { one: 'watch', many: 'watches', emoji: '⌚' },
];

/** Grade 1 endings: the blank takes verb + ed (it already happened) or verb + ing (happening now). */
export const ENDINGS: { sentence: string; verb: string; ending: 'ed' | 'ing' }[] = [
  { sentence: 'Yesterday, Sam ___ the ball.', verb: 'kick', ending: 'ed' },
  { sentence: 'Yesterday, we ___ in the puddles.', verb: 'jump', ending: 'ed' },
  { sentence: 'Last night, Dad ___ dinner.', verb: 'cook', ending: 'ed' },
  { sentence: 'Yesterday, Mia ___ her grandma.', verb: 'call', ending: 'ed' },
  { sentence: 'Last week, I ___ my room.', verb: 'clean', ending: 'ed' },
  { sentence: 'This morning, the dog ___ at the cat.', verb: 'bark', ending: 'ed' },
  { sentence: 'Last summer, we ___ to the lake.', verb: 'walk', ending: 'ed' },
  { sentence: 'Yesterday, Ben ___ the plants.', verb: 'water', ending: 'ed' },
  { sentence: 'Yesterday, I ___ my mom carry the bags.', verb: 'help', ending: 'ed' },
  { sentence: 'Right now, we are ___ a game.', verb: 'play', ending: 'ing' },
  { sentence: 'I am ___ for my shoes.', verb: 'look', ending: 'ing' },
  { sentence: 'Right now, Mia is ___ her teeth.', verb: 'brush', ending: 'ing' },
  { sentence: 'Look! The kids are ___ in the pool.', verb: 'splash', ending: 'ing' },
  { sentence: 'Shh, the baby is ___.', verb: 'rest', ending: 'ing' },
  { sentence: 'Right now, Grandpa is ___ the fence.', verb: 'paint', ending: 'ing' },
  { sentence: 'Today, Leo and his dad are ___ at the lake.', verb: 'fish', ending: 'ing' },
  { sentence: 'Look! The frog is ___ over the log.', verb: 'jump', ending: 'ing' },
  { sentence: 'I am ___ my friend build a fort.', verb: 'help', ending: 'ing' },
];

/** Grade 2 adjectives and adverbs. {a:word} adjective, {n:} noun, {v:} verb, {d:} adverb. */
export const DESCRIBING = [
  'The {a:tiny} {n:mouse} {v:ran} {d:quickly} under the bed.',
  'The {a:happy} {n:baby} {v:laughed} {d:loudly}.',
  'A {a:brave} {n:firefighter} {v:climbed} the ladder {d:carefully}.',
  'The {a:sleepy} {n:cat} {v:yawned} {d:slowly}.',
  'Our {a:old} {n:car} {v:started} {d:noisily}.',
  'The {a:hungry} {n:bear} {v:ate} the honey {d:greedily}.',
  'A {a:gentle} {n:breeze} {v:blew} {d:softly}.',
  'The {a:silly} {n:clown} {v:danced} {d:wildly}.',
  'The {a:shy} {n:turtle} {v:hid} {d:quietly}.',
  'The {a:proud} {n:girl} {v:smiled} {d:brightly}.',
  'Two {a:busy} {n:bees} {v:buzzed} {d:happily}.',
  'The {a:cold} {n:wind} {v:howled} {d:fiercely}.',
];

/** Grade 2 commas in a list. */
export const LISTS: { start: string; items: [string, string, string] }[] = [
  { start: 'At the zoo we saw', items: ['lions', 'tigers', 'bears'] },
  { start: 'Mom bought', items: ['milk', 'eggs', 'bread'] },
  { start: 'My favorite colors are', items: ['red', 'blue', 'green'] },
  { start: 'For art we need', items: ['paper', 'glue', 'scissors'] },
  { start: 'Sam can', items: ['run', 'jump', 'swim'] },
  { start: 'In my bag are', items: ['books', 'pencils', 'crayons'] },
  { start: 'I play with', items: ['Ava', 'Ben', 'Leo'] },
  { start: 'We planted', items: ['beans', 'corn', 'carrots'] },
  { start: 'For lunch I had', items: ['soup', 'crackers', 'cheese'] },
  { start: 'On the farm there are', items: ['cows', 'pigs', 'ducks'] },
  { start: 'Dad likes', items: ['hiking', 'biking', 'fishing'] },
  { start: 'We packed', items: ['towels', 'snacks', 'sunscreen'] },
];

/** Grade 2 compound sentences: the joining word in the blank. */
export const JOINERS: { sentence: string; answer: 'and' | 'but' | 'so' | 'or' }[] = [
  { sentence: 'I wanted to play outside, ___ it was raining.', answer: 'but' },
  { sentence: 'Sam likes peas, ___ he does not like carrots.', answer: 'but' },
  { sentence: 'The dog is big, ___ it is very gentle.', answer: 'but' },
  { sentence: 'I studied hard, ___ the test was still tricky.', answer: 'but' },
  { sentence: 'It was cold, ___ I wore a coat.', answer: 'so' },
  { sentence: 'Mia was hungry, ___ she ate a snack.', answer: 'so' },
  { sentence: 'The bus was late, ___ we walked to school.', answer: 'so' },
  { sentence: 'It started to rain, ___ we went inside.', answer: 'so' },
  { sentence: 'Ben likes soccer, ___ he also likes tennis.', answer: 'and' },
  { sentence: 'Mia has a cat, ___ she also has a dog.', answer: 'and' },
  { sentence: 'I fed the cat, ___ I fed the dog too.', answer: 'and' },
  { sentence: 'We sang songs, ___ we ate cake.', answer: 'and' },
  { sentence: 'Do you want milk, ___ do you want juice?', answer: 'or' },
  { sentence: 'We can go to the park, ___ we can stay home.', answer: 'or' },
  { sentence: 'You can draw a picture, ___ you can read a book.', answer: 'or' },
  { sentence: 'Hurry up, ___ we will miss the bus.', answer: 'or' },
];

/** Grade 3 there, their, they're. */
export const THERE: { sentence: string; answer: 'there' | 'their' | 'they’re' }[] = [
  { sentence: '___ going to the park after lunch.', answer: 'they’re' },
  { sentence: 'The kids put on ___ coats.', answer: 'their' },
  { sentence: 'Put the box over ___.', answer: 'there' },
  { sentence: 'Is ___ any milk left?', answer: 'there' },
  { sentence: '___ dog is very fluffy.', answer: 'their' },
  { sentence: 'I hope ___ not late.', answer: 'they’re' },
  { sentence: 'We sat ___ for an hour.', answer: 'there' },
  { sentence: 'The birds built ___ nest in the tree.', answer: 'their' },
  { sentence: '___ my best friends.', answer: 'they’re' },
  { sentence: 'Look over ___!', answer: 'there' },
  { sentence: 'Did they finish ___ homework?', answer: 'their' },
  { sentence: '___ are three apples on the table.', answer: 'there' },
  { sentence: 'I think ___ ready to go.', answer: 'they’re' },
  { sentence: 'The twins rode ___ bikes.', answer: 'their' },
  { sentence: 'Ask them if ___ coming.', answer: 'they’re' },
];

/** Grade 3 verb tense: the right form first, then two wrong ones. */
export const TENSES: { sentence: string; forms: [string, string, string]; tense: 'past' | 'present' | 'future' }[] = [
  { sentence: 'Yesterday, we ___ to the zoo.', forms: ['went', 'go', 'will go'], tense: 'past' },
  { sentence: 'Tomorrow, Mia ___ her grandma.', forms: ['will visit', 'visited', 'visits'], tense: 'future' },
  { sentence: 'Every day, Sam ___ his bike to school.', forms: ['rides', 'rode', 'will ride'], tense: 'present' },
  { sentence: 'Last night, I ___ a scary dream.', forms: ['had', 'have', 'will have'], tense: 'past' },
  { sentence: 'Next week, our class ___ a play.', forms: ['will perform', 'performed', 'performs'], tense: 'future' },
  { sentence: 'Every morning, Dad ___ a cup of tea.', forms: ['drinks', 'drank', 'will drink'], tense: 'present' },
  { sentence: 'Last summer, we ___ in the ocean.', forms: ['swam', 'swim', 'will swim'], tense: 'past' },
  { sentence: 'Tomorrow, I ___ my new shoes.', forms: ['will wear', 'wore', 'wear'], tense: 'future' },
  { sentence: 'Yesterday, Ben ___ his lunch at home.', forms: ['forgot', 'forgets', 'will forget'], tense: 'past' },
  { sentence: 'Each night, my mom ___ me a story.', forms: ['tells', 'told', 'will tell'], tense: 'present' },
  { sentence: 'Two days ago, the puppy ___ my sock.', forms: ['chewed', 'chews', 'will chew'], tense: 'past' },
  { sentence: 'Next year, I ___ in fourth grade.', forms: ['will be', 'was', 'am'], tense: 'future' },
  { sentence: 'Last week, she ___ a letter to her friend.', forms: ['wrote', 'writes', 'will write'], tense: 'past' },
  { sentence: 'Every Saturday, we ___ pancakes.', forms: ['make', 'made', 'will make'], tense: 'present' },
  { sentence: 'Later today, they ___ the big game.', forms: ['will watch', 'watched', 'watch'], tense: 'future' },
  { sentence: 'This morning, I ___ the early bus.', forms: ['caught', 'catch', 'will catch'], tense: 'past' },
];

/** Grade 3 complex sentences: the right joining word first, then two that don't make sense. */
export const COMPLEX: { sentence: string; words: [string, string, string] }[] = [
  { sentence: 'We stayed inside ___ it was raining.', words: ['because', 'although', 'unless'] },
  { sentence: '___ it was cold, Sam wore shorts.', words: ['Although', 'Because', 'If'] },
  { sentence: 'You can have dessert ___ you eat your dinner.', words: ['if', 'although', 'because'] },
  { sentence: 'Wash your hands ___ you eat.', words: ['before', 'although', 'because'] },
  { sentence: 'I read a book ___ I waited for the bus.', words: ['while', 'unless', 'although'] },
  { sentence: 'The dog barked ___ the mail carrier came.', words: ['when', 'although', 'unless'] },
  { sentence: 'We cannot play outside ___ the rain stops.', words: ['until', 'because', 'although'] },
  { sentence: '___ she was tired, Mia finished her homework.', words: ['Although', 'Because', 'Until'] },
  { sentence: 'Ben smiled ___ he got a gold star.', words: ['because', 'although', 'unless'] },
  { sentence: 'Bring an umbrella ___ it rains.', words: ['in case', 'although', 'until'] },
  { sentence: '___ the bell rang, everyone ran outside.', words: ['When', 'Unless', 'Although'] },
  { sentence: 'I will not go ___ you come with me.', words: ['unless', 'because', 'since'] },
  { sentence: 'The plants grew tall ___ we watered them every day.', words: ['because', 'although', 'unless'] },
  { sentence: 'Stay close to me ___ we are in the store.', words: ['while', 'unless', 'although'] },
];
