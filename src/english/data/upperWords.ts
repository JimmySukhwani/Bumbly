// Grade 4–5 word study banks: roots, affixes, context clues, homographs,
// figurative language, analogies and shades of meaning.
// Every item is written fresh for Bumbly. The FIRST option is the right one.

import type { BankItem } from './bank45';

export const WORD_BANKS: Record<string, BankItem[]> = {
  // Grade 4: Greek and Latin roots
  'roots-4': [
    {
      q: 'What does the root port mean in transport and portable?',
      options: ['carry', 'see', 'write', 'hear'],
      hint: 'Think of a porter at a hotel who moves your bags.',
    },
    {
      sentence: 'We talked to Grandma on the **telephone**.',
      q: 'What does **telephone** mean, using its parts tele (far) and phon (sound)?',
      options: [
        'a tool that sends sound far away',
        'a tool that takes pictures',
        'a tool that writes letters',
        'a tool that makes things look bigger',
      ],
      hint: 'Put the two meanings together: far + sound.',
    },
    {
      q: 'What does the root therm mean in thermometer and thermos?',
      options: ['heat', 'earth', 'light', 'life'],
      hint: 'A thermometer tells you how warm or cold something is.',
    },
    {
      q: 'What does the root rupt mean in erupt and interrupt?',
      options: ['break', 'look', 'say', 'build'],
      hint: 'When a volcano erupts, the top of the mountain bursts open.',
    },
    {
      q: 'What does the root struct mean in construct and structure?',
      options: ['build', 'hear', 'carry', 'light'],
      hint: 'Think of a construction crew putting up a new house.',
    },
    {
      q: 'What does the root spect mean in inspect and spectator?',
      options: ['look', 'speak', 'break', 'write'],
      hint: 'A spectator at a game watches the players.',
    },
    {
      q: 'What does the root dict mean in predict and dictionary?',
      options: ['say', 'build', 'carry', 'see'],
      hint: 'When you predict, you tell what will happen before it does.',
    },
    {
      q: 'What does the root aud mean in audience and audio?',
      options: ['hear', 'see', 'write', 'break'],
      hint: 'An audience at a concert uses their ears.',
    },
    {
      q: 'What does the root vis mean in visible and vision?',
      options: ['see', 'hear', 'carry', 'say'],
      hint: 'Your vision is checked with an eye chart.',
    },
    {
      q: 'What does the root scrib or script mean in describe and manuscript?',
      options: ['write', 'look', 'heat', 'life'],
      hint: 'Long ago, a scribe copied books by hand with a pen.',
    },
    {
      sentence: 'Our **biology** class studied frogs and plants.',
      q: 'What does **biology** mean, using bio (life) and logy (study of)?',
      options: [
        'the study of living things',
        'the study of rocks',
        'the study of stars',
        'the study of numbers',
      ],
      hint: 'Put the two parts together: life + study of.',
    },
    {
      sentence: 'Use the **microscope** to see the tiny cells.',
      q: 'What does micro mean in **microscope**?',
      options: ['very small', 'very hot', 'far away', 'light'],
      hint: 'Think about what you look at with this tool: things too tiny for your eyes alone.',
    },
  ],

  // Grade 4: prefixes and suffixes and what they mean
  'affix-meaning-4': [
    {
      q: 'What does **misread** mean?',
      options: ['read wrongly', 'read again', 'not read', 'read before'],
      hint: 'The prefix mis- is also in misspell and mistake.',
    },
    {
      q: 'What does **reheat** mean?',
      options: ['heat again', 'not heat', 'heat before', 'heat wrongly'],
      hint: 'Re- is the prefix in redo and rewrite.',
    },
    {
      q: 'What does **unlocked** mean?',
      options: ['not locked', 'locked again', 'locked before', 'full of locks'],
      hint: 'Un- often flips a word to its opposite, like unhappy.',
    },
    {
      q: 'What does **disagree** mean?',
      options: ['not agree', 'agree again', 'agree before', 'agree a lot'],
      hint: 'Dis- works like un- in words such as dislike.',
    },
    {
      q: 'What does **preview** mean?',
      options: ['see before', 'see again', 'not see', 'see wrongly'],
      hint: 'Pre- is the prefix in pregame and preschool.',
    },
    {
      q: 'What does **nonstop** mean?',
      options: ['without stopping', 'stopping often', 'stopping again', 'stopping early'],
      hint: 'Non- is the prefix in nonfiction, a book that is not made up.',
    },
    {
      q: 'What does **impossible** mean?',
      options: ['not possible', 'possible again', 'very possible', 'possible before'],
      hint: 'Im- and in- work like un-, as in incorrect.',
    },
    {
      q: 'What does **hopeful** mean?',
      options: ['full of hope', 'without hope', 'hope again', 'the act of hoping'],
      hint: 'The suffix -ful is in cheerful and careful.',
    },
    {
      q: 'What does **fearless** mean?',
      options: ['without fear', 'full of fear', 'fear again', 'able to fear'],
      hint: 'The suffix -less is in endless and spotless.',
    },
    {
      q: 'What does **washable** mean?',
      options: ['able to be washed', 'washed before', 'not washed', 'full of washing'],
      hint: 'The suffix -able is in readable and breakable.',
    },
    {
      q: 'What does **movement** mean?',
      options: ['the act of moving', 'one who moves', 'without moving', 'able to move'],
      hint: '-ment turns an action word into a thing, as in enjoyment.',
    },
    {
      q: 'What is a **sailor**?',
      options: ['a person who sails', 'the act of sailing', 'not sailing', 'able to sail'],
      hint: 'The suffixes -er and -or name someone who does something, like teacher.',
    },
  ],

  // Grade 5: harder Greek and Latin roots
  'roots-5': [
    {
      q: 'What does the root chron mean in chronological and chronicle?',
      options: ['time', 'water', 'foot', 'earth'],
      hint: 'A chronological list puts events in order from first to last.',
    },
    {
      q: 'What does the root ped mean in pedal and pedestrian?',
      options: ['foot', 'hand', 'water', 'hundred'],
      hint: 'Think about what you push a bike pedal with.',
    },
    {
      q: 'What does the root manu mean in manual and manuscript?',
      options: ['hand', 'foot', 'self', 'land'],
      hint: 'A manual can opener is worked by you, not by electricity.',
    },
    {
      q: 'What does the root aqua mean in aquarium and aquatic?',
      options: ['water', 'land', 'time', 'good'],
      hint: 'Think about what fish swim in at an aquarium.',
    },
    {
      q: 'What does the root terr mean in territory and terrain?',
      options: ['land', 'water', 'sky', 'foot'],
      hint: 'A territory is an area you could find on a map.',
    },
    {
      q: 'What does the root cent mean in century and percent?',
      options: ['hundred', 'thousand', 'many', 'under'],
      hint: 'Count the years in a century, or the pennies in a dollar.',
    },
    {
      sentence: 'The **speedometer** showed how fast the car was going.',
      q: 'What does the root meter mean in **speedometer**?',
      options: ['measure', 'break', 'write', 'carry'],
      hint: 'A thermometer and a yardstick both tell you how much of something there is.',
    },
    {
      sentence: '**Geology** is a great science for rock collectors.',
      q: 'What does logy mean in **geology**?',
      options: ['the study of', 'the fear of', 'the love of', 'the shape of'],
      hint: 'Biology and zoology are subjects you could learn about in school.',
    },
    {
      q: 'What does the prefix trans mean in transport and transatlantic?',
      options: ['across', 'under', 'between', 'self'],
      hint: 'A transatlantic flight goes from one side of an ocean to the other.',
    },
    {
      q: 'What does the root bene mean in benefit and benefactor?',
      options: ['good', 'bad', 'under', 'self'],
      hint: 'A benefit is something that helps you.',
    },
    {
      q: 'What does the prefix sub mean in submarine and subway?',
      options: ['under', 'over', 'across', 'many'],
      hint: 'Think about where a submarine travels in the sea.',
    },
    {
      q: 'What does the root auto mean in autograph and autopilot?',
      options: ['self', 'good', 'bad', 'many'],
      hint: 'An autograph is a name written by the person it belongs to.',
    },
  ],

  // Grade 5: how an affix changes the part of speech
  'affix-pos-5': [
    {
      sentence: 'The ___ of the bridge took two years.',
      q: 'Which word fits?',
      options: ['construction', 'construct', 'constructive', 'constructed'],
      hint: 'After the word the, you need a noun: a person, place, thing, or idea.',
    },
    {
      sentence: 'Grandpa’s ___ made everyone feel welcome.',
      q: 'Which word fits?',
      options: ['kindness', 'kind', 'kindly', 'kinder'],
      hint: 'A word after Grandpa’s names a thing; look for a noun suffix.',
    },
    {
      sentence: 'My dog is very ___ and loves to run all day.',
      q: 'Which word fits?',
      options: ['active', 'act', 'action', 'actor'],
      hint: 'After very, you need a describing word, an adjective.',
    },
    {
      sentence: 'The movie was so ___ that we watched it twice.',
      q: 'Which word fits?',
      options: ['enjoyable', 'enjoy', 'enjoyment', 'enjoyed'],
      hint: 'The suffix -able turns a verb into an adjective that can describe the movie.',
    },
    {
      sentence: 'Maya finished her chores ___ so she could play outside.',
      q: 'Which word fits?',
      options: ['quickly', 'quick', 'quickness', 'quicken'],
      hint: 'To tell how she did something, use an adverb, often ending in -ly.',
    },
    {
      sentence: 'The town ___ voted to build a new park.',
      q: 'Which word fits?',
      options: ['government', 'govern', 'governed', 'governing'],
      hint: 'The suffix -ment turns a verb into a noun that can do the voting.',
    },
    {
      q: 'Adding -ness to the adjective happy makes what part of speech?',
      options: ['noun', 'verb', 'adverb', 'adjective'],
      hint: 'Think of happiness: is it a thing, an action, or a describing word?',
    },
    {
      q: 'Adding -ly to the adjective careful makes what part of speech?',
      options: ['adverb', 'noun', 'verb', 'adjective'],
      hint: 'Carefully tells how someone does something.',
    },
    {
      sentence: 'The ___ cheered when the team scored.',
      q: 'Which word fits?',
      options: ['spectators', 'spectate', 'spectacular', 'spectating'],
      hint: 'After the, you need a noun that names people.',
    },
    {
      sentence: 'Please be ___ with the glass vase.',
      q: 'Which word fits?',
      options: ['careful', 'care', 'carefully', 'carelessness'],
      hint: 'After be, use an adjective; -ful turns a noun into one.',
    },
    {
      sentence: 'Her ___ to help others made her a great class leader.',
      q: 'Which word fits?',
      options: ['willingness', 'willing', 'willingly', 'willed'],
      hint: 'A word after her that names an idea is a noun; look for a noun suffix.',
    },
    {
      sentence: 'The magician made the coin ___ before our eyes.',
      q: 'Which word fits?',
      options: ['disappear', 'disappearance', 'disappearing', 'disappeared'],
      hint: 'After made the coin, you need a plain verb with no ending.',
    },
  ],

  // Grade 4: context clues (definition, example, synonym, antonym)
  'context-4': [
    {
      sentence: 'The land was **arid**, or very dry, with no rain for months.',
      q: 'What does **arid** mean?',
      options: ['very dry', 'very cold', 'very wet', 'very windy'],
      hint: 'Look at the words right after or; they explain the hard word.',
    },
    {
      sentence: 'Max was **famished**; he was so hungry he ate three sandwiches.',
      q: 'What does **famished** mean?',
      options: ['very hungry', 'very tired', 'very angry', 'very full'],
      hint: 'Read the part after the semicolon for a clue.',
    },
    {
      sentence: 'Unlike his **timid** sister, Leo was brave and loved meeting new people.',
      q: 'What does **timid** mean?',
      options: ['shy', 'brave', 'loud', 'kind'],
      hint: 'Unlike signals an opposite; what is the opposite of the clue word?',
    },
    {
      sentence: 'We saw many **reptiles**, such as snakes, lizards, and turtles.',
      q: 'What does **reptiles** mean?',
      options: ['animals with scales', 'animals with feathers', 'animals with fur', 'animals with gills'],
      hint: 'Such as introduces examples; what do the examples share?',
    },
    {
      sentence: 'The kitchen was **immaculate**; not one crumb or speck of dust was there.',
      q: 'What does **immaculate** mean?',
      options: ['perfectly clean', 'very messy', 'very large', 'brightly lit'],
      hint: 'The words after the semicolon describe how the kitchen looked.',
    },
    {
      sentence: 'The puppy was **drowsy**, which means sleepy, after its long walk.',
      q: 'What does **drowsy** mean?',
      options: ['sleepy', 'playful', 'hungry', 'noisy'],
      hint: 'The words which means point straight to a definition clue.',
    },
    {
      sentence: 'My brother is **frugal**, but my sister spends money on everything.',
      q: 'What does **frugal** mean?',
      options: ['careful with money', 'generous with gifts', 'good at math', 'quick to share'],
      hint: 'But signals a contrast with what the sister does.',
    },
    {
      sentence: 'The trail was **treacherous**, or dangerous, after the heavy rain.',
      q: 'What does **treacherous** mean?',
      options: ['dangerous', 'pretty', 'crowded', 'short'],
      hint: 'Find the word after or; it is a definition clue.',
    },
    {
      sentence: 'Mom likes **beverages** like tea, juice, and lemonade.',
      q: 'What does **beverages** mean?',
      options: ['drinks', 'snacks', 'desserts', 'dishes'],
      hint: 'Look at the examples after like; what do they have in common?',
    },
    {
      sentence: 'The story was **hilarious**; the whole class laughed until they cried.',
      q: 'What does **hilarious** mean?',
      options: ['very funny', 'very sad', 'very long', 'very boring'],
      hint: 'How do people act when something makes them laugh that hard?',
    },
    {
      sentence: 'Unlike the **ancient** castle, the library was built last year.',
      q: 'What does **ancient** mean?',
      options: ['very old', 'very new', 'very tall', 'very small'],
      hint: 'Unlike tells you the hard word means the opposite of the clue.',
    },
    {
      sentence: 'The kitten was **inquisitive**, curious about every box and bag.',
      q: 'What does **inquisitive** mean?',
      options: ['curious', 'sleepy', 'scared', 'grumpy'],
      hint: 'A synonym clue sits right after the comma.',
    },
  ],

  // Grade 4: homographs (same spelling, different meaning or sound)
  'homographs': [
    {
      sentence: 'The **wind** blew my hat across the yard.',
      q: 'What does **wind** mean in this sentence?',
      options: ['moving air', 'to turn or twist', 'a kind of rain', 'a loud noise'],
      hint: 'Ask yourself what could blow a hat away.',
    },
    {
      sentence: 'Please **wind** the string around the spool.',
      q: 'What does **wind** mean in this sentence?',
      options: ['to wrap around and around', 'moving air', 'to loosen', 'to cut'],
      hint: 'Picture what you do with string and a spool.',
    },
    {
      sentence: 'A single **tear** rolled down her cheek at the end of the sad movie.',
      q: 'What does **tear** mean in this sentence?',
      options: ['a drop from the eye', 'a rip in paper', 'a race', 'a bead'],
      hint: 'Think about what could roll down a cheek.',
    },
    {
      sentence: 'Everyone was **present** for the class picture.',
      q: 'What does **present** mean in this sentence?',
      options: ['here, not absent', 'a gift', 'to show', 'the past'],
      hint: 'Think about what a teacher checks when taking attendance.',
    },
    {
      sentence: 'The dog’s loud **bark** woke the baby.',
      q: 'What does **bark** mean in this sentence?',
      options: ['the sound a dog makes', 'the outside of a tree', 'a small boat', 'a crash of thunder'],
      hint: 'Check who is making the bark in this sentence.',
    },
    {
      sentence: 'Camels can walk for days across the hot **desert**.',
      q: 'What does **desert** mean in this sentence?',
      options: ['a dry, sandy land', 'to leave someone alone', 'a sweet treat', 'a cool forest'],
      hint: 'Desert has one s here; picture where camels live.',
    },
    {
      sentence: 'She tied a red **bow** on top of the gift.',
      q: 'What does **bow** mean in this sentence?',
      options: ['a looped knot of ribbon', 'to bend at the waist', 'the front of a ship', 'a kind of box'],
      hint: 'Picture what people tie on top of a present.',
    },
    {
      sentence: 'The actors stepped forward to **bow** at the end of the play.',
      q: 'What does **bow** mean in this sentence?',
      options: ['to bend at the waist', 'a looped knot of ribbon', 'to sing', 'to wave'],
      hint: 'What do actors do to thank a clapping audience?',
    },
    {
      sentence: 'Please **record** the temperature in your notebook each morning.',
      q: 'What does **record** mean in this sentence?',
      options: ['to write down', 'a best-ever score', 'a music disc', 'to forget'],
      hint: 'Here the word is an action; what do you do with a notebook?',
    },
    {
      sentence: 'Ava set a school **record** by running the mile in six minutes.',
      q: 'What does **record** mean in this sentence?',
      options: ['the best result ever', 'to write down', 'a music disc', 'a timer'],
      hint: 'Here the word is a noun said REK-erd; what does a fast runner set?',
    },
    {
      sentence: 'Wait one **minute** while I find my shoes.',
      q: 'What does **minute** mean in this sentence?',
      options: ['sixty seconds', 'very tiny', 'a short note', 'an hour'],
      hint: 'Is this minute about time or about size?',
    },
    {
      sentence: 'The ant carried a **minute** crumb of bread.',
      q: 'What does **minute** mean in this sentence?',
      options: ['very tiny', 'sixty seconds', 'very heavy', 'very loud'],
      hint: 'Here the word is said my-NOOT; think about how big an ant’s crumb could be.',
    },
  ],

  // Grade 4: hyperbole and personification
  'figurative-4': [
    {
      sentence: 'I have a million things to do before school.',
      q: 'What kind of language is this?',
      options: ['hyperbole', 'personification', 'simile', 'literal'],
      hint: 'Could anyone really have that many tasks in one morning?',
    },
    {
      sentence: 'The wind whispered secrets through the trees.',
      q: 'What kind of language is this?',
      options: ['personification', 'hyperbole', 'simile', 'literal'],
      hint: 'Can wind really talk? Look for a human action given to a thing.',
    },
    {
      sentence: 'My backpack weighs a ton!',
      q: 'What kind of language is this?',
      options: ['hyperbole', 'personification', 'simile', 'literal'],
      hint: 'Could a kid really carry that much weight to school?',
    },
    {
      sentence: 'The old car coughed and groaned up the hill.',
      q: 'What kind of language is this?',
      options: ['personification', 'hyperbole', 'simile', 'literal'],
      hint: 'Coughing and groaning are things people do.',
    },
    {
      sentence: 'The sun smiled down on our picnic.',
      q: 'What kind of language is this?',
      options: ['personification', 'hyperbole', 'simile', 'literal'],
      hint: 'Does the sun have a face? Look for a human action.',
    },
    {
      sentence: 'We waited in that line for a hundred years.',
      q: 'What kind of language is this?',
      options: ['hyperbole', 'personification', 'simile', 'literal'],
      hint: 'Is the speaker stretching the truth, or could this really happen?',
    },
    {
      sentence: 'The cat slept on the warm windowsill.',
      q: 'What kind of language is this?',
      options: ['literal', 'hyperbole', 'personification', 'simile'],
      hint: 'Could this happen exactly as the words say?',
    },
    {
      sentence: 'The stars winked at us from the night sky.',
      q: 'What kind of language is this?',
      options: ['personification', 'hyperbole', 'simile', 'literal'],
      hint: 'Winking is something a person does with an eye.',
    },
    {
      sentence: 'Our teacher has told us that rule a thousand times.',
      q: 'What does this hyperbole really mean?',
      options: [
        'The teacher has said the rule many times.',
        'The teacher said it exactly 1,000 times.',
        'The teacher never said the rule.',
        'The teacher forgot the rule.',
      ],
      hint: 'Hyperbole stretches the truth; shrink the number to something real.',
    },
    {
      sentence: 'I’m so hungry I could eat a horse!',
      q: 'What does this hyperbole really mean?',
      options: [
        'I am very hungry.',
        'I want to eat a horse.',
        'I just ate a big meal.',
        'I am feeding my horse.',
      ],
      hint: 'Ask what feeling the speaker is stretching way past the truth.',
    },
    {
      sentence: 'The snow fell like soft feathers.',
      q: 'What kind of language is this?',
      options: ['simile', 'personification', 'hyperbole', 'literal'],
      hint: 'Look for like or as comparing two different things.',
    },
    {
      sentence: 'The flowers danced in the spring breeze.',
      q: 'What kind of language is this?',
      options: ['personification', 'hyperbole', 'simile', 'literal'],
      hint: 'Can flowers really move to music? Look for a human action.',
    },
  ],

  // Grade 5: similes, metaphors, idioms, hyperbole, personification
  'figurative-5': [
    {
      sentence: 'Grandma’s garden is a rainbow of colors.',
      q: 'What kind of figurative language is this?',
      options: ['metaphor', 'simile', 'idiom', 'personification'],
      hint: 'Is it comparing two things with like or as, or without them?',
    },
    {
      sentence: 'The lake was as smooth as glass.',
      q: 'What kind of figurative language is this?',
      options: ['simile', 'metaphor', 'hyperbole', 'personification'],
      hint: 'Look for the word like or as in the comparison.',
    },
    {
      sentence: 'On the first day, Jamal told a joke to **break the ice**.',
      q: 'What does the idiom **break the ice** mean?',
      options: ['help people feel relaxed', 'crack frozen water', 'start an argument', 'leave early'],
      hint: 'Why might a new kid tell a joke? Think about the feeling in the room.',
    },
    {
      sentence: 'The spelling test was a **piece of cake** for Rosa.',
      q: 'What does the idiom **piece of cake** mean?',
      options: ['very easy', 'a tasty dessert', 'very hard', 'very long'],
      hint: 'Idioms don’t mean what the words say; think how Rosa felt about the test.',
    },
    {
      sentence: 'Dad stayed home from work because he felt **under the weather**.',
      q: 'What does the idiom **under the weather** mean?',
      options: ['a little sick', 'outside in the rain', 'very happy', 'too busy'],
      hint: 'Why would someone stay home from work?',
    },
    {
      sentence: 'I need to **hit the books** before Friday’s science test.',
      q: 'What does the idiom **hit the books** mean?',
      options: ['study hard', 'throw my books', 'buy new books', 'take a nap'],
      hint: 'What should you do before a big test?',
    },
    {
      sentence: 'Don’t **spill the beans** about the surprise party!',
      q: 'What does the idiom **spill the beans** mean?',
      options: ['tell the secret', 'drop your food', 'cook dinner', 'arrive late'],
      hint: 'What could ruin a surprise party?',
    },
    {
      sentence: 'After winning the art contest, Lily was **on cloud nine**.',
      q: 'What does the idiom **on cloud nine** mean?',
      options: ['extremely happy', 'up in an airplane', 'very tired', 'a little worried'],
      hint: 'How would you feel after winning a contest?',
    },
    {
      sentence: 'Fixing the old bike will **cost an arm and a leg**.',
      q: 'What does the idiom **cost an arm and a leg** mean?',
      options: ['cost a lot of money', 'hurt your body', 'be free', 'take a short time'],
      hint: 'Your arms and legs are very valuable to you; think about the price.',
    },
    {
      sentence: 'My little brother **let the cat out of the bag** about Mom’s gift.',
      q: 'What does the idiom **let the cat out of the bag** mean?',
      options: ['told a secret by accident', 'freed a pet', 'wrapped a present', 'lost the gift'],
      hint: 'Think about what a little brother might blurt out before a birthday.',
    },
    {
      sentence: 'The thunder grumbled angrily all night.',
      q: 'What kind of figurative language is this?',
      options: ['personification', 'metaphor', 'simile', 'hyperbole'],
      hint: 'Grumbling is something people do when they are upset.',
    },
    {
      sentence: 'I’ve walked a thousand miles today!',
      q: 'What kind of figurative language is this?',
      options: ['hyperbole', 'metaphor', 'simile', 'idiom'],
      hint: 'Could anyone truly walk that far in one day?',
    },
  ],

  // Grade 5: analogies
  'analogies': [
    {
      q: 'Bird is to nest as bee is to ___.',
      options: ['hive', 'web', 'den', 'flower'],
      hint: 'Think about where each animal lives.',
    },
    {
      q: 'Puppy is to dog as kitten is to ___.',
      options: ['cat', 'mouse', 'lion', 'bird'],
      hint: 'The first word is a baby; find the grown-up animal.',
    },
    {
      q: 'Hot is to cold as up is to ___.',
      options: ['down', 'high', 'over', 'top'],
      hint: 'The first pair are opposites.',
    },
    {
      q: 'Big is to large as small is to ___.',
      options: ['tiny', 'huge', 'tall', 'wide'],
      hint: 'The first pair mean the same thing.',
    },
    {
      q: 'Page is to book as petal is to ___.',
      options: ['flower', 'stem', 'garden', 'seed'],
      hint: 'A page is one part of something bigger.',
    },
    {
      q: 'Brush is to painter as hammer is to ___.',
      options: ['carpenter', 'doctor', 'chef', 'pilot'],
      hint: 'Who uses each tool in their job?',
    },
    {
      q: 'Apple is to fruit as carrot is to ___.',
      options: ['vegetable', 'orange', 'soup', 'garden'],
      hint: 'Name the group, or category, each one belongs to.',
    },
    {
      q: 'Calf is to cow as foal is to ___.',
      options: ['horse', 'goat', 'pig', 'sheep'],
      hint: 'A calf is a baby; find the parent of a foal.',
    },
    {
      q: 'Finger is to hand as toe is to ___.',
      options: ['foot', 'arm', 'knee', 'shoe'],
      hint: 'A finger is part of something; what is a toe part of?',
    },
    {
      q: 'Happy is to sad as brave is to ___.',
      options: ['afraid', 'bold', 'strong', 'proud'],
      hint: 'Happy and sad are opposites.',
    },
    {
      q: 'Knife is to cut as pen is to ___.',
      options: ['write', 'read', 'erase', 'fold'],
      hint: 'Ask what each tool is used to do.',
    },
    {
      q: 'Begin is to start as finish is to ___.',
      options: ['end', 'open', 'try', 'win'],
      hint: 'Begin and start mean the same thing.',
    },
  ],

  // Grade 5: shades of meaning
  'shades-5': [
    {
      q: 'Which word shows the STRONGEST feeling?',
      options: ['furious', 'annoyed', 'upset', 'grumpy'],
      hint: 'Picture each face; whose would be the reddest?',
    },
    {
      q: 'Which word means walking slowly and quietly?',
      options: ['tiptoe', 'march', 'stomp', 'dash'],
      hint: 'Think about how you move past a sleeping baby.',
    },
    {
      q: 'Which word shows the LEAST cold?',
      options: ['cool', 'chilly', 'freezing', 'icy'],
      hint: 'Line the words up from a little cold to very cold.',
    },
    {
      q: 'Which word means to eat very fast and hungrily?',
      options: ['gobble', 'nibble', 'taste', 'sip'],
      hint: 'Picture a very hungry puppy at its food bowl.',
    },
    {
      q: 'Which word shows the BIGGEST size?',
      options: ['enormous', 'large', 'big', 'sizable'],
      hint: 'Put the words in order from smaller to larger.',
    },
    {
      q: 'Which word means to laugh quietly?',
      options: ['giggle', 'roar', 'howl', 'cackle'],
      hint: 'Think of a soft, little laugh behind your hand.',
    },
    {
      sentence: 'Lena ___ through the door, late for the bus.',
      q: 'Which word shows she moved the FASTEST?',
      options: ['raced', 'strolled', 'walked', 'wandered'],
      hint: 'Which word would fit someone in a big hurry?',
    },
    {
      sentence: '“Shh, the baby is asleep,” Dad said ___.',
      q: 'Which word fits best?',
      options: ['softly', 'loudly', 'sharply', 'proudly'],
      hint: 'Think about how you talk near a sleeping baby.',
    },
    {
      q: 'Which word shows the HAPPIEST feeling?',
      options: ['overjoyed', 'pleased', 'content', 'okay'],
      hint: 'Line the words up from a little happy to very happy.',
    },
    {
      q: 'Which word means to look at something quickly?',
      options: ['glance', 'stare', 'study', 'gaze'],
      hint: 'Which one takes just a second?',
    },
    {
      q: 'Which word shows the MOST tired?',
      options: ['exhausted', 'sleepy', 'drowsy', 'relaxed'],
      hint: 'Which word fits someone who could not take one more step?',
    },
    {
      sentence: 'The ___ puppy hid behind the couch during the thunderstorm.',
      q: 'Which word shows the puppy was the MOST afraid?',
      options: ['terrified', 'nervous', 'uneasy', 'shy'],
      hint: 'Line up the words from a little scared to very scared.',
    },
  ],
};
