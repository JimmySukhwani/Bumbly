// Vocabulary content, written for Bumbly.

/** Pre-K and K: sort pictures into groups. */
export const GROUPS: { name: string; one: string; items: [string, string][] }[] = [
  {
    name: 'animals',
    one: 'an animal',
    items: [['dog', '🐶'], ['cat', '🐱'], ['pig', '🐷'], ['cow', '🐄'], ['horse', '🐴'], ['lion', '🦁'], ['frog', '🐸'], ['fish', '🐟'], ['bird', '🐦'], ['elephant', '🐘']],
  },
  {
    name: 'fruits',
    one: 'a fruit',
    items: [['apple', '🍎'], ['banana', '🍌'], ['grapes', '🍇'], ['strawberry', '🍓'], ['peach', '🍑'], ['lemon', '🍋'], ['watermelon', '🍉'], ['pineapple', '🍍'], ['cherries', '🍒']],
  },
  {
    name: 'things that go',
    one: 'something that goes',
    items: [['car', '🚗'], ['bus', '🚌'], ['bike', '🚲'], ['train', '🚆'], ['plane', '✈️'], ['truck', '🚚'], ['rocket', '🚀'], ['helicopter', '🚁'], ['boat', '🚤']],
  },
  {
    name: 'things you wear',
    one: 'something you wear',
    items: [['shirt', '👕'], ['socks', '🧦'], ['cap', '🧢'], ['coat', '🧥'], ['dress', '👗'], ['jeans', '👖'], ['mittens', '🧤'], ['shoe', '👟'], ['hat', '🎩']],
  },
  {
    name: 'vegetables',
    one: 'a vegetable',
    items: [['carrot', '🥕'], ['corn', '🌽'], ['broccoli', '🥦'], ['potato', '🥔'], ['cucumber', '🥒']],
  },
];

/** K: words with two meanings. Each sense has a picture and a sentence that points to it. */
export const TWO_MEANINGS: { word: string; senses: [[string, string, string], [string, string, string]] }[] = [
  { word: 'bat', senses: [['🦇', 'an animal that flies at night', 'The bat hung upside down in the cave.'], ['🏏', 'a stick to hit a ball', 'She hit the ball with the bat.']] },
  { word: 'bow', senses: [['🎀', 'a ribbon tied in loops', 'Mia tied a bow in her hair.'], ['🏹', 'used to shoot arrows', 'The archer pulled back the bow.']] },
  { word: 'mouse', senses: [['🐭', 'a small animal', 'The mouse ate a piece of cheese.'], ['🖱️', 'a tool for a computer', 'Click the mouse to start the game.']] },
  { word: 'glasses', senses: [['👓', 'something that helps you see', 'Grandpa puts on his glasses to read.'], ['🥛', 'cups for drinks', 'Pour milk into the glasses.']] },
  { word: 'wave', senses: [['🌊', 'moving water in the ocean', 'A big wave splashed on the sand.'], ['👋', 'moving your hand to say hi', 'Give a wave to your friend.']] },
  { word: 'watch', senses: [['⌚', 'a clock you wear', 'Dad looked at his watch to see the time.'], ['👀', 'to look at something', 'We like to watch the birds.']] },
  { word: 'letter', senses: [['✉️', 'a note you mail', 'I mailed a letter to Grandma.'], ['🔤', 'a part of the ABCs', 'B is the second letter.']] },
  { word: 'ring', senses: [['💍', 'jewelry for your finger', 'She wore a shiny ring on her finger.'], ['🔔', 'the sound a bell makes', 'Listen to the bell ring!']] },
  { word: 'bark', senses: [['🐕', 'the sound a dog makes', 'Our dog will bark at the mail carrier.'], ['🌳', 'the outside of a tree', 'The tree bark felt rough.']] },
  { word: 'palm', senses: [['🌴', 'a tall tree with big leaves', 'A palm tree grew on the beach.'], ['🤚', 'the inside of your hand', 'Hold the bug in your palm.']] },
  { word: 'kid', senses: [['🧒', 'a child', 'The kid ran across the playground.'], ['🐐', 'a baby goat', 'The kid followed its mother goat.']] },
  { word: 'saw', senses: [['🪚', 'a tool to cut wood', 'Dad used a saw to cut the board.'], ['👀', 'looked at something', 'I saw a rainbow after the rain.']] },
  { word: 'light', senses: [['💡', 'something that helps you see', 'Turn on the light, please.'], ['🪶', 'not heavy', 'The feather is very light.']] },
  { word: 'bill', senses: [['🦆', 'a bird’s beak', 'The duck has a flat bill.'], ['💵', 'paper money', 'I paid with a five-dollar bill.']] },
];

/** Grade 1 synonyms (same) and antonyms (opposite). */
export const SYNONYMS: [string, string][] = [
  ['big', 'large'], ['small', 'little'], ['happy', 'glad'], ['fast', 'quick'], ['start', 'begin'], ['road', 'street'],
  ['smart', 'clever'], ['yell', 'shout'], ['mad', 'angry'], ['scared', 'afraid'], ['sick', 'ill'], ['gift', 'present'],
  ['rock', 'stone'], ['easy', 'simple'], ['end', 'finish'], ['pretty', 'lovely'], ['jump', 'leap'], ['look', 'see'],
];
export const ANTONYMS: [string, string][] = [
  ['hot', 'cold'], ['big', 'small'], ['up', 'down'], ['fast', 'slow'], ['happy', 'sad'], ['open', 'closed'], ['day', 'night'],
  ['wet', 'dry'], ['full', 'empty'], ['old', 'new'], ['hard', 'soft'], ['in', 'out'], ['top', 'bottom'], ['loud', 'quiet'],
  ['light', 'dark'], ['win', 'lose'], ['push', 'pull'], ['early', 'late'],
];

/** Shades of meaning: from a little to a lot. */
export const SHADES: Record<'g1' | 'g3', { quality: string; words: [string, string, string] }[]> = {
  g1: [
    { quality: 'heat', words: ['warm', 'hot', 'boiling'] },
    { quality: 'how loud you talk', words: ['whisper', 'talk', 'shout'] },
    { quality: 'how fast you move', words: ['walk', 'jog', 'sprint'] },
    { quality: 'feeling happy', words: ['glad', 'happy', 'thrilled'] },
    { quality: 'how cold it is', words: ['cool', 'cold', 'freezing'] },
    { quality: 'how big something is', words: ['big', 'huge', 'gigantic'] },
    { quality: 'feeling angry', words: ['grumpy', 'mad', 'furious'] },
    { quality: 'eating', words: ['nibble', 'eat', 'gobble'] },
  ],
  g3: [
    { quality: 'feeling tired', words: ['sleepy', 'tired', 'exhausted'] },
    { quality: 'feeling scared', words: ['nervous', 'scared', 'terrified'] },
    { quality: 'how wet something is', words: ['damp', 'wet', 'soaked'] },
    { quality: 'feeling angry', words: ['annoyed', 'angry', 'furious'] },
    { quality: 'how cold it is', words: ['chilly', 'cold', 'freezing'] },
    { quality: 'feeling happy', words: ['pleased', 'happy', 'overjoyed'] },
    { quality: 'liking something', words: ['like', 'love', 'adore'] },
    { quality: 'how small something is', words: ['small', 'tiny', 'microscopic'] },
    { quality: 'how smart someone is', words: ['bright', 'smart', 'brilliant'] },
    { quality: 'how dirty something is', words: ['dusty', 'dirty', 'filthy'] },
  ],
};

/** Prefixes and suffixes: what each adds to the base word. */
export const AFFIX_MEANING: Record<string, (root: string) => string> = {
  un: (r) => `not ${r}`,
  unv: (r) => `the opposite of ${r}`,
  re: (r) => `${r} again`,
  ful: (r) => `full of ${r}`,
  less: (r) => `without ${r}`,
  er: (r) => `someone who ${/(ch|sh|s|x)$/.test(r) ? `${r}es` : `${r}s`}`,
  ly: (r) => `in a ${r} way`,
};
export const AFFIX_TIP: Record<string, string> = {
  un: 'un- means not.',
  unv: 'un- can mean the opposite.',
  re: 're- means again.',
  ful: '-ful means full of.',
  less: '-less means without.',
  er: '-er can mean a person who does something.',
  ly: '-ly means in a certain way.',
};

/** Words built from a base and a prefix or suffix. */
export const AFFIXED: { word: string; root: string; affix: keyof typeof AFFIX_MEANING }[] = [
  { word: 'unhappy', root: 'happy', affix: 'un' },
  { word: 'unkind', root: 'kind', affix: 'un' },
  { word: 'unfair', root: 'fair', affix: 'un' },
  { word: 'unsafe', root: 'safe', affix: 'un' },
  { word: 'unlock', root: 'lock', affix: 'unv' },
  { word: 'untie', root: 'tie', affix: 'unv' },
  { word: 'unpack', root: 'pack', affix: 'unv' },
  { word: 'redo', root: 'do', affix: 're' },
  { word: 'reread', root: 'read', affix: 're' },
  { word: 'retell', root: 'tell', affix: 're' },
  { word: 'refill', root: 'fill', affix: 're' },
  { word: 'rebuild', root: 'build', affix: 're' },
  { word: 'repaint', root: 'paint', affix: 're' },
  { word: 'helpful', root: 'help', affix: 'ful' },
  { word: 'careful', root: 'care', affix: 'ful' },
  { word: 'hopeful', root: 'hope', affix: 'ful' },
  { word: 'colorful', root: 'color', affix: 'ful' },
  { word: 'joyful', root: 'joy', affix: 'ful' },
  { word: 'fearless', root: 'fear', affix: 'less' },
  { word: 'careless', root: 'care', affix: 'less' },
  { word: 'hopeless', root: 'hope', affix: 'less' },
  { word: 'helpless', root: 'help', affix: 'less' },
  { word: 'painless', root: 'pain', affix: 'less' },
  { word: 'teacher', root: 'teach', affix: 'er' },
  { word: 'player', root: 'play', affix: 'er' },
  { word: 'painter', root: 'paint', affix: 'er' },
  { word: 'singer', root: 'sing', affix: 'er' },
  { word: 'farmer', root: 'farm', affix: 'er' },
  { word: 'slowly', root: 'slow', affix: 'ly' },
  { word: 'quickly', root: 'quick', affix: 'ly' },
  { word: 'loudly', root: 'loud', affix: 'ly' },
  { word: 'softly', root: 'soft', affix: 'ly' },
];

/** Context clues: the hard word in **bold**, the right meaning first, and the clue words. */
export const CONTEXT: Record<'g2' | 'g3', { sentence: string; word: string; meanings: [string, string, string]; clue: string }[]> = {
  g2: [
    { sentence: 'The soup was so **scalding** that Mia had to wait for it to cool down.', word: 'scalding', meanings: ['very hot', 'very cold', 'very salty'], clue: 'wait for it to cool down' },
    { sentence: 'The puppy was so **drowsy** that it fell asleep on my lap.', word: 'drowsy', meanings: ['sleepy', 'hungry', 'angry'], clue: 'fell asleep' },
    { sentence: 'Ben was **famished** after soccer, so he ate two sandwiches.', word: 'famished', meanings: ['very hungry', 'very tired', 'very happy'], clue: 'ate two sandwiches' },
    { sentence: 'The crumb was **enormous** next to the tiny ant.', word: 'enormous', meanings: ['very big', 'very small', 'very soft'], clue: 'next to the tiny ant' },
    { sentence: 'The room was so **cluttered** that I could not find my shoes.', word: 'cluttered', meanings: ['messy', 'clean', 'dark'], clue: 'could not find my shoes' },
    { sentence: 'Mom was **delighted** when we cleaned the kitchen without being asked.', word: 'delighted', meanings: ['very pleased', 'very upset', 'very sleepy'], clue: 'we cleaned the kitchen without being asked' },
    { sentence: 'The path was so **narrow** that we had to walk one at a time.', word: 'narrow', meanings: ['not wide', 'not long', 'not wet'], clue: 'walk one at a time' },
    { sentence: 'Zoe was **timid** on the first day and hid behind her dad.', word: 'timid', meanings: ['shy', 'silly', 'loud'], clue: 'hid behind her dad' },
    { sentence: 'The glass is **fragile**, so carry it carefully or it will break.', word: 'fragile', meanings: ['easy to break', 'very heavy', 'very shiny'], clue: 'or it will break' },
    { sentence: 'We had to shout because the music was **deafening**.', word: 'deafening', meanings: ['very loud', 'very slow', 'very quiet'], clue: 'We had to shout' },
    { sentence: 'Leo was **furious** when his brother knocked over his block tower.', word: 'furious', meanings: ['very angry', 'very calm', 'very funny'], clue: 'knocked over his block tower' },
    { sentence: 'The lemonade was so **sour** that my face scrunched up.', word: 'sour', meanings: ['sharp and tart', 'sweet and sugary', 'warm and spicy'], clue: 'my face scrunched up' },
  ],
  g3: [
    { sentence: 'The hikers were **weary** after climbing the steep mountain all day.', word: 'weary', meanings: ['very tired', 'very excited', 'very lost'], clue: 'climbing the steep mountain all day' },
    { sentence: 'The **ancient** castle was built more than eight hundred years ago.', word: 'ancient', meanings: ['very old', 'very tall', 'very new'], clue: 'more than eight hundred years ago' },
    { sentence: 'Mia was **reluctant** to jump into the cold pool, so she stood at the edge for a long time.', word: 'reluctant', meanings: ['not wanting to', 'in a big hurry', 'very proud'], clue: 'stood at the edge for a long time' },
    { sentence: 'The desert is so **arid** that it hardly ever rains there.', word: 'arid', meanings: ['very dry', 'very windy', 'very crowded'], clue: 'it hardly ever rains' },
    { sentence: 'After the storm, the river was so **murky** that we couldn’t see the bottom.', word: 'murky', meanings: ['dark and cloudy', 'fast and loud', 'warm and calm'], clue: 'couldn’t see the bottom' },
    { sentence: 'The magic trick **baffled** the crowd; nobody could figure out how it worked.', word: 'baffled', meanings: ['confused', 'scared', 'bored'], clue: 'nobody could figure out how it worked' },
    { sentence: 'Grandpa is **frugal**; he saves every penny and never wastes food.', word: 'frugal', meanings: ['careful with money', 'very generous', 'always late'], clue: 'saves every penny' },
    { sentence: 'The **curious** kitten peeked into every box in the house.', word: 'curious', meanings: ['eager to find out', 'afraid of things', 'very sleepy'], clue: 'peeked into every box' },
    { sentence: 'After months of practice, the team **triumphed** and took home the trophy.', word: 'triumphed', meanings: ['won', 'lost', 'quit'], clue: 'took home the trophy' },
    { sentence: 'The thunder was so **ferocious** that the windows shook.', word: 'ferocious', meanings: ['fierce and strong', 'soft and gentle', 'far away'], clue: 'the windows shook' },
    { sentence: 'Sam was **elated** when he found out he made the team.', word: 'elated', meanings: ['very happy', 'very nervous', 'very bored'], clue: 'he made the team' },
    { sentence: 'The directions were so **vague** that no one knew what to do.', word: 'vague', meanings: ['not clear', 'very long', 'very funny'], clue: 'no one knew what to do' },
  ],
};

/** Grade 3 homophones: the blank takes the first word. */
export const HOMOPHONES: { sentence: string; words: string[] }[] = [
  { sentence: 'I can ___ the birds singing.', words: ['hear', 'here'] },
  { sentence: 'Come over ___ and sit with me.', words: ['here', 'hear'] },
  { sentence: 'I ___ two pancakes for breakfast.', words: ['ate', 'eight'] },
  { sentence: 'A spider has ___ legs.', words: ['eight', 'ate'] },
  { sentence: 'We swam in the ___.', words: ['sea', 'see'] },
  { sentence: 'Can you ___ the moon tonight?', words: ['see', 'sea'] },
  { sentence: 'Please ___ your name on the paper.', words: ['write', 'right'] },
  { sentence: 'Turn ___ at the corner.', words: ['right', 'write'] },
  { sentence: 'The wind ___ my hat away.', words: ['blew', 'blue'] },
  { sentence: 'The sky is bright ___ today.', words: ['blue', 'blew'] },
  { sentence: 'I need a new ___ of shoes.', words: ['pair', 'pear'] },
  { sentence: 'I ate a juicy green ___.', words: ['pear', 'pair'] },
  { sentence: 'Our team ___ the game!', words: ['won', 'one'] },
  { sentence: 'I have ___ little sister.', words: ['one', 'won'] },
  { sentence: 'We ate ___ much cake.', words: ['too', 'two', 'to'] },
  { sentence: 'I have ___ cats and a dog.', words: ['two', 'too', 'to'] },
  { sentence: 'We walked ___ the store.', words: ['to', 'two', 'too'] },
  { sentence: 'The ___ is shining.', words: ['sun', 'son'] },
  { sentence: 'Their ___ is five years old.', words: ['son', 'sun'] },
  { sentence: 'We will ___ a book at the store.', words: ['buy', 'by'] },
  { sentence: 'The cat sat ___ the window.', words: ['by', 'buy'] },
  { sentence: 'Mix the ___ and eggs to bake a cake.', words: ['flour', 'flower'] },
  { sentence: 'A pretty ___ grew in the garden.', words: ['flower', 'flour'] },
  { sentence: 'The ___ rode a white horse into battle.', words: ['knight', 'night'] },
  { sentence: 'The stars shine at ___.', words: ['night', 'knight'] },
];

export const HOMOPHONE_MEANING: Record<string, string> = {
  hear: 'with your ears',
  here: 'this place',
  ate: 'did eat',
  eight: 'the number 8',
  sea: 'the big salty ocean',
  see: 'with your eyes',
  write: 'put words on paper',
  right: 'a direction, or correct',
  blew: 'did blow',
  blue: 'a color',
  pair: 'two of something',
  pear: 'a fruit',
  won: 'came in first',
  one: 'the number 1',
  too: 'also, or more than enough',
  two: 'the number 2',
  to: 'toward',
  sun: 'the star in our sky',
  son: 'a boy in a family',
  buy: 'pay for',
  by: 'next to',
  flour: 'powder for baking',
  flower: 'a plant that blooms',
  knight: 'a soldier from long ago',
  night: 'when it is dark',
};

/** Grade 2 syllable types, with one-syllable example words. */
export const SYLLABLE_TYPES: { type: string; tip: string; words: string[] }[] = [
  { type: 'closed', tip: 'A closed syllable ends with a consonant, so the vowel is short, like in', words: ['cat', 'dog', 'fish', 'ship', 'frog', 'duck', 'bus'] },
  { type: 'open', tip: 'An open syllable ends with a vowel, so the vowel says its name, like in', words: ['go', 'me', 'hi', 'she', 'we', 'no', 'be', 'so', 'he'] },
  { type: 'silent e', tip: 'A silent e syllable ends in e, and the e makes the vowel say its name, like in', words: ['cake', 'kite', 'bone', 'cube', 'rose', 'bike', 'snake'] },
  { type: 'vowel team', tip: 'A vowel team syllable has two vowels together making one sound, like in', words: ['rain', 'tree', 'boat', 'leaf', 'soap', 'moon', 'seed'] },
  { type: 'r-controlled', tip: 'In an r-controlled syllable, the r changes the vowel sound, like in', words: ['car', 'bird', 'corn', 'star', 'shirt', 'fork', 'girl'] },
];

/** Grade 3 long words, split into syllables. */
export const LONG_WORDS: { w: string; emoji?: string; chunks: string[] }[] = [
  { w: 'butterfly', emoji: '🦋', chunks: ['but', 'ter', 'fly'] },
  { w: 'elephant', emoji: '🐘', chunks: ['el', 'e', 'phant'] },
  { w: 'dinosaur', emoji: '🦕', chunks: ['di', 'no', 'saur'] },
  { w: 'banana', emoji: '🍌', chunks: ['ba', 'nan', 'a'] },
  { w: 'tomato', emoji: '🍅', chunks: ['to', 'ma', 'to'] },
  { w: 'potato', emoji: '🥔', chunks: ['po', 'ta', 'to'] },
  { w: 'umbrella', emoji: '☂️', chunks: ['um', 'brel', 'la'] },
  { w: 'octopus', emoji: '🐙', chunks: ['oc', 'to', 'pus'] },
  { w: 'kangaroo', emoji: '🦘', chunks: ['kan', 'ga', 'roo'] },
  { w: 'basketball', emoji: '🏀', chunks: ['bas', 'ket', 'ball'] },
  { w: 'strawberry', emoji: '🍓', chunks: ['straw', 'ber', 'ry'] },
  { w: 'volcano', emoji: '🌋', chunks: ['vol', 'ca', 'no'] },
  { w: 'watermelon', emoji: '🍉', chunks: ['wa', 'ter', 'mel', 'on'] },
  { w: 'helicopter', emoji: '🚁', chunks: ['hel', 'i', 'cop', 'ter'] },
  { w: 'fantastic', chunks: ['fan', 'tas', 'tic'] },
  { w: 'understand', chunks: ['un', 'der', 'stand'] },
  { w: 'important', chunks: ['im', 'por', 'tant'] },
  { w: 'remember', chunks: ['re', 'mem', 'ber'] },
  { w: 'yesterday', chunks: ['yes', 'ter', 'day'] },
  { w: 'together', chunks: ['to', 'geth', 'er'] },
];
