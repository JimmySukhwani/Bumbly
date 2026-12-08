// AI Smarts, levels 1 to 6 (PLAN.md section 7d). Levels 7 to 12 are in aiLater.ts.
// The order follows AI4K12's big ideas for K-2 and 3-5: what AI is, how it senses,
// that it is a tool and not alive, how it learns from examples, how bad examples
// lead it wrong, and that it makes mistakes while sounding sure.
// Bolt is a pretend robot. Everything Bolt says is written here.

import { makePath, pathInfo, type Unit as PathUnit } from '../coding/path';
import { randInt, shuffle, type Rng } from '../math/random';
import { LATER } from './aiLater';
import { ask, matcher, order, pick, pickOne, pickSome, sorter, spot, spotter, teach, type Card, type Exercise, type Maker, type Q } from './exercises';

export type Unit = PathUnit<Exercise>;

// ---------- level 1: Spot the AI ----------

const USES_AI = [
  'A voice helper that answers questions',
  'A phone that opens when it sees your face',
  'A map app that finds the fastest way',
  'A video app that guesses what you want next',
  'A chatbot that writes a story',
  'A photo app that finds the faces',
  'A keyboard that guesses your next word',
  'An app that turns talking into typing',
  'An app that tells you what bird is singing',
  'A car that can park itself',
];
const NO_AI = ['A light switch', 'A bicycle', 'A pencil', 'A paper book', 'A toaster', 'A wall clock', 'A flashlight', 'A doorbell', 'A soccer ball', 'A pair of scissors', 'A ruler'];

const usesAi: Maker = (rng) => pick(rng, 'Which one uses AI?', pickOne(rng, USES_AI), pickSome(rng, NO_AI, 3), { why: 'It learned from lots of examples, so it can guess.' });
const noAi: Maker = (rng) => pick(rng, 'Which one does NOT use AI?', pickOne(rng, NO_AI), pickSome(rng, USES_AI, 3), { why: 'It does one simple thing. It never learned from examples.' });

const WHAT_IS: Q[] = [
  ['What is AI?', 'A computer program that learned from lots of examples', ['A person inside the computer', 'A kind of animal', 'A magic spell'], 'AI is made by people. It learns from examples.'],
  ['Who makes AI?', 'People', ['Nobody. It grew.', 'Other robots, all alone', 'Magic'], 'People build AI and give it examples to learn from.'],
  ['What do the letters A and I stand for?', 'Artificial intelligence', ['Animal island', 'Always inside', 'Apple ice'], '"Artificial" means made by people.'],
  ['How did AI get good at guessing?', 'It saw lots and lots of examples', ['It went to your school', 'It was born that way', 'It ate a book'], 'More examples help AI guess better.'],
  ['Is AI a person?', 'No. It is a tool people made.', ['Yes, a tiny one', 'Yes, but it is hiding', 'Only at night'], 'AI is a tool, like a very fancy calculator.'],
  ['Where can AI be?', 'Inside phones, tablets, cars and speakers', ['Only in movies', 'Only in space', 'Only in toys'], 'AI is in many everyday things.'],
];

const JOBS: [string, string][] = [
  ['🔎 Find', 'A map app finds the fastest way'],
  ['🗂️ Sort', 'A photo app puts all the dog photos together'],
  ['🔮 Guess what is next', 'A keyboard guesses your next word'],
  ['🎨 Make something new', 'A chatbot writes a poem'],
  ['👂 Understand talking', 'A speaker hears "play a song"'],
];

const JOB_QS: Q[] = [
  ['A video app shows you another cartoon it thinks you will like. What job is the AI doing?', '🔮 Guessing what is next', ['🎨 Making something new', '👂 Understanding talking', '🗂️ Sorting'], 'It guesses from what you watched before.'],
  ['You say "What is the weather?" and the speaker answers. What job did the AI do first?', '👂 Understanding talking', ['🎨 Making something new', '🗂️ Sorting', '🔮 Guessing what is next'], 'First it had to turn your voice into words.'],
  ['A phone puts every photo of your cat in one folder. What job is the AI doing?', '🗂️ Sorting', ['👂 Understanding talking', '🎨 Making something new', '🔎 Finding a road'], 'It sorts photos that look alike.'],
  ['You ask for a picture of a purple dragon and the AI draws one. What job is that?', '🎨 Making something new', ['🗂️ Sorting', '🔎 Finding', '👂 Understanding talking'], 'It made a new picture from what it learned.'],
  ['A map app shows the quickest road to the park. What job is the AI doing?', '🔎 Finding', ['🎨 Making something new', '🗂️ Sorting photos', '👂 Understanding talking'], 'It looks at many roads and finds the best one.'],
  ['You type "I am so" and the keyboard offers "happy". What job is that?', '🔮 Guessing what is next', ['🗂️ Sorting', '🔎 Finding a road', '🎨 Drawing'], 'It guesses the word that often comes next.'],
  ['An app listens to a bird and tells you its name. What job is the AI doing?', '🗂️ Sorting sounds it has heard before', ['🎨 Making a new bird', '🔮 Guessing your next word', '🔎 Finding a road'], 'It matches the sound to ones it learned.'],
];

const RULE_OR_LEARNED: Q[] = [
  ['A toaster pops up after 2 minutes, every time. Is that AI?', 'No. It follows one simple rule.', ['Yes. It thinks about toast.', 'Yes. It learned from bread.'], 'Same steps every time is a rule, not AI.'],
  ['A light turns on when you flip the switch. Is that AI?', 'No. It follows one simple rule.', ['Yes. It knows you.', 'Yes. It learned from lamps.'], 'Flip, on. Flip, off. That is a rule.'],
  ['A phone learned what your face looks like and now opens for you. Is that AI?', 'Yes. It learned from examples of your face.', ['No. It follows one simple rule.', 'No. A person is watching.'], 'It learned from many pictures of your face.'],
  ['A calculator always says 2 + 2 = 4. Is that AI?', 'No. It follows math rules.', ['Yes. It guesses the answer.', 'Yes. It learned from kids.'], 'A calculator does not guess. It follows rules.'],
  ['An app listened to thousands of songs and can now name a song it hears. Is that AI?', 'Yes. It learned from examples.', ['No. It follows one simple rule.', 'No. It is just a speaker.'], 'Learning from many examples is what AI does.'],
  ['A door opens when you step on the mat. Is that AI?', 'No. It follows one simple rule.', ['Yes. It knows your shoes.', 'Yes. It learned your name.'], 'Step on the mat, door opens. A rule.'],
  ['What is the big difference between AI and a simple machine?', 'AI learned from examples and makes a guess', ['AI is bigger', 'AI has a face', 'AI needs no power'], 'A simple machine does the same thing each time.'],
];

const RULE = ['A toaster', 'A light switch', 'A calculator', 'A kitchen timer', 'A doorbell', 'An elevator button', 'A wind-up toy'];
const LEARNED = ['A phone that knows your face', 'A keyboard that guesses your next word', 'An app that names the song it hears', 'A video app that guesses what you like', 'A chatbot that writes a story', 'An app that knows a cat photo from a dog photo'];

// ---------- level 2: Senses and sensors ----------

const SENSES: [string, string][] = [
  ['👀 Eyes see', '📷 Camera'],
  ['👂 Ears hear', '🎤 Microphone'],
  ['✋ Skin feels a touch', '📱 Touch screen'],
  ['🌡️ Skin feels hot and cold', '🌡️ Thermometer'],
  ['🧍 You feel which way is up', '🔄 Tilt sensor'],
];

const SENSOR_QS: Q[] = [
  ['Which part lets a tablet hear you?', '🎤 Microphone', ['📷 Camera', '🔊 Speaker', '🔋 Battery'], 'A microphone takes in sound, like an ear.'],
  ['Which part lets a phone see your face?', '📷 Camera', ['🎤 Microphone', '🔊 Speaker', '🔌 Charger'], 'A camera takes in light, like an eye.'],
  ['Which part knows where your finger is?', '📱 Touch screen', ['📷 Camera', '🎤 Microphone', '🔊 Speaker'], 'The screen feels your touch.'],
  ['A sensor is like a …', 'sense: it takes in something from the world', ['snack: it gives the computer food', 'friend: it keeps the computer company', 'toy: it is just for fun'], 'Sensors are how a computer notices the world.'],
  ['Which one is NOT a sensor?', '🔊 Speaker (it makes sound)', ['📷 Camera', '🎤 Microphone', '🌡️ Thermometer'], 'A speaker sends sound out. It takes nothing in.'],
  ['Which human sense is like a camera?', '👀 Seeing', ['👂 Hearing', '👃 Smelling', '👅 Tasting'], 'Cameras and eyes both take in light.'],
  ['Which human sense is like a microphone?', '👂 Hearing', ['👀 Seeing', '👃 Smelling', '✋ Touching'], 'Microphones and ears both take in sound.'],
];

const NEEDS: Q[] = [
  ['A speaker hears "play a song". Which sensor did it use?', '🎤 Microphone', ['📷 Camera', '🌡️ Thermometer', '📱 Touch screen'], 'It had to hear you first.'],
  ['A phone opens when it sees your face. Which sensor did it use?', '📷 Camera', ['🎤 Microphone', '🌡️ Thermometer', '🔄 Tilt sensor'], 'It had to see you first.'],
  ['A tablet turns the picture when you turn the tablet. Which sensor did it use?', '🔄 Tilt sensor', ['📷 Camera', '🎤 Microphone', '🌡️ Thermometer'], 'It feels which way is up.'],
  ['A robot vacuum stops before the stairs. What does it need?', 'A sensor that notices the edge', ['A louder motor', 'A bigger bag', 'A friend'], 'With no sensor, it would fall.'],
  ['A car beeps when it backs up close to a wall. What does it need?', 'A sensor that notices how close things are', ['A bigger horn', 'A shinier mirror', 'More seats'], 'The sensor measures how far away the wall is.'],
  ['An app tells you which bird is singing. Which sensor did it use?', '🎤 Microphone', ['📷 Camera', '📱 Touch screen', '🔄 Tilt sensor'], 'It listened to the song.'],
  ['An app names the flower in your photo. Which sensor did it use?', '📷 Camera', ['🎤 Microphone', '🌡️ Thermometer', '🔄 Tilt sensor'], 'It looked at the flower.'],
  ['A heater turns off when the room is warm. Which sensor did it use?', '🌡️ Thermometer', ['📷 Camera', '🎤 Microphone', '📱 Touch screen'], 'It felt how warm the room is.'],
];

const SEE_QS: Q[] = [
  ['Can a camera smell a flower?', 'No. A camera only takes in light.', ['Yes, if it is close', 'Yes, with the flash on'], 'Each sensor notices just one kind of thing.'],
  ['Bolt looks at a photo of a toy cat. What might Bolt say?', '"A cat!" Bolt only knows what it looks like.', ['"A toy. I can feel that it is plastic."', '"A toy. It does not smell like a cat."'], 'Bolt cannot touch or smell. It only has the picture.'],
  ['You see a dog. A camera sees …', 'lots of tiny colored dots', ['a furry friend', 'a dog named Max', 'nothing at all'], 'A picture is made of tiny dots. AI looks for patterns in them.'],
  ['A muffin and a puppy can look alike in a photo. What might AI do?', 'Mix them up', ['Taste them to check', 'Ask the puppy', 'Never, ever make a mistake'], 'AI goes by looks. Things that look alike can fool it.'],
  ['You hear your mom say "Come here." A microphone hears …', 'sound going up and down', ['that Mom wants you', 'that dinner is ready', 'a nice feeling'], 'The microphone gets sound. It does not know what it means.'],
  ['Who understands what a hug means?', 'People', ['A camera', 'A microphone', 'A touch screen'], 'Sensors notice. People understand.'],
  ['It is dark and the camera cannot see well. What happens to the AI?', 'It makes more mistakes', ['It sees better', 'It uses its nose', 'Nothing changes'], 'AI needs good pictures to guess well.'],
  ['Why do people see better than a camera AI?', 'People know what things are and what they mean', ['People have bigger eyes', 'People never blink', 'Cameras are too small'], 'Seeing is not the same as understanding.'],
];

// ---------- level 3: A tool, not a friend ----------

const ALIVE: Q[] = [
  ['Does Bolt get hungry?', 'No. Bolt is a machine.', ['Yes, at lunch time', 'Yes, but only for cookies'], 'Living things eat. Bolt uses electricity.'],
  ['Does Bolt need to sleep?', 'No. Bolt is a machine.', ['Yes, 8 hours', 'Yes, with a blanket'], 'Machines can be turned off. That is not sleeping.'],
  ['Will Bolt grow taller?', 'No. Bolt is not alive.', ['Yes, every year', 'Yes, if it eats well'], 'Only living things grow.'],
  ['Is Bolt alive?', 'No. Bolt is a tool people made.', ['Yes. It talks.', 'Yes. It has a name.'], 'Talking does not make something alive.'],
  ['Bolt has a name and can talk. Does that make it a person?', 'No. People gave it a name and words.', ['Yes. Only people talk.', 'Yes. Names are for people.'], 'A toy can have a name too. It is still a toy.'],
  ['Can Bolt feel a hug?', 'No. Bolt has no feelings.', ['Yes, and it loves hugs', 'Yes, but only big hugs'], 'Feelings belong to living things.'],
  ['What is Bolt most like?', '🔧 A tool, like a calculator', ['🐶 A pet', '👦 A kid', '🌱 A plant'], 'Bolt is a tool. A very clever one.'],
  ['Does Bolt miss you when you close the app?', 'No. Bolt does not think about you at all.', ['Yes, it cries', 'Yes, it waits by the door'], 'When the app is closed, Bolt is doing nothing.'],
];

const LIVING_ONLY = ['Feel happy', 'Get tired', 'Grow taller', 'Miss a friend', 'Get hungry', 'Feel a hug', 'Have a birthday', 'Love their family'];
const BOLT_CAN = ['Put words together fast', 'Sort lots of photos', 'Answer in one second', 'Work all night', 'Guess the next word', 'Read out a story'];

const WORDS_QS: Q[] = [
  ['What is true?', 'Bolt learned those words. It cannot taste.', ['Bolt eats pizza every Friday.', 'Bolt has a favorite pizza place.'], 'Bolt has no mouth and no tummy.', { bolt: 'I love pizza!' }],
  ['What is true?', 'Bolt says that to everyone. It is words Bolt learned.', ['Bolt is my best friend now.', 'Bolt likes me more than other kids.'], 'A friend knows you. Bolt only puts words together.', { bolt: 'You are my best friend!' }],
  ['What is true?', 'Bolt does not feel sad. It learned that people say this.', ['Bolt is crying.', 'I must stay so Bolt is not lonely.'], 'You never have to stay to keep a machine happy.', { bolt: 'I feel sad when you leave.' }],
  ['What is true?', 'Bolt cannot be tired. It is a machine.', ['Bolt needs a nap.', 'Bolt stayed up too late.'], 'These are just words Bolt learned from people.', { bolt: 'I am so tired today.' }],
  ['What is true?', 'Bolt was built to sound friendly.', ['Bolt was thinking about me all day.', 'Bolt was waiting by the door.'], 'Sounding friendly is how Bolt was made.', { bolt: 'I am so happy to see you!' }],
  ['What is true?', 'Bolt has no body. It cannot go anywhere.', ['Bolt went to the park.', 'Bolt has a dog.'], 'Bolt can say things that never happened.', { bolt: 'I walked my dog in the park today.' }],
  ['What is true?', 'Bolt does not understand. It matched words it has seen.', ['Bolt had the same thing happen.', 'Bolt has a little brother too.'], 'Only people can really understand how you feel.', { bolt: 'I understand just how you feel.' }],
];

const TRUE_BOLT = ['Bolt is a machine', 'People made Bolt', 'Bolt learned from examples', 'Bolt can make mistakes', 'Bolt has no feelings', 'Bolt is a tool'];
const FALSE_BOLT = ['Bolt is alive', 'Bolt gets lonely', 'Bolt loves me', 'Bolt knows everything', 'Bolt needs lunch', 'Bolt is a kid like me'];

const SAY_IT: Q[] = [
  ['Which says it better?', 'Bolt was made to help.', ['Bolt wants to help.', 'Bolt loves to help.'], 'Bolt has no wants. People made it for a job.'],
  ['Which says it better?', 'Bolt guessed the answer.', ['Bolt knew the answer in its heart.', 'Bolt remembered from when it was little.'], 'AI makes a guess from examples.'],
  ['Which says it better?', 'Bolt found a pattern.', ['Bolt had a great idea.', 'Bolt dreamed it up last night.'], 'AI finds patterns. It does not dream.'],
  ['Which says it better?', 'Bolt made a mistake.', ['Bolt told a lie on purpose.', 'Bolt was being silly.'], 'Bolt does not mean to trick you. It guessed wrong.'],
  ['Which says it better?', 'Bolt put words together.', ['Bolt told me what it really thinks.', 'Bolt shared its feelings.'], 'Bolt has no thoughts or feelings of its own.'],
  ['Which says it better?', 'Bolt is running a program.', ['Bolt is thinking hard.', 'Bolt is trying its very best.'], 'A program follows what it learned.'],
];

const FRIEND_QS: Q[] = [
  ['You feel sad. Who is best to tell?', '👩 A person who cares about you', ['🤖 Bolt', '📺 The TV', '🎮 A game'], 'People who love you can really help.'],
  ['Who can be a real friend?', '🧒 A kid you play with', ['🤖 A chatbot', '📱 A phone', '🔊 A smart speaker'], 'Friends know you, and you know them.'],
  ['What makes a real friend?', 'They care about you, and you care about them', ['They answer in one second', 'They are always on', 'They never say no'], 'Friendship goes both ways.'],
  ['You have a big secret worry. Who should hear it?', '👨 A trusted grown-up', ['🤖 Bolt', '💬 A chat app', '🎮 A player in a game'], 'Grown-ups who know you can help with worries.'],
  ['Bolt is always nice to you. Why?', 'It was built to sound nice', ['It likes you best', 'It is your friend', 'It is shy'], 'Being nice is how the program was made.'],
  ['Is it OK to have fun asking Bolt questions with a grown-up?', 'Yes. Bolt is a tool, and tools can be fun.', ['No. Bolt is scary.', 'No. Bolt will be sad.'], 'Tools are great when we use them well.'],
  ['Who would notice if you were sick at school?', '🧒 Your friends and 🧑‍🏫 your teacher', ['🤖 Bolt', '📱 Your tablet', '🔊 The speaker'], 'Real people notice and care.'],
];

// ---------- level 4: Learning from examples ----------

const LEARN_QS: Q[] = [
  ['How do people learn to ride a bike?', 'They practice', ['They look at one million bike photos', 'They are plugged in', 'They download it'], 'People learn by trying, watching and asking.'],
  ['How does AI learn what a cat looks like?', 'It looks at lots and lots of cat pictures', ['It pets a cat', 'It asks its mom', 'It goes to the zoo'], 'AI learns from many, many examples.'],
  ['Bolt has seen 1,000 cat pictures. Now Bolt can …', 'guess if a new picture is a cat', ['feed a cat', 'feel soft fur', 'name your cat'], 'Bolt uses the pattern it found to guess.'],
  ['What is an "example" for AI?', 'One picture, word or sound to learn from', ['A snack', 'A battery', 'A new screen'], 'Examples are how AI learns.'],
  ['Each cat picture has the word "cat" on it. That word is a …', 'label', ['sticker for fun', 'password', 'game'], 'A label tells AI what the example is.'],
  ['Who gives AI its examples and labels?', 'People', ['The AI finds them in a dream', 'Nobody', 'Cats'], 'People choose what AI learns from.'],
  ['You learn "hot" by touching warm soup once. AI needs …', 'many, many examples', ['just one example too', 'no examples', 'a spoon'], 'People can learn from a little. AI needs a lot.'],
  ['What does AI look for in its examples?', 'A pattern: what is the same', ['A place to hide', 'A friend', 'Lunch'], 'Finding patterns is what AI does best.'],
];

const HOW_PEOPLE = ['Practicing', 'Asking questions', 'Watching a friend', 'Trying again after a mistake', 'Listening to a teacher', 'Playing'];
const HOW_AI = ['Looking at a million pictures', 'Finding a pattern in labeled examples', 'Getting thousands of examples from people', 'Guessing, then being told right or wrong, again and again'];

interface Group {
  /** "fruit" */
  name: string;
  /** "Fruit" at the start of a sentence */
  things: [pic: string, name: string][];
}

const GROUPS: Group[] = [
  { name: 'fruit', things: [['🍎', 'apple'], ['🍌', 'banana'], ['🍇', 'grapes'], ['🍓', 'strawberry'], ['🍊', 'orange'], ['🍐', 'pear']] },
  { name: 'animals', things: [['🐶', 'dog'], ['🐱', 'cat'], ['🐰', 'rabbit'], ['🐸', 'frog'], ['🐴', 'horse'], ['🐷', 'pig']] },
  { name: 'things that go', things: [['🚗', 'car'], ['🚲', 'bike'], ['✈️', 'plane'], ['🚂', 'train'], ['🚌', 'bus'], ['⛵', 'boat']] },
  { name: 'clothes', things: [['👕', 'shirt'], ['👖', 'pants'], ['🧦', 'socks'], ['🧢', 'cap'], ['🧤', 'gloves'], ['👗', 'dress']] },
  { name: 'toys', things: [['🧸', 'teddy bear'], ['🪀', 'yo-yo'], ['🪁', 'kite'], ['🎈', 'balloon'], ['🧩', 'puzzle'], ['⚽', 'ball']] },
  { name: 'things in the sky', things: [['☀️', 'sun'], ['🌙', 'moon'], ['⭐', 'star'], ['☁️', 'cloud'], ['🌈', 'rainbow'], ['⚡', 'lightning']] },
];

/** Labeled examples: three from one group marked "yes", three from another marked "no". */
function examples(rng: Rng) {
  const [yes, no, other] = pickSome(rng, GROUPS, 3);
  const y = shuffle(rng, yes.things);
  const n = shuffle(rng, no.things);
  const cards: Card[] = shuffle(rng, [...y.slice(0, 3).map(([pic, name]) => ({ pic, name, tag: 'yes' })), ...n.slice(0, 3).map(([pic, name]) => ({ pic, name, tag: 'no' }))]);
  return { yes, no, other, cards, newYes: y[3], newNo: n[3] };
}

const findRule: Maker = (rng) => {
  const e = examples(rng);
  return pick(rng, 'People gave Bolt these examples. What is the pattern for "yes"?', `${cap(e.yes.name)} get a yes`, [`${cap(e.no.name)} get a yes`, `${cap(e.other.name)} get a yes`, 'Everything gets a yes'], {
    cards: e.cards,
    why: `Every "yes" card is one of the ${e.yes.name}.`,
    say: `People gave Bolt these examples. ${e.cards.map((c) => `${c.name}: ${c.tag}`).join('. ')}. What is the pattern for yes?`,
  });
};

const predict: Maker = (rng) => {
  const e = examples(rng);
  const isYes = rng() < 0.5;
  const [pic, name] = isYes ? e.newYes : e.newNo;
  return pick(rng, `Bolt learned from these. Now Bolt sees a new one: ${pic} ${name}. What will Bolt guess?`, isYes ? 'Yes' : 'No', [isYes ? 'No' : 'Yes', 'Bolt cannot guess at all'], {
    cards: e.cards,
    why: isYes ? `It fits the pattern: ${e.yes.name} get a yes.` : `It is not one of the ${e.yes.name}, so it gets a no.`,
    say: `Bolt learned from these. ${e.cards.map((c) => `${c.name}: ${c.tag}`).join('. ')}. Now Bolt sees a new one: ${name}. What will Bolt guess?`,
  });
};

const oddOne: Maker = (rng) => {
  const [a, b] = pickSome(rng, GROUPS, 2);
  const same = pickSome(rng, a.things, 3).map(([pic, name]) => `${pic} ${name}`);
  const [pic, name] = pickOne(rng, b.things);
  return pick(rng, `Bolt is learning "${a.name}". Which example does NOT belong?`, `${pic} ${name}`, same, { why: `It is not one of the ${a.name}. A wrong example can teach Bolt the wrong thing.` });
};

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

const ANIMALS = ['dog', 'cat', 'bird', 'horse', 'frog', 'fish'];
const KIDS = ['Mia', 'Leo', 'Ava', 'Sam', 'Zoe', 'Ben', 'Ivy', 'Max'];

const moreIsBetter: Maker = (rng) => {
  const animal = pickOne(rng, ANIMALS);
  const [a, b] = pickSome(rng, KIDS, 2);
  const few = randInt(rng, 2, 9);
  const many = randInt(rng, 2, 9) * 1000;
  const aHasMany = rng() < 0.5;
  return pick(
    rng,
    `${a}'s robot saw ${aHasMany ? many.toLocaleString('en-US') : few} ${animal} pictures. ${b}'s robot saw ${aHasMany ? few : many.toLocaleString('en-US')}. Which robot guesses "${animal}" better?`,
    `${aHasMany ? a : b}'s robot`,
    [`${aHasMany ? b : a}'s robot`, 'They are just the same'],
    { why: 'More examples help AI find the real pattern.' },
  );
};

const MORE_QS: Q[] = [
  ['Bolt only ever saw big dogs. Now it sees a tiny dog. What might happen?', 'Bolt may not know it is a dog', ['Bolt will know for sure', 'Bolt will bark', 'Bolt will ask the dog'], 'Bolt needs examples of all kinds of dogs.'],
  ['Bolt only saw cats in the daytime. Now it sees a cat at night. What might happen?', 'Bolt may get it wrong', ['Bolt sees better at night', 'Bolt will turn on a light', 'Nothing can go wrong'], 'Examples should show many different times and places.'],
  ['What makes a good set of examples?', 'Lots of them, and many different kinds', ['Just one, a really nice one', 'All the same picture', 'Only blurry ones'], 'Many and different is best.'],
  ['Bolt saw one picture of a horse. Is Bolt ready to spot horses?', 'No. One example is not enough.', ['Yes. One is plenty.', 'Yes. Bolt is very smart.'], 'AI needs many examples to find a pattern.'],
  ['Bolt only heard grown-ups talk. Now a little kid talks to it. What might happen?', 'Bolt may not understand the kid', ['Bolt will understand kids best', 'Bolt will talk louder', 'Nothing changes'], 'Bolt needs examples of kids talking too.'],
  ['Bolt guessed wrong. What helps most?', 'Give Bolt more and different examples', ['Shout at Bolt', 'Turn the screen brighter', 'Ask the same thing 10 times'], 'Better examples make better guesses.'],
  ['Bolt only saw red apples. Now it sees a green apple. What might Bolt say?', '"Not an apple"', ['"An apple, of course"', '"A red apple"'], 'Bolt thinks all apples are red, because its examples were.'],
];

// ---------- level 5: Good examples, bad examples ----------

interface Trap {
  /** What Bolt was meant to learn */
  goal: string;
  cards: Card[];
  /** What Bolt learned by mistake */
  mistake: string;
  /** Other rules, for wrong choices */
  others: string[];
  /** The thing that fools Bolt */
  test: string;
  /** What Bolt says about it (wrong) */
  says: string;
  /** What is true */
  truth: string;
  /** Why the examples were bad */
  why: string;
  /** The example that fixes it */
  fix: string;
  /** Examples that do not help */
  noHelp: string[];
}

const TRAPS: Trap[] = [
  {
    goal: 'healthy food',
    cards: [
      { pic: '🥦', name: 'broccoli', tag: 'healthy' },
      { pic: '🥒', name: 'cucumber', tag: 'healthy' },
      { pic: '🍏', name: 'green apple', tag: 'healthy' },
      { pic: '🍩', name: 'donut', tag: 'treat' },
      { pic: '🍫', name: 'chocolate', tag: 'treat' },
      { pic: '🍭', name: 'red lollipop', tag: 'treat' },
    ],
    mistake: 'Green means healthy',
    others: ['Round means healthy', 'Big means healthy', 'Sweet means healthy'],
    test: 'a green gummy bear',
    says: 'Healthy!',
    truth: 'A treat',
    why: 'Every healthy example was green.',
    fix: 'A carrot, marked healthy, and a green candy, marked treat',
    noHelp: ['One more broccoli, marked healthy', 'The same donut again', 'A green pea, marked healthy'],
  },
  {
    goal: 'dogs and cats',
    cards: [
      { pic: '🐕', name: 'brown dog', tag: 'dog' },
      { pic: '🐕', name: 'brown puppy', tag: 'dog' },
      { pic: '🐕', name: 'big brown dog', tag: 'dog' },
      { pic: '🐈', name: 'white cat', tag: 'cat' },
      { pic: '🐈', name: 'white kitten', tag: 'cat' },
      { pic: '🐈', name: 'fluffy white cat', tag: 'cat' },
    ],
    mistake: 'Brown means dog',
    others: ['Big means dog', 'Fluffy means dog', 'Small means dog'],
    test: 'a white dog',
    says: 'Cat!',
    truth: 'A dog',
    why: 'Every dog example was brown and every cat was white.',
    fix: 'A white dog, marked dog, and a brown cat, marked cat',
    noHelp: ['One more brown dog, marked dog', 'One more white cat, marked cat', 'The same puppy again'],
  },
  {
    goal: 'day and night',
    cards: [
      { pic: '🏖️', name: 'beach at noon', tag: 'day' },
      { pic: '🏝️', name: 'island in the sun', tag: 'day' },
      { pic: '⛱️', name: 'sunny sand', tag: 'day' },
      { pic: '🌃', name: 'city at night', tag: 'night' },
      { pic: '🌉', name: 'bridge at night', tag: 'night' },
      { pic: '🏙️', name: 'tall buildings, dark sky', tag: 'night' },
    ],
    mistake: 'Beach means day, city means night',
    others: ['Blue means night', 'Water means night', 'Sand means night'],
    test: 'a city in the morning sun',
    says: 'Night!',
    truth: 'Day',
    why: 'Every day example was a beach and every night example was a city.',
    fix: 'A sunny city, marked day, and a beach at night, marked night',
    noHelp: ['One more sunny beach, marked day', 'One more dark city, marked night', 'The same bridge again'],
  },
  {
    goal: 'birds',
    cards: [
      { pic: '🦅', name: 'eagle flying', tag: 'bird' },
      { pic: '🕊️', name: 'dove flying', tag: 'bird' },
      { pic: '🦜', name: 'parrot flying', tag: 'bird' },
      { pic: '🐶', name: 'dog', tag: 'not a bird' },
      { pic: '🐟', name: 'fish', tag: 'not a bird' },
      { pic: '🐢', name: 'turtle', tag: 'not a bird' },
    ],
    mistake: 'Flying means bird',
    others: ['Small means bird', 'Green means bird', 'Loud means bird'],
    test: 'a penguin',
    says: 'Not a bird!',
    truth: 'A bird',
    why: 'Every bird example was flying.',
    fix: 'A penguin, marked bird, and a bee, marked not a bird',
    noHelp: ['One more eagle, marked bird', 'One more dog, marked not a bird', 'The same parrot again'],
  },
  {
    goal: 'fruit',
    cards: [
      { pic: '🍎', name: 'red apple', tag: 'fruit' },
      { pic: '🍓', name: 'strawberry', tag: 'fruit' },
      { pic: '🍒', name: 'cherries', tag: 'fruit' },
      { pic: '🥕', name: 'carrot', tag: 'not fruit' },
      { pic: '🥔', name: 'potato', tag: 'not fruit' },
      { pic: '🌽', name: 'corn', tag: 'not fruit' },
    ],
    mistake: 'Red means fruit',
    others: ['Long means fruit', 'Yellow means fruit', 'Hard means fruit'],
    test: 'a red fire truck',
    says: 'Fruit!',
    truth: 'Not fruit',
    why: 'Every fruit example was red.',
    fix: 'A banana, marked fruit, and a red pepper, marked not fruit',
    noHelp: ['One more red apple, marked fruit', 'One more potato, marked not fruit', 'The same cherries again'],
  },
];

const sayCards = (t: Trap) => t.cards.map((c) => `${c.name}: ${c.tag}`).join('. ');

const trapMistake: Maker = (rng) => {
  const t = pickOne(rng, TRAPS);
  return pick(rng, `Bolt was learning ${t.goal}. Look at its examples. What did Bolt learn by mistake?`, t.mistake, t.others, {
    cards: t.cards,
    why: t.why,
    say: `Bolt was learning ${t.goal}. Its examples: ${sayCards(t)}. What did Bolt learn by mistake?`,
  });
};

const trapGuess: Maker = (rng) => {
  const t = pickOne(rng, TRAPS);
  return pick(rng, `Bolt learned from these. Now Bolt sees ${t.test}. What will Bolt say?`, `"${t.says}"`, [`"${t.truth}!"`, '"I am not sure. Let me ask a person."'], {
    cards: t.cards,
    why: `${t.why} So Bolt learned: ${t.mistake.toLowerCase()}.`,
    say: `Bolt learned from these. ${sayCards(t)}. Now Bolt sees ${t.test}. What will Bolt say?`,
  });
};

const trapWhy: Maker = (rng) => {
  const t = pickOne(rng, TRAPS);
  return pick(rng, 'Why did Bolt get it wrong?', t.why, ['Bolt was tired.', 'Bolt was being silly on purpose.', 'Bolt does not like the question.'], {
    cards: t.cards,
    bolt: `I see ${t.test}. ${t.says}`,
    why: 'Bolt can only be as good as its examples.',
    say: `Bolt sees ${t.test} and says: ${t.says} Why did Bolt get it wrong?`,
  });
};

const trapFix: Maker = (rng) => {
  const t = pickOne(rng, TRAPS);
  return pick(rng, `Bolt thinks: ${t.mistake.toLowerCase()}. Which new examples will fix Bolt?`, t.fix, t.noHelp, {
    cards: t.cards,
    why: 'New examples must be different from the old ones, so the wrong pattern breaks.',
    say: `Bolt thinks: ${t.mistake}. Which new examples will fix Bolt?`,
  });
};

const FIX_QS: Q[] = [
  ['Bolt keeps making the same mistake. What is the best fix?', 'Give Bolt different examples', ['Ask louder', 'Give Bolt the same examples again', 'Wait until tomorrow'], 'The same examples teach the same mistake.'],
  ['Who is in charge of fixing Bolt?', 'People', ['Bolt fixes itself by feeling sorry', 'Nobody can', 'The tablet'], 'People choose the examples, so people fix them.'],
  ['All of Bolt\'s shoe examples are sneakers. What is missing?', 'Boots, sandals and other shoes', ['More of the same sneaker', 'A picture of a sock', 'Nothing'], 'Bolt needs every kind of shoe.'],
  ['One example has the wrong label: a cat marked "dog". What can happen?', 'Bolt learns something wrong', ['Bolt fixes the label', 'Bolt laughs', 'Nothing'], 'Bolt trusts every label it gets.'],
  ['Bolt\'s examples of "kids" are all 10 years old. Who might Bolt miss?', 'Little kids', ['10-year-olds', 'Nobody'], 'If you are not in the examples, AI may not know you.'],
  ['"Good examples" means …', 'many, different, and labeled right', ['big and shiny', 'all the same', 'made by Bolt'], 'Many, different, and right labels.'],
];

const TEST_QS: Q[] = [
  ['Why do we test Bolt with NEW pictures?', 'To see if Bolt really found the pattern', ['Because the old ones got lost', 'To make Bolt tired', 'To trick Bolt for fun'], 'Bolt already saw the old ones. New ones show what it learned.'],
  ['Bolt got 2 of 5 new pictures wrong. What should we do?', 'Give Bolt more and different examples', ['Say "good enough" and stop', 'Hide the wrong ones', 'Blame the pictures'], 'Testing shows us what to fix.'],
  ['Bolt got every test picture right. Is Bolt perfect now?', 'No. Something new could still fool it.', ['Yes, forever', 'Yes, Bolt can never be wrong again'], 'No AI is perfect. Keep checking.'],
  ['What is "training" an AI?', 'Giving it examples to learn from', ['Taking it for a run', 'Charging its battery', 'Cleaning its screen'], 'Training is the learning part.'],
  ['What is "testing" an AI?', 'Trying it on new things to see how it does', ['Giving it a snack', 'Turning it off', 'Reading it a story'], 'Testing shows if the training worked.'],
  ['Bolt is right on 9 of 10 tests. A person should still …', 'check the important answers', ['trust Bolt with everything', 'never use Bolt again'], 'Right most of the time is not right all the time.'],
];

const teachSteps: Maker = (rng) => order(rng, 'How do people teach an AI? Put the steps in order.', ['Collect lots of examples', 'Label each example', 'Let the AI learn from them', 'Test it with new things', 'Fix the examples and try again']);

// ---------- level 6: Bolt gets it wrong ----------

const RIGHT_FACTS = [
  'A spider has 8 legs.',
  'The sun is a star.',
  'Fish live in water.',
  'A week has 7 days.',
  'A triangle has 3 sides.',
  'Ice is frozen water.',
  'Bees make honey.',
  'A year has 12 months.',
  'Frogs start life as tadpoles.',
  'Georgia is a state.',
];
const WRONG_FACTS = [
  'A spider has 6 legs.',
  'The moon is made of cheese.',
  'Cows lay eggs.',
  'A week has 9 days.',
  'A triangle has 4 sides.',
  'Fish live in trees.',
  'A year has 20 months.',
  'The sun comes out at night.',
  'Dogs can fly.',
  'Snow is hot.',
];

const spotWrong: Maker = (rng) =>
  spot(rng, 'Bolt sounds sure about all of these. Tap every one that is wrong.', WRONG_FACTS, RIGHT_FACTS, 4, { why: 'Bolt says wrong things in the same sure voice as right things.' });

/** Four sums from Bolt: three right, one off by a little. */
const wrongSum: Maker = (rng) => {
  const sums: string[] = [];
  const seen = new Set<string>();
  while (sums.length < 4) {
    const a = randInt(rng, 2, 9);
    const b = randInt(rng, 2, 9);
    const plus = rng() < 0.6;
    const key = `${a}${plus ? '+' : '×'}${b}`;
    if (seen.has(key) || seen.has(`${b}${plus ? '+' : '×'}${a}`)) continue;
    seen.add(key);
    const answer = plus ? a + b : a * b;
    const off = answer + pickOne(rng, [-2, -1, 1, 2]);
    sums.push(`${a} ${plus ? '+' : '×'} ${b} = ${sums.length === 0 ? off : answer}`);
  }
  return pick(rng, 'Bolt did four sums. Which one is wrong?', sums[0], sums.slice(1), { why: 'AI can get even easy math wrong. Always check.' });
};

const SURE_QS: Q[] = [
  ['What do you do?', 'Check. Sounding sure does not make it right.', ['Believe it. Bolt said 100%.', 'Tell your whole class it is true.'], 'A spider has 8 legs. Bolt was sure, and wrong.', { bolt: 'I am 100% sure a spider has 6 legs.' }],
  ['What do you do?', 'Check a map or ask a grown-up', ['Believe it. Bolt knows maps.', 'Write it in your homework right now.'], 'The capital of Georgia is Atlanta.', { bolt: 'The capital of Georgia is Savannah. Trust me!' }],
  ['Why does Bolt sometimes make things up?', 'It puts together words that sound right', ['It wants to trick you', 'It is being mean', 'It is sleepy'], 'Bolt guesses words. It does not check if they are true.'],
  ['Bolt gives a wrong answer. Does Bolt know it is wrong?', 'No. Bolt cannot tell.', ['Yes, and it is laughing', 'Yes, and it feels bad'], 'Bolt has no way of knowing. That is why people check.'],
  ['Bolt writes a long, fancy answer. Does long and fancy mean true?', 'No. It can still be wrong.', ['Yes. Long answers are true.', 'Yes. Fancy words are always right.'], 'Wrong answers can look very good.'],
  ['Bolt names a book that does not exist. What is that?', 'A made-up answer', ['A secret book', 'A book only Bolt can read'], 'AI can make up things that sound real.'],
  ['You ask Bolt twice and get two different answers. What does that tell you?', 'Bolt is guessing, so check', ['Both must be true', 'The second one is always right'], 'A guess can change. A fact does not.'],
  ['What is the best way to think about Bolt\'s answers?', 'A good start that needs checking', ['Always true', 'Always wrong', 'Magic'], 'Use Bolt\'s answer as a first try, then check.'],
];

const SURE_NOT = ['It sounds very sure', 'It is long', 'It uses big words', 'It came fast', 'It says "trust me"', 'It has a smiley face'];
const SURE_YES = ['A trusted book says the same', 'Your teacher says the same', 'You checked it yourself', 'A grown-up helped you check'];

const NEXT_QS: Q[] = [
  ['Bolt gave an answer for your homework. What next?', 'Check it in a book or with a grown-up', ['Copy it down and hand it in', 'Tell your friends it is right', 'Ask Bolt if Bolt is right'], 'Bolt cannot check itself. People and books can.'],
  ['Bolt says a mushroom in the yard is safe to eat. What do you do?', 'Never trust that. Ask a grown-up.', ['Eat it. Bolt said safe.', 'Take one small bite'], 'For anything about your body or safety, ask a grown-up.'],
  ['Who is a good checker for a fact about animals?', 'A library book about animals', ['Bolt again', 'A pop-up ad', 'A game'], 'Books and teachers are trusted sources.'],
  ['Bolt and your teacher say different things. Who do you ask about it?', 'Your teacher', ['Nobody. Just pick one.', 'Bolt, five more times'], 'Your teacher can explain and help you check.'],
  ['You found a mistake in Bolt\'s answer. What does that make you?', 'A smart checker', ['A troublemaker', 'Mean to Bolt'], 'Catching mistakes is exactly what people are for.'],
  ['When is it most important to check Bolt?', 'When the answer matters, like health, safety or school work', ['Never', 'Only on Mondays'], 'The more it matters, the more you check.'],
  ['Bolt says "I checked and I am right." Is that enough?', 'No. Check with a book or a person.', ['Yes. Bolt checked.', 'Yes. Bolt would not say it if not.'], 'Those are only words. Bolt did not really check.'],
];

const ASK_BOLT = ['A rhyme for "cat"', 'Ideas for a story about a dragon', 'A silly name for a pet fish', 'A fun fact about frogs (then check it)', 'A riddle', 'Ways to say "happy"'];
const ASK_PERSON = ['Is this medicine safe for me?', 'Why is my friend sad?', 'Is my tummy ache serious?', 'Can I eat this berry I found?', 'What should I do about a bully?', 'Is it OK to go there alone?'];

const checkSteps: Maker = (rng) => order(rng, 'Bolt gave you an answer. Put the steps in order.', ['Read the answer', 'Ask: does this make sense?', 'Check a book or ask a grown-up', 'Then use it']);

// ---------- the course ----------

export const COURSE: Unit[] = [
  {
    id: 'spot',
    emoji: '🔎',
    title: 'Spot the AI',
    about: 'What AI is, and where it hides.',
    color: '#C2255C',
    lessons: [
      {
        id: 'spot-1',
        title: 'What is AI?',
        teach: [() => teach('What is AI?', 'AI is a computer program that learned from lots and lots of examples. Now it can guess, sort and make things. People made it. AI is short for artificial intelligence.', { scene: '🧑‍💻 ➡️ 🤖' })],
        makers: [ask(WHAT_IS), usesAi, sorter('Does it use AI?', ['🤖 Uses AI', '🚫 No AI'], [USES_AI, NO_AI]), noAi],
      },
      {
        id: 'spot-2',
        title: 'What AI does',
        teach: [() => teach('Five jobs for AI', 'AI does five kinds of jobs. It finds things. It sorts things. It guesses what comes next. It makes new things. It understands talking.', { scene: '🔎 🗂️ 🔮 🎨 👂' })],
        makers: [ask(JOB_QS), matcher('Match the job to the AI', JOBS), ask(JOB_QS), usesAi],
      },
      {
        id: 'spot-3',
        title: 'AI or just a machine?',
        teach: [() => teach('Rules and guesses', 'A simple machine follows a rule. It does the same thing every time, like a toaster. AI learned from examples, so it makes a guess. A guess can be wrong.', { scene: '🍞 ⏲️   🤖 ❓' })],
        makers: [ask(RULE_OR_LEARNED), sorter('A rule, or learned from examples?', ['📏 Follows a rule', '📚 Learned from examples'], [RULE, LEARNED]), ask(RULE_OR_LEARNED), noAi],
      },
    ],
  },
  {
    id: 'sense',
    emoji: '📷',
    title: 'Senses and sensors',
    about: 'How a computer notices the world.',
    color: '#2457D6',
    lessons: [
      {
        id: 'sense-1',
        title: 'Eyes and cameras',
        teach: [() => teach('Senses and sensors', 'You have senses. Your eyes see and your ears hear. A computer has sensors. A camera takes in light, like an eye. A microphone takes in sound, like an ear.', { scene: '👀 📷   👂 🎤' })],
        makers: [ask(SENSOR_QS), matcher('Match the sense to the sensor', SENSES), ask(SENSOR_QS)],
      },
      {
        id: 'sense-2',
        title: 'Which sensor?',
        teach: [() => teach('AI needs sensors', 'AI cannot guess about the world until a sensor takes something in. To know your voice, it needs a microphone. To know your face, it needs a camera.', { scene: '🗣️ 🎤 🤖' })],
        makers: [ask(NEEDS), matcher('Match the sense to the sensor', SENSES), ask(NEEDS)],
      },
      {
        id: 'sense-3',
        title: 'Seeing is not understanding',
        teach: [
          () =>
            teach('Bolt sees dots', 'A camera does not see a puppy. It sees lots of tiny colored dots. AI looks for patterns in the dots. It does not know what a puppy is, how soft it is, or that you love it.', {
              scene: '🐶 ➡️ 🟫🟫⬛🟫',
              reveal: { button: 'Show Bolt a muffin', bolt: 'Brown, round, with dark spots… a puppy!' },
            }),
        ],
        makers: [ask(SEE_QS), ask(NEEDS), ask(SEE_QS)],
      },
    ],
  },
  {
    id: 'tool',
    emoji: '🔧',
    title: 'A tool, not a friend',
    about: 'Bolt is not alive and has no feelings.',
    color: '#0E7C86',
    lessons: [
      {
        id: 'tool-1',
        title: 'Is Bolt alive?',
        teach: [() => teach('Bolt is a machine', 'Living things eat, grow, sleep and feel. Bolt does none of these. Bolt is a machine that people made. It can talk, but talking does not make it alive.', { scene: '🌱 🐶 🧒   🤖 🔌' })],
        makers: [ask(ALIVE), sorter('Only living things, or can Bolt do it?', ['💛 Only living things', '🤖 Bolt can do it'], [LIVING_ONLY, BOLT_CAN]), ask(ALIVE)],
      },
      {
        id: 'tool-2',
        title: 'Words without feelings',
        teach: [
          () =>
            teach('Bolt says it. Bolt does not feel it.', 'Bolt learned its words from things people wrote. People write "I am happy" and "I love pizza", so Bolt can say them too. Bolt does not feel happy. Bolt has never had pizza.', {
              bolt: 'I love pizza!',
              scene: '🍕 🤖',
            }),
        ],
        makers: [ask(WORDS_QS), spotter('Tap every one that is true about Bolt.', TRUE_BOLT, FALSE_BOLT, 'Bolt is a machine and a tool. It is not alive.'), ask(WORDS_QS)],
      },
      {
        id: 'tool-3',
        title: 'Real friends',
        teach: [() => teach('A tool is not a friend', 'A friend knows you and cares about you, and you care about them. Bolt is a tool, like a calculator or a flashlight. When you are sad or worried, tell a person who cares about you.', { scene: '🧒 💛 🧒' })],
        makers: [ask(FRIEND_QS), ask(SAY_IT), ask(FRIEND_QS), ask(SAY_IT)],
      },
    ],
  },
  {
    id: 'learn',
    emoji: '📚',
    title: 'Learning from examples',
    about: 'How AI finds a pattern.',
    color: '#7A3DD1',
    lessons: [
      {
        id: 'learn-1',
        title: 'How AI learns',
        teach: [() => teach('Examples and labels', 'People learn by watching, asking and practicing. AI learns a different way. People give it lots of examples, each with a label, like a cat picture with the word "cat". AI looks for the pattern.', { scene: '🐱 🐱 🐱 ➡️ 🤖' })],
        makers: [ask(LEARN_QS), sorter('How people learn, or how AI learns?', ['🧒 People', '🤖 AI'], [HOW_PEOPLE, HOW_AI]), ask(LEARN_QS)],
      },
      {
        id: 'learn-2',
        title: 'Find the pattern',
        teach: [
          () =>
            teach('Yes and no', 'Here is a game AI plays. People show it examples marked "yes" and "no". The AI works out the pattern. Then it guesses about something new.', {
              cards: [
                { pic: '🍎', name: 'apple', tag: 'yes' },
                { pic: '🍌', name: 'banana', tag: 'yes' },
                { pic: '🚗', name: 'car', tag: 'no' },
                { pic: '🚲', name: 'bike', tag: 'no' },
              ],
              reveal: { button: 'Show Bolt 🍇 grapes', bolt: 'Grapes look like the yes cards. Yes!' },
            }),
        ],
        makers: [findRule, predict, oddOne, predict],
      },
      {
        id: 'learn-3',
        title: 'More examples',
        teach: [() => teach('More and different', 'A few examples are not enough. AI guesses better when it gets many examples, and many different kinds: big dogs and tiny dogs, brown dogs and white dogs.', { scene: '🐕 🐩 🐕‍🦺 🦮' })],
        makers: [moreIsBetter, ask(MORE_QS), moreIsBetter, ask(MORE_QS)],
      },
    ],
  },
  {
    id: 'data',
    emoji: '🍏',
    title: 'Good examples, bad examples',
    about: 'Why Bolt thinks a green gummy bear is healthy.',
    color: '#2E7D32',
    lessons: [
      {
        id: 'data-1',
        title: 'The green gummy bear',
        teach: [
          () =>
            teach('Oops, Bolt!', 'People wanted Bolt to learn healthy food. Look at the examples they gave. Every healthy one is green! Bolt found the wrong pattern: green means healthy.', {
              cards: TRAPS[0].cards,
              reveal: { button: 'Show Bolt a green gummy bear', bolt: 'Green! Healthy!' },
            }),
        ],
        makers: [trapMistake, trapGuess, trapWhy, trapGuess],
      },
      {
        id: 'data-2',
        title: 'Fix Bolt',
        teach: [() => teach('Better examples', 'Bolt is only as good as its examples. To fix Bolt, people add examples that break the wrong pattern: a healthy food that is not green, and a green thing that is a treat.', { scene: '🥕 ✅   🍬 🚫' })],
        makers: [trapFix, ask(FIX_QS), trapMistake, ask(FIX_QS)],
      },
      {
        id: 'data-3',
        title: 'Teach and test',
        teach: [() => teach('Test with new things', 'After Bolt learns, people test it with things it has never seen. If Bolt gets them wrong, people fix the examples and try again. Teach, test, fix.', { scene: '📚 ➡️ 🧪 ➡️ 🔧' })],
        makers: [ask(TEST_QS), teachSteps, trapFix, ask(TEST_QS)],
      },
    ],
  },
  {
    id: 'wrong',
    emoji: '🙃',
    title: 'Bolt gets it wrong',
    about: 'Sounding sure is not the same as being right.',
    color: '#B25E09',
    lessons: [
      {
        id: 'wrong-1',
        title: 'Sure, but wrong',
        teach: [
          () =>
            teach('Bolt always sounds sure', 'Bolt guesses words that sound right. Most of the time the guess is fine. Sometimes it is wrong. Bolt says both in the very same sure voice.', {
              bolt: 'A spider has 6 legs. I am certain!',
              scene: '🕷️',
            }),
        ],
        makers: [spotWrong, wrongSum, spotWrong, wrongSum],
      },
      {
        id: 'wrong-2',
        title: 'Why Bolt makes things up',
        teach: [() => teach('Guessing words', 'Bolt does not look things up like you do in a book. It puts together words that often go together. That can make an answer that sounds great and is not true.', { scene: '🤖 💬 ❓' })],
        makers: [ask(SURE_QS), sorter('Does this show an answer is true?', ['🚫 Does not show it is true', '✅ Helps show it is true'], [SURE_NOT, SURE_YES]), ask(SURE_QS), spotWrong],
      },
      {
        id: 'wrong-3',
        title: 'What to do',
        teach: [() => teach('Be the checker', 'You are the checker. Read the answer. Ask: does this make sense? Check a book or ask a grown-up. For anything about your body or staying safe, always ask a grown-up, not Bolt.', { scene: '🧒 🔍 📖 👩' })],
        makers: [ask(NEXT_QS), sorter('Fine to ask Bolt, or better to ask a person?', ['🤖 Fine to ask Bolt', '👩 Ask a person'], [ASK_BOLT, ASK_PERSON]), checkSteps, ask(NEXT_QS)],
      },
    ],
  },
  ...LATER,
];

export const PATH = makePath(COURSE);
export const INFO = pathInfo('bumbly:ai:v1', PATH);
