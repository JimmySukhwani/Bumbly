// Pre-K (GELDS CD-SC2 to CD-SC5) and Kindergarten (SKE1, SKE2, SKP1, SKP2, SKL1, SKL2).
// Pictures and Yes / No only: every question is read aloud and needs no reading.

import { art, cap, few, mix, picOpt, pick, pickOne, pickSome, picQ, sci, sortQ, T, tfQ, whichQ, type Bins, type Maker, type PQ, type Thing } from '../kit';

// ---------- Living or not living ----------

export const LIVING: Bins = {
  names: ['Living', 'Not living'],
  items: [
    [T('🐶', 'dog'), T('🐱', 'cat'), T('🌳', 'tree'), T('🌻', 'sunflower'), T('🐟', 'fish'), T('🐦', 'bird'), T('🐛', 'caterpillar'), T('🐝', 'bee'), T('🐸', 'frog'), T('🐄', 'cow'), T('👧', 'girl'), T('🌵', 'cactus'), T('🐞', 'ladybug'), T('🌱', 'sprout'), T('🐢', 'turtle'), T('🌷', 'tulip')],
    [T('🪨', 'rock'), T('🚗', 'car'), T('⚽', 'ball'), T('🧸', 'teddy bear'), T('🪑', 'chair'), T('✏️', 'pencil'), T('🥄', 'spoon'), T('🎈', 'balloon'), T('👟', 'shoe'), T('📚', 'books'), T('🔑', 'key'), T('🚲', 'bike'), T('🤖', 'toy robot'), T('⏰', 'clock'), T('🪁', 'kite')],
  ],
};
const livingSort = sortQ(LIVING, {
  ask: (t) => `The ${t.n}: is it living or not living?`,
  hint: (bin) => (bin === 0 ? 'Living things grow, need food and water, and have babies.' : 'It does not eat, drink or grow by itself.'),
});
const livingWhich = whichQ(LIVING, {
  ask: (bin) => (bin === 0 ? 'Which one is living?' : 'Which one is not living?'),
  hint: (bin) => (bin === 0 ? 'Find the one that grows and needs food and water.' : 'Find the one that never eats, drinks or grows.'),
});
const livingTF = tfQ(
  [
    ['Living things grow.', true, 'A puppy grows into a dog. A seed grows into a plant.', '🌱'],
    ['A rock grows bigger every day.', false, 'A rock is not living, so it does not grow.', '🪨'],
    ['Living things need water.', true, 'Plants and animals all need water.', '💧'],
    ['A toy car needs to eat food.', false, 'A toy car is not living. It does not eat.', '🚗'],
    ['Plants are living things.', true, 'Plants grow and need water and light.', '🌻'],
    ['A teddy bear is alive.', false, 'A teddy bear is soft, but it is not living.', '🧸'],
    ['Animals have babies.', true, 'Cats have kittens. Birds lay eggs that hatch.', '🐣'],
    ['People are living things.', true, 'People grow, eat, drink and breathe.', '👧'],
    ['A robot is a living thing.', false, 'A robot is made by people. It does not grow or have babies.', '🤖'],
    ['Trees are living things.', true, 'A tree grows from a seed and needs water and sunlight.', '🌳'],
  ],
  true,
);

// ---------- My senses (Pre-K) ----------

const SENSE = {
  see: T('👀', 'eyes'),
  hear: T('👂', 'ears'),
  smell: T('👃', 'nose'),
  taste: T('👅', 'tongue'),
  touch: T('✋', 'hands'),
};
type SenseId = keyof typeof SENSE;
const SENSE_ITEMS: [SenseId, string, string][] = [
  ['see', '🌈', 'look at a rainbow'],
  ['see', '⭐', 'look at the stars'],
  ['see', '📖', 'look at the pictures in a book'],
  ['see', '🎨', 'see the colors of paint'],
  ['hear', '🔔', 'hear a bell ring'],
  ['hear', '🎵', 'hear music'],
  ['hear', '🐕', 'hear a dog bark'],
  ['hear', '🥁', 'hear a drum'],
  ['smell', '🌸', 'smell a flower'],
  ['smell', '🍪', 'smell cookies baking'],
  ['smell', '🧼', 'smell soap'],
  ['smell', '🧄', 'smell garlic'],
  ['taste', '🍦', 'taste ice cream'],
  ['taste', '🍓', 'taste a strawberry'],
  ['taste', '🥨', 'taste a salty pretzel'],
  ['taste', '🍋', 'taste a sour lemon'],
  ['touch', '🐰', 'feel a soft bunny'],
  ['touch', '🧊', 'feel a cold ice cube'],
  ['touch', '🌵', 'feel a prickly cactus'],
  ['touch', '🧽', 'feel a squishy sponge'],
];
const SENSE_HINT: Record<SenseId, string> = {
  see: 'You see with your eyes.',
  hear: 'You hear with your ears.',
  smell: 'You smell with your nose.',
  taste: 'You taste with your tongue.',
  touch: 'You feel things with your hands and skin.',
};
const senses: Maker = (rng) => {
  const [sense, e, what] = pickOne(rng, SENSE_ITEMS);
  const others = (Object.keys(SENSE) as SenseId[]).filter((s) => s !== sense);
  return pick(rng, {
    key: `sense:${what}`,
    prompt: `You ${what}. Which body part do you use?`,
    hint: SENSE_HINT[sense],
    summary: `${what}: ${SENSE[sense].n}`,
    visual: { kind: 'scene', emoji: e },
    right: picOpt(SENSE[sense]),
    wrong: pickSome(rng, others, 2).map((s) => picOpt(SENSE[s])),
  });
};

// ---------- Day or night ----------

export const DAYNIGHT: Bins = {
  names: ['Day', 'Night'],
  items: [
    [T('☀️', 'the sun high in the sky'), T('🌈', 'a rainbow'), T('🏫', 'going to school'), T('🥣', 'eating breakfast'), T('🐓', 'a rooster crowing at sunrise'), T('🏖️', 'a sunny beach')],
    [T('🌙', 'the moon and stars'), T('⭐', 'stars twinkling'), T('🛌', 'sleeping in bed'), T('🦉', 'an owl hunting'), T('🌃', 'a dark city sky'), T('🪥', 'brushing teeth before bed')],
  ],
};
const dayNight = mix(
  [
    sortQ(DAYNIGHT, {
      ask: (t) => `${cap(t.n)}. Is it day or night?`,
      hint: (bin) => (bin === 0 ? 'The sun is up and the sky is light.' : 'The sun has gone down and the sky is dark.'),
    }),
    2,
  ],
  [
    whichQ(DAYNIGHT, {
      ask: (bin) => (bin === 0 ? 'Which one happens in the day?' : 'Which one happens at night?'),
      hint: (bin) => (bin === 0 ? 'In the day the sun is up.' : 'At night it is dark and we sleep.'),
      n: 2,
    }),
    1,
  ],
);

// ---------- What to wear (Pre-K weather) ----------

const WEATHER = { sunny: T('☀️', 'hot and sunny'), snowy: T('❄️', 'cold and snowy'), rainy: T('🌧️', 'rainy') };
type WeatherId = keyof typeof WEATHER;
const WEAR: Record<WeatherId, Thing[]> = {
  sunny: [T('🕶️', 'sunglasses'), T('🩳', 'shorts'), T('👒', 'sun hat'), T('🩴', 'flip-flops'), T('👙', 'swimsuit')],
  snowy: [T('🧥', 'warm coat'), T('🧤', 'mittens'), T('🧣', 'scarf')],
  rainy: [T('☂️', 'umbrella'), T('👢', 'rain boots')],
};
const WEAR_HINT: Record<WeatherId, string> = {
  sunny: 'On a hot day, wear things that keep you cool and shady.',
  snowy: 'On a cold day, wear things that keep you warm.',
  rainy: 'On a rainy day, use things that keep you dry.',
};
const wear: Maker = (rng) => {
  const w = pickOne(rng, ['sunny', 'snowy', 'rainy'] as const);
  const right = pickOne(rng, WEAR[w]);
  if (rng() < 0.6) {
    // Wrong choices come from the opposite weather, so only one fits.
    const other = w === 'sunny' ? WEAR.snowy : WEAR.sunny;
    return pick(rng, {
      key: `wear:${w}:${right.n}`,
      prompt: `It is ${WEATHER[w].n} outside. What should you wear?`,
      hint: WEAR_HINT[w],
      summary: `${WEATHER[w].n}: ${right.n}`,
      visual: { kind: 'scene', emoji: WEATHER[w].e, caption: WEATHER[w].n },
      right: picOpt(right),
      wrong: pickSome(rng, other, 2).map(picOpt),
    });
  }
  return pick(rng, {
    key: `wearfor:${right.n}`,
    prompt: `When would you wear ${right.n}?`,
    hint: `Think: do ${right.n} keep you cool, warm or dry?`,
    summary: `${right.n}: ${WEATHER[w].n}`,
    visual: { kind: 'scene', emoji: right.e, caption: right.n },
    right: picOpt(WEATHER[w]),
    wrong: (Object.keys(WEATHER) as WeatherId[]).filter((x) => x !== w).map((x) => picOpt(WEATHER[x])),
  });
};

// ---------- Sink or float ----------

export const SINKFLOAT: Bins = {
  names: ['Sink', 'Float'],
  items: [
    [T('🪨', 'rock'), T('🔑', 'metal key'), T('🪙', 'coin'), T('🔩', 'metal bolt'), T('⚓', 'anchor'), T('🥄', 'metal spoon'), T('🔨', 'hammer'), T('🧲', 'magnet')],
    [T('🦆', 'rubber duck'), T('🍃', 'leaf'), T('🪶', 'feather'), T('🪵', 'piece of wood'), T('🏐', 'beach ball'), T('🍎', 'apple'), T('🧊', 'ice cube'), T('🍋', 'lemon'), T('⛵', 'toy boat')],
  ],
};
const sinkFloat = mix(
  [
    sortQ(SINKFLOAT, {
      ask: (t) => `Put the ${t.n} in water. Will it sink or float?`,
      hint: (bin) => (bin === 0 ? 'Heavy things for their size, like rocks and metal, sink to the bottom.' : 'Light things for their size, like wood and leaves, stay on top.'),
    }),
    2,
  ],
  [
    whichQ(SINKFLOAT, {
      ask: (bin) => (bin === 0 ? 'Which one will sink in water?' : 'Which one will float on water?'),
      hint: (bin) => (bin === 0 ? 'Rocks and metal sink.' : 'Wood, leaves and things full of air float.'),
      n: 2,
    }),
    1,
  ],
);

// ---------- Caring for Earth (Pre-K) ----------

const CARE: Bins = {
  names: ['Yes', 'No'],
  items: [
    [T('🗑️', 'putting trash in the trash can'), T('🚰', 'turning off the water while brushing teeth'), T('♻️', 'recycling a bottle'), T('🌳', 'planting a tree'), T('💡', 'turning off the light when you leave'), T('🛍️', 'bringing a cloth bag to the store'), T('🌼', 'watering the flowers')],
    [T('🚯', 'dropping trash on the grass'), T('🚿', 'leaving the water running'), T('🌲', 'breaking branches off a tree'), T('🔦', 'leaving the lights on all night'), T('🐟', 'throwing trash in a pond')],
  ],
};
const care = sortQ(CARE, {
  ask: (t) => `${cap(t.n)}. Is this good for the Earth?`,
  hint: (bin) => (bin === 0 ? 'Keeping things clean and saving water and power helps the Earth.' : 'Trash on the ground and wasting water hurt the Earth.'),
});

// ---------- K: day sky and night sky (SKE1) ----------

const skyK = mix(
  [
    tfQ(
      [
        ['The sun gives us light in the day.', true, 'The sun lights up the day sky.', '☀️'],
        ['We can see the stars at night.', true, 'When the sky is dark, the stars shine.', '⭐'],
        ['We can see the stars in the middle of a sunny day.', false, 'The sun is so bright that we cannot see the stars in the day.', '☀️'],
        ['The sun comes up in the morning.', true, 'Each morning the sun rises and it gets light.', '🌅'],
        ['Sometimes we can see the moon in the day.', true, 'The moon can be seen at night, and sometimes in the day too.', '🌙'],
        ['It is dark at night because the sun has gone down.', true, 'When the sun goes down, the sky gets dark.', '🌃'],
        ['Night comes after day.', true, 'Day, then night, then day again: it happens every day.', '🌇'],
        ['It is OK to look right at the sun.', false, 'Never look at the sun. It can hurt your eyes.', '😎'],
        ['The sky is dark at lunchtime.', false, 'At lunchtime the sun is up and the sky is light.', '🥪'],
        ['Day and night happen again and again.', true, 'Every day has a daytime and a nighttime.', '🔁'],
      ],
      true,
    ),
    3,
  ],
  [
    picQ([
      ['What do you see in the night sky?', T('⭐', 'stars'), [T('☀️', 'sun'), T('🌈', 'rainbow')], 'At night the sky is dark and the stars shine.'],
      ['What gives us light in the day?', T('☀️', 'sun'), [T('⭐', 'stars'), T('🔦', 'flashlight')], 'The day sky is lit by something very big and bright.'],
      ['What can you see in the day sky after rain?', T('🌈', 'rainbow'), [T('⭐', 'stars'), T('🦉', 'owl')], 'Sunlight and raindrops make colors in the sky.'],
    ] as PQ[]),
    1,
  ],
);

// ---------- K: rocks, soil, water and air (SKE2) ----------

const ROCK_COLORS = ['gray', 'brown', 'red', 'white', 'black'] as const;
type Rock = { size: 1 | 2 | 3; color: (typeof ROCK_COLORS)[number]; rough: boolean };
const rockPick: Maker = (rng) => {
  const kind = pickOne(rng, ['big', 'small', 'rough', 'smooth', 'color'] as const);
  const rocks: Rock[] = pickSome(rng, ROCK_COLORS, 3).map((color, i) => ({ size: (i + 1) as 1 | 2 | 3, color, rough: rng() < 0.5 }));
  let right = rocks[0];
  let prompt = '';
  let hint = '';
  if (kind === 'big' || kind === 'small') {
    right = kind === 'big' ? rocks[2] : rocks[0];
    prompt = kind === 'big' ? 'Which rock is the biggest?' : 'Which rock is the smallest?';
    hint = kind === 'big' ? 'Look for the one that takes up the most space.' : 'Look for the tiny one.';
  } else if (kind === 'rough' || kind === 'smooth') {
    const rough = kind === 'rough';
    for (const r of rocks) r.rough = !rough;
    right = pickOne(rng, rocks);
    right.rough = rough;
    prompt = rough ? 'Which rock is rough and bumpy?' : 'Which rock is smooth?';
    hint = rough ? 'Rough rocks have bumps and sharp edges.' : 'Smooth rocks are round with no bumps, like river stones.';
  } else {
    right = pickOne(rng, rocks);
    prompt = `Which rock is ${right.color}?`;
    hint = `Look at the colors. Find the ${right.color} one.`;
  }
  const opt = (r: Rock) => ({ id: `${r.size}-${r.color}-${r.rough ? 'r' : 's'}`, visual: sci({ d: 'rock', ...r }), say: `${r.color} rock` });
  return pick(rng, {
    key: `rock:${kind}:${rocks.map((r) => opt(r).id).join(',')}`,
    prompt,
    hint,
    summary: `${prompt.replace('?', '')}: the ${right.color} one`,
    right: opt(right),
    wrong: rocks.filter((r) => r !== right).map(opt),
  });
};
const earthK = mix(
  [rockPick, 1],
  [
    tfQ(
      [
        ['Soil is made of tiny bits of rock and old leaves.', true, 'Soil has broken-down rock mixed with old plants.', '🍂'],
        ['Worms live in soil.', true, 'Worms dig tunnels in the soil.', '🪱'],
        ['Plants grow in soil.', true, 'Roots hold on in the soil and drink water from it.', '🌱'],
        ['Air is all around us, even though we cannot see it.', true, 'You can feel air when the wind blows.', '🌬️'],
        ['Rocks are living things.', false, 'Rocks do not grow, eat or breathe.', '🪨'],
        ['Sand is made of tiny pieces of rock.', true, 'Sand is rock broken into very small bits.', '🏖️'],
        ['Wind is moving air.', true, 'When air moves, we call it wind.', '🍃'],
        ['Rain is water falling from clouds.', true, 'Clouds hold water that falls as rain.', '🌧️'],
        ['All rocks are the same color.', false, 'Rocks can be gray, brown, red, white or black.', '🪨'],
        ['Soil can be different colors.', true, 'Soil can be brown, black, red or tan. Georgia soil is often red!', '🟫'],
        ['Rivers, lakes and oceans have water.', true, 'Water is found in rivers, lakes, ponds and oceans.', '🌊'],
        ['A big rock is heavier than a small rock of the same kind.', true, 'More rock means more weight.', '🪨'],
      ],
      true,
    ),
    2,
  ],
);

// ---------- K: what it's made of (SKP1) ----------

export const MATERIALS: Bins = {
  names: ['Metal', 'Wood', 'Paper', 'Cloth', 'Plastic', 'Clay'],
  items: [
    [T('🔑', 'metal key'), T('🥄', 'metal spoon'), T('📎', 'paper clip'), T('🪙', 'coin'), T('🔩', 'metal bolt'), T('🔔', 'metal bell')],
    [T('🪵', 'log'), T('🥢', 'wooden chopsticks'), T('🪑', 'wooden chair'), T('🛶', 'wooden canoe')],
    [T('📄', 'sheet of paper'), T('📰', 'newspaper'), T('✉️', 'envelope'), T('🛍️', 'paper bag')],
    [T('🧦', 'sock'), T('🧣', 'scarf'), T('👕', 'T-shirt'), T('👖', 'jeans')],
    [T('🪥', 'toothbrush'), T('🧴', 'plastic bottle'), T('🥤', 'plastic cup'), T('🪣', 'plastic bucket')],
    [T('🏺', 'clay vase'), T('🧱', 'brick'), T('🪴', 'clay flower pot')],
  ],
};
const MAT_HINT = [
  'Metal is hard, shiny and cold to touch.',
  'Wood comes from trees.',
  'Paper is thin and tears easily.',
  'Cloth is soft and bends. Clothes are made of it.',
  'Plastic is light and can be any color.',
  'Clay is soft mud that gets hard when it is baked.',
];
const materials = mix(
  [few(sortQ(MATERIALS, { ask: (t) => `What is the ${t.n} made of?`, hint: (bin) => MAT_HINT[bin] }), 3), 2],
  [whichQ(MATERIALS, { ask: (bin) => `Which one is made of ${MATERIALS.names[bin].toLowerCase()}?`, hint: (bin) => MAT_HINT[bin] }), 1],
);

// ---------- K: how it looks and feels (SKP1) ----------

export const HARDSOFT: Bins = {
  names: ['Hard', 'Soft'],
  items: [
    [T('🪨', 'rock'), T('🧱', 'brick'), T('🔨', 'hammer'), T('🥥', 'coconut'), T('🪵', 'log'), T('🔑', 'key')],
    [T('🧸', 'teddy bear'), T('🪶', 'feather'), T('🧶', 'ball of yarn'), T('🧦', 'sock'), T('🍞', 'bread'), T('🧤', 'mitten')],
  ],
};
const HEAVY: [Thing, Thing][] = [
  [T('🐘', 'elephant'), T('🐭', 'mouse')],
  [T('🎳', 'bowling ball'), T('🎈', 'balloon')],
  [T('🪨', 'big rock'), T('🪶', 'feather')],
  [T('🚗', 'car'), T('🚲', 'bike')],
  [T('🍉', 'watermelon'), T('🍇', 'grape')],
  [T('🐻', 'bear'), T('🐝', 'bee')],
  [T('📚', 'stack of books'), T('📄', 'sheet of paper')],
  [T('🎃', 'pumpkin'), T('🍓', 'strawberry')],
];
const heavyQ: Maker = (rng) => {
  const [big, small] = pickOne(rng, HEAVY);
  const heavier = rng() < 0.5;
  const right = heavier ? big : small;
  return pick(rng, {
    key: `heavy:${heavier}:${big.n}`,
    prompt: heavier ? 'Which one is heavier?' : 'Which one is lighter?',
    hint: heavier ? 'Heavier things are harder to lift.' : 'Lighter things are easy to lift.',
    summary: `${heavier ? 'heavier' : 'lighter'}: ${right.n}`,
    right: picOpt(right),
    wrong: [picOpt(heavier ? small : big)],
  });
};
const feel = mix(
  [
    sortQ(HARDSOFT, {
      ask: (t) => `Touch the ${t.n}. Is it hard or soft?`,
      hint: (bin) => (bin === 0 ? 'Hard things do not squish when you press them.' : 'Soft things squish when you squeeze them.'),
    }),
    2,
  ],
  [heavyQ, 1],
  [
    picQ([
      ['Which one is round?', T('⚽', 'ball'), [T('📕', 'book'), T('🧱', 'brick'), T('✏️', 'pencil')], 'Round things can roll.'],
      ['Which one is long and thin?', T('✏️', 'pencil'), [T('⚽', 'ball'), T('🧊', 'ice cube'), T('🍩', 'donut')], 'Long and thin, like a stick.'],
      ['Which one is bumpy and rough?', T('🍍', 'pineapple'), [T('🍎', 'apple'), T('🥚', 'egg'), T('🎱', 'pool ball')], 'Rough things feel bumpy or scratchy.'],
      ['Which one is smooth?', T('🥚', 'egg'), [T('🍍', 'pineapple'), T('🌵', 'cactus'), T('🥥', 'coconut')], 'Smooth things have no bumps.'],
      ['Which one bends easily?', T('🧦', 'sock'), [T('🪨', 'rock'), T('🔑', 'key'), T('🧱', 'brick')], 'Things that bend are soft or thin, like cloth.'],
    ] as PQ[]),
    1,
  ],
);

// ---------- K: push or pull, how it moves (SKP2) ----------

const PUSHPULL: Bins = {
  names: ['Push', 'Pull'],
  items: [
    [T('⚽', 'kick a ball'), T('🛒', 'move a shopping cart along in front of you'), T('🔔', 'ring a doorbell with your finger'), T('🎳', 'roll a bowling ball'), T('🏀', 'throw a ball'), T('🚗', 'roll a toy car away from you')],
    [T('🥕', 'pick a carrot out of the ground'), T('🍎', 'pick an apple off a tree'), T('🗄️', 'open a drawer'), T('🪢', 'play tug of war'), T('🧻', 'take a tissue out of the box'), T('🛷', 'drag a sled up a hill'), T('👢', 'put on your boots')],
  ],
};
const pushPull = mix(
  [
    sortQ(PUSHPULL, {
      ask: (t) => `${cap(t.n)}. Is it a push or a pull?`,
      hint: (bin) => (bin === 0 ? 'A push moves something away from you.' : 'A pull moves something toward you.'),
    }),
    3,
  ],
  [
    tfQ(
      [
        ['A push or a pull can make a ball start to move.', true, 'Things move when they are pushed or pulled.', '⚽'],
        ['A ball sitting on the grass will roll away by itself.', false, 'It stays still until something pushes or pulls it.', '⚽'],
        ['A harder push makes a ball go faster.', true, 'A big push makes it go fast. A gentle push makes it go slow.', '🏃'],
        ['A pull moves things toward you.', true, 'When you pull a wagon, it comes toward you.', '🛷'],
      ],
      true,
    ),
    1,
  ],
);
const MOTION: Bins = {
  names: ['Straight', 'Round and round', 'Back and forth'],
  items: [
    [T('🎳', 'bowling ball rolling down the lane'), T('🚀', 'rocket going up'), T('🛗', 'elevator going up'), T('🏹', 'arrow flying to a target'), T('🚂', 'train on a straight track')],
    [T('🎡', 'Ferris wheel'), T('🎠', 'merry-go-round'), T('🌀', 'spinning fan'), T('💿', 'spinning disc')],
    [T('🪀', 'yo-yo'), T('🪑', 'rocking chair'), T('🕰️', 'clock pendulum'), T('🧹', 'broom sweeping')],
  ],
};
export const FASTSLOW: Bins = {
  names: ['Fast', 'Slow'],
  items: [
    [T('🐆', 'cheetah'), T('🚀', 'rocket'), T('🏎️', 'race car'), T('✈️', 'airplane'), T('🐇', 'rabbit')],
    [T('🐢', 'turtle'), T('🐌', 'snail'), T('🦥', 'sloth'), T('🐛', 'caterpillar')],
  ],
};
const motion = mix(
  [sortQ(MOTION, { ask: (t) => `How does the ${t.n} move?`, hint: (bin) => ['It goes one way without turning.', 'It goes in a circle, again and again.', 'It goes one way, then back the other way.'][bin] }), 3],
  [sortQ(FASTSLOW, { ask: (t) => `Does ${art(t.n)} move fast or slow?`, hint: (bin) => (bin === 0 ? 'It zooms!' : 'It takes a long time to get anywhere.') }), 1],
  [
    tfQ(
      [
        ['A book sitting on a table is moving.', false, 'It is still. It will not move until something pushes or pulls it.', '📕'],
        ['A swing goes back and forth.', true, 'A swing goes forward, then back, again and again.', '🔁'],
        ['A merry-go-round goes round and round.', true, 'It turns in a circle.', '🎠'],
      ],
      true,
    ),
    1,
  ],
);

// ---------- K: living (SKL1), plants and animals (SKL2) ----------

export const PLANTANIMAL: Bins = {
  names: ['Plant', 'Animal'],
  items: [
    [T('🌳', 'oak tree'), T('🌲', 'pine tree'), T('🌵', 'cactus'), T('🌻', 'sunflower'), T('🌷', 'tulip'), T('🌹', 'rose'), T('🌾', 'wheat'), T('🍀', 'clover'), T('🌴', 'palm tree'), T('🌿', 'herb')],
    [T('🐝', 'bee'), T('🐞', 'ladybug'), T('🐟', 'fish'), T('🐦', 'bird'), T('🐛', 'caterpillar'), T('🐌', 'snail'), T('🐢', 'turtle'), T('🐍', 'snake'), T('🦀', 'crab'), T('🐬', 'dolphin'), T('🐘', 'elephant')],
  ],
};
const plantAnimal = mix(
  [
    sortQ(PLANTANIMAL, {
      ask: (t) => `Is ${art(t.n)} a plant or an animal?`,
      hint: (bin) => (bin === 0 ? 'Plants grow in one place and need sunlight. They have leaves.' : 'Animals move around and eat food.'),
    }),
    2,
  ],
  [
    whichQ(PLANTANIMAL, {
      ask: (bin) => (bin === 0 ? 'Which one is a plant?' : 'Which one is an animal?'),
      hint: (bin) => (bin === 0 ? 'Find the one with leaves that grows in the ground.' : 'Find the one that moves around and eats.'),
    }),
    1,
  ],
);

export const MOVES: Bins = {
  names: ['Flies', 'Swims', 'Crawls or slithers', 'Walks'],
  items: [
    [T('🦅', 'eagle'), T('🦋', 'butterfly'), T('🐝', 'bee'), T('🦇', 'bat'), T('🪰', 'fly')],
    [T('🐟', 'fish'), T('🐬', 'dolphin'), T('🐋', 'whale'), T('🦈', 'shark'), T('🐙', 'octopus')],
    [T('🐍', 'snake'), T('🐌', 'snail'), T('🪱', 'worm'), T('🐛', 'caterpillar')],
    [T('🐘', 'elephant'), T('🦒', 'giraffe'), T('🐄', 'cow'), T('🐎', 'horse')],
  ],
};
const animalMove = few(
  sortQ(MOVES, {
    ask: (t) => `How does ${art(t.n)} move?`,
    hint: (bin) => ['It has wings.', 'It lives in the water and has fins or arms for swimming.', 'It has no legs, or very tiny ones, and moves along the ground.', 'It has legs and walks on land.'][bin],
  }),
  3,
);

const BABIES: [Thing, Thing][] = [
  [T('🐣', 'chick'), T('🐔', 'chicken')],
  [T('🐛', 'caterpillar'), T('🦋', 'butterfly')],
  [T('🐶', 'puppy'), T('🐕', 'dog')],
  [T('🐱', 'kitten'), T('🐈', 'cat')],
  [T('🐮', 'calf'), T('🐄', 'cow')],
  [T('🐷', 'piglet'), T('🐖', 'pig')],
  [T('🐴', 'foal'), T('🐎', 'horse')],
  [T('🐤', 'duckling'), T('🦆', 'duck')],
];
const babies = mix(
  [
    (rng) => {
      const [baby, parent] = pickOne(rng, BABIES);
      const wrong = pickSome(rng, BABIES.filter(([b]) => b !== baby).map(([, p]) => p), 2);
      return pick(rng, {
        key: `baby:${baby.n}`,
        prompt: `A ${baby.n} grows up to be a…`,
        hint: 'Babies grow up to look like their parents.',
        summary: `${baby.n} → ${parent.n}`,
        visual: { kind: 'scene', emoji: baby.e, caption: baby.n },
        right: picOpt(parent),
        wrong: wrong.map(picOpt),
      });
    },
    2,
  ],
  [
    (rng) => {
      const [baby, parent] = pickOne(rng, BABIES);
      const wrong = pickSome(rng, BABIES.filter(([b]) => b !== baby).map(([b]) => b), 2);
      return pick(rng, {
        key: `parent:${parent.n}`,
        prompt: `Which baby belongs to the ${parent.n}?`,
        hint: 'Look for the baby that looks like a small version of the parent.',
        summary: `${parent.n} → ${baby.n}`,
        visual: { kind: 'scene', emoji: parent.e, caption: parent.n },
        right: picOpt(baby),
        wrong: wrong.map(picOpt),
      });
    },
    1,
  ],
  [
    tfQ(
      [
        ['Babies look a lot like their parents.', true, 'A puppy looks like a small dog.', '🐶'],
        ['A kitten grows up to be a dog.', false, 'A kitten grows up to be a cat.', '🐱'],
        ['A caterpillar grows up to be a butterfly.', true, 'A caterpillar changes into a butterfly.', '🐛'],
        ['All dogs look exactly the same.', false, 'Dogs can be big or small, with different colors of fur.', '🐕'],
      ],
      true,
    ),
    1,
  ],
);

export const makers: Record<string, Maker> = {
  'sci-senses': senses,
  'sci-living-p': mix([livingSort, 2], [livingWhich, 1]),
  'sci-daynight': dayNight,
  'sci-wear': wear,
  'sci-sinkfloat': sinkFloat,
  'sci-care': care,
  'sci-sky-k': skyK,
  'sci-earth-k': earthK,
  'sci-materials': materials,
  'sci-feel': feel,
  'sci-pushpull': pushPull,
  'sci-motion': motion,
  'sci-living-k': mix([livingSort, 2], [livingWhich, 1], [livingTF, 1]),
  'sci-plant-animal': plantAnimal,
  'sci-animal-move': animalMove,
  'sci-babies': babies,
};
