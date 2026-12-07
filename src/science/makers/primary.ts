// 1st grade (S1E1, S1P1, S1P2, S1L1) and 2nd grade (S2E1, S2E2, S2E3, S2P1, S2P2, S2L1).

import { art, bankQ, few, mix, pick, pickOne, pickSome, picQ, sci, sortQ, T, tfQ, whichQ, wordOpt, type Bins, type Maker, type PQ, type Q } from '../kit';
import type { PlantPart, Stage, WeatherTool } from '../types';

// =================== 1st grade ===================

// ---------- Weather tools (S1E1) ----------

const TOOLS: { tool: WeatherTool; name: string; does: string }[] = [
  { tool: 'thermometer', name: 'thermometer', does: 'how hot or cold it is' },
  { tool: 'windvane', name: 'wind vane', does: 'which way the wind is blowing' },
  { tool: 'raingauge', name: 'rain gauge', does: 'how much rain fell' },
];
const toolOpt = (t: (typeof TOOLS)[number]) => ({ id: t.tool, visual: sci({ d: 'tool', tool: t.tool }), text: t.name });
const whichTool: Maker = (rng) => {
  const t = pickOne(rng, TOOLS);
  return pick(rng, {
    key: `tool:${t.tool}`,
    prompt: `Which tool tells ${t.does}?`,
    hint: `A ${t.name} tells ${t.does}.`,
    summary: `${t.does}: ${t.name}`,
    right: toolOpt(t),
    wrong: TOOLS.filter((x) => x !== t).map(toolOpt),
  });
};
const whatTool: Maker = (rng) => {
  const t = pickOne(rng, TOOLS);
  return pick(rng, {
    key: `tooldoes:${t.tool}`,
    prompt: `What does this tool tell us?`,
    say: `What does a ${t.name} tell us?`,
    hint: `This is a ${t.name}.`,
    summary: `${t.name}: ${t.does}`,
    visual: sci({ d: 'tool', tool: t.tool }),
    right: wordOpt(t.does),
    wrong: TOOLS.filter((x) => x !== t).map((x) => wordOpt(x.does)),
  });
};
const thermo: Maker = (rng) => {
  const hot = rng() < 0.5;
  const f = hot ? pickOne(rng, [85, 90, 95, 100]) : pickOne(rng, [10, 20, 25, 30]);
  return pick(rng, {
    key: `thermo:${f}`,
    prompt: 'Look at the thermometer. Is it a hot day or a cold day?',
    hint: 'The higher the red line goes, the hotter it is.',
    summary: `${f}°F: ${hot ? 'hot' : 'cold'}`,
    visual: sci({ d: 'thermo', f }),
    right: wordOpt(hot ? 'Hot' : 'Cold'),
    wrong: [wordOpt(hot ? 'Cold' : 'Hot')],
    order: ['hot', 'cold'],
  });
};
const thermoCompare: Maker = (rng) => {
  const [a, b] = pickSome(rng, [20, 35, 50, 65, 80, 95], 2);
  const warmer = rng() < 0.5;
  const right = warmer ? Math.max(a, b) : Math.min(a, b);
  const opt = (f: number) => ({ id: String(f), visual: sci({ d: 'thermo', f }), say: `${f} degrees` });
  return pick(rng, {
    key: `thermo2:${warmer}:${Math.min(a, b)}-${Math.max(a, b)}`,
    prompt: warmer ? 'Which thermometer shows the warmer day?' : 'Which thermometer shows the colder day?',
    hint: warmer ? 'Find the red line that goes up higher.' : 'Find the red line that is lower.',
    summary: `${warmer ? 'warmer' : 'colder'}: ${right}°F`,
    right: opt(right),
    wrong: [opt(right === a ? b : a)],
  });
};
const WEATHER_KINDS = [
  { label: 'Sunny', emoji: '☀️' },
  { label: 'Rainy', emoji: '🌧️' },
  { label: 'Cloudy', emoji: '☁️' },
  { label: 'Windy', emoji: '🌬️' },
];
const weatherGraph: Maker = (rng) => {
  const kinds = pickSome(rng, WEATHER_KINDS, 3);
  // One clear winner, and the others smaller.
  const top = 4 + Math.floor(rng() * 4);
  const ns = [top, ...pickSome(rng, [1, 2, 3].filter((n) => n < top), 2)];
  const most = rng() < 0.7;
  const rows = kinds.map((k, i) => ({ label: k.label, emoji: k.emoji, n: ns[i] }));
  const order = pickSome(rng, rows, 3);
  const least = rows.reduce((m, r) => (r.n < m.n ? r : m));
  const right = most ? rows[0] : least;
  return pick(rng, {
    key: `wgraph:${most}:${order.map((r) => `${r.label}${r.n}`).join(',')}`,
    prompt: most ? 'Which weather happened the most days this month?' : 'Which weather happened the fewest days this month?',
    hint: most ? 'Find the row with the most pictures.' : 'Find the row with the fewest pictures.',
    summary: `${most ? 'most' : 'fewest'}: ${right.label.toLowerCase()} (${right.n} days)`,
    visual: { kind: 'picgraph', title: 'Weather this month', rows: order },
    right: wordOpt(right.label),
    wrong: rows.filter((r) => r !== right).map((r) => wordOpt(r.label)),
  });
};
const weatherTools = mix([whichTool, 2], [whatTool, 2], [thermo, 1], [thermoCompare, 2], [weatherGraph, 2]);

// ---------- Rain, snow, sleet, hail (S1E1) ----------

const PRECIP: Bins = {
  names: ['Liquid', 'Solid'],
  items: [
    [T('🌧️', 'rain'), T('💧', 'drizzle')],
    [T('❄️', 'snow'), T('🧊', 'hail'), T('🌨️', 'sleet')],
  ],
};
const precip = mix(
  [sortQ(PRECIP, { ask: (t) => `Is ${t.n} liquid water or solid ice?`, hint: (bin) => (bin === 0 ? 'Rain and drizzle are drops of liquid water.' : 'Snow, sleet and hail are frozen water: ice.') }), 1],
  [
    bankQ([
      ['What falls from clouds as balls of ice?', 'hail', ['rain', 'snow', 'fog'], 'These ice balls can bounce on the ground, and some are as big as marbles.', '🧊'],
      ['What falls from clouds as soft, white flakes?', 'snow', ['hail', 'rain', 'sleet'], 'Each flake is made of tiny ice crystals.', '❄️'],
      ['What falls as tiny ice pellets, rain that froze on the way down?', 'sleet', ['snow', 'drizzle', 'hail'], 'It starts as rain and freezes into little bits of ice before it lands.', '🌨️'],
      ['What falls from clouds as drops of liquid water?', 'rain', ['snow', 'hail', 'sleet'], 'It makes puddles.', '🌧️'],
      ['Rain, snow, sleet and hail are all called…', 'precipitation', ['clouds', 'wind', 'temperature'], 'Water that falls from the clouds has one big name.', '🌦️'],
      ['Snow falls when the air is…', 'very cold', ['very hot', 'windy', 'dark'], 'Water freezes when it is cold.', '⛄'],
      ['Which tool measures how much rain fell?', 'rain gauge', ['thermometer', 'wind vane', 'clock'], 'It is a tube that catches rain.', '🌧️'],
    ] as Q[]),
    2,
  ],
);

// ---------- Seasons (S1E1) ----------

const SEASONS = ['spring', 'summer', 'fall', 'winter'];
const seasonOrder: Maker = (rng) => {
  const i = Math.floor(rng() * 4);
  const after = rng() < 0.6;
  const right = SEASONS[after ? (i + 1) % 4 : (i + 3) % 4];
  return pick(rng, {
    key: `season:${after}:${i}`,
    prompt: `Which season comes ${after ? 'after' : 'before'} ${SEASONS[i]}?`,
    hint: 'The seasons go spring, summer, fall, winter, and then spring again.',
    summary: `${after ? 'after' : 'before'} ${SEASONS[i]}: ${right}`,
    right: wordOpt(right),
    wrong: SEASONS.filter((s) => s !== right && s !== SEASONS[i]).map(wordOpt),
    order: SEASONS,
  });
};
export const SEASON_CLUES: Bins = {
  names: ['Spring', 'Summer', 'Fall', 'Winter'],
  items: [
    [T('🌷', 'flowers start to bloom'), T('🐣', 'baby birds hatch'), T('🌱', 'new leaves sprout on trees')],
    [T('🏖️', 'the hottest days for swimming'), T('☀️', 'the longest days of the year'), T('🍉', 'picking ripe watermelons')],
    [T('🍂', 'leaves turn orange and fall'), T('🍎', 'apple picking'), T('🎃', 'picking pumpkins')],
    [T('⛄', 'the coldest days of the year'), T('🧣', 'wearing scarves and coats'), T('🌳', 'many trees have no leaves')],
  ],
};
const seasons = mix(
  [seasonOrder, 1],
  [sortQ(SEASON_CLUES, { ask: (t) => `In Georgia, ${t.n}. Which season is it?`, hint: (bin) => ['After winter, plants wake up and grow.', 'The hottest season.', 'The weather cools down and leaves change color.', 'The coldest season.'][bin] }), 2],
);

// ---------- Light sources and shadows (S1P1) ----------

export const LIGHT: Bins = {
  names: ['Makes light', 'No light'],
  items: [
    [T('☀️', 'sun'), T('💡', 'lamp turned on'), T('🕯️', 'lit candle'), T('🔦', 'flashlight turned on'), T('🔥', 'campfire'), T('⚡', 'lightning'), T('🚦', 'traffic light')],
    [T('📕', 'book'), T('🪨', 'rock'), T('🧸', 'teddy bear'), T('🥄', 'spoon'), T('🪑', 'chair'), T('🍎', 'apple'), T('🧦', 'sock')],
  ],
};
const lightSrc = mix(
  [whichQ(LIGHT, { ask: () => 'Which one gives off its own light?', hint: () => 'A light source glows or shines all by itself.', bins: [0] }), 2],
  [sortQ(LIGHT, { ask: (t) => `Does ${art(t.n)} give off its own light?`, hint: (bin) => (bin === 0 ? 'It shines or glows by itself.' : 'It does not shine. We see it when light bounces off it.') }), 1],
  [
    tfQ([
      ['We need light to see things.', true, 'In a dark room with no light at all, you cannot see.', '👀'],
      ['The sun is our biggest source of light.', true, 'The sun lights up the whole day.', '☀️'],
      ['A flashlight that is turned off still gives light.', false, 'It only makes light when it is on.', '🔦'],
      ['Some light sources also make heat.', true, 'The sun, a fire and a candle flame are hot.', '🔥'],
      ['A flashing light can warn people of danger.', true, 'Fire trucks and lighthouses use bright, flashing lights.', '🚨'],
    ]),
    1,
  ],
);
const FLASH_THINGS = ['🌳', '🐈', '⚽', '🧸', '🏠', '🐕', '🌵', '🧍'];
const flash: Maker = (rng) => {
  const light = rng() < 0.5 ? 'left' : 'right';
  const emoji = pickOne(rng, FLASH_THINGS);
  const shadow = light === 'left' ? 'right' : 'left';
  const opt = (side: 'left' | 'right') => ({ id: side, visual: sci({ d: 'flash', light, shadow: side, emoji }), say: `shadow on the ${side}` });
  return pick(rng, {
    key: `flash:${light}:${emoji}`,
    prompt: `The light shines from the ${light}. Where does the shadow go?`,
    hint: 'A shadow falls on the side away from the light, where the light is blocked.',
    summary: `light on the ${light}: shadow on the ${shadow}`,
    right: opt(shadow),
    wrong: [opt(light)],
    order: ['left', 'right'],
  });
};
const shadows1 = mix(
  [flash, 1],
  [
    tfQ([
      ['A shadow forms when something blocks the light.', true, 'Light cannot go through you, so it leaves a dark shape behind you.', '🌑'],
      ['Your shadow is on the same side as the sun.', false, 'Your shadow is on the side away from the sun.', '☀️'],
      ['In a room with no light at all, you can still see your shadow.', false, 'With no light, there is no shadow.', '🌑'],
      ['A tree makes a shadow on a sunny day.', true, 'The tree blocks the sunlight.', '🌳'],
      ['Clear glass makes a dark shadow.', false, 'Light goes right through clear glass.', '🪟'],
      ['If you move closer to a flashlight, your shadow on the wall gets bigger.', true, 'Closer to the light, you block more of it.', '🔦'],
    ]),
    2,
  ],
);

// ---------- Sound (S1P1) ----------

export const LOUD: Bins = {
  names: ['Loud', 'Soft'],
  items: [
    [T('🚒', 'fire truck siren'), T('🦁', 'lion roaring'), T('🌩️', 'thunder'), T('🚂', 'train horn'), T('🎺', 'trumpet blast')],
    [T('🤫', 'whisper'), T('🐱', 'kitten purring'), T('🍃', 'leaves rustling'), T('⌚', 'watch ticking'), T('🐭', 'mouse squeaking')],
  ],
};
const sound1 = mix(
  [sortQ(LOUD, { ask: (t) => `Is ${art(t.n)} loud or soft?`, hint: (bin) => (bin === 0 ? 'You can hear it from far away.' : 'You have to listen closely to hear it.') }), 1],
  [
    tfQ([
      ['Sound is made when something vibrates (shakes back and forth very fast).', true, 'Every sound comes from something vibrating.', '🎸'],
      ['A guitar string makes sound when it vibrates.', true, 'Pluck it and watch it shake.', '🎸'],
      ['When a drum stops vibrating, the sound stops.', true, 'No vibration, no sound.', '🥁'],
      ['You can feel your throat vibrate when you hum.', true, 'Put your hand on your throat and hum.', '🎶'],
      ['A bell that is not moving makes a ringing sound.', false, 'A bell rings only when it is hit and vibrates.', '🔔'],
      ['A loud siren can warn people of danger.', true, 'Fire trucks and alarms use loud sounds to warn us.', '🚨'],
      ['Hitting a drum harder makes a louder sound.', true, 'Bigger vibrations make louder sounds.', '🥁'],
    ]),
    2,
  ],
);

// ---------- Magnets (S1P2) ----------

export const MAGNETIC: Bins = {
  names: ['Magnetic', 'Not magnetic'],
  items: [
    [T('📎', 'steel paper clip'), T('🔩', 'iron bolt'), T('📌', 'steel thumbtack'), T('🧷', 'steel safety pin'), T('🪛', 'iron nail')],
    [T('🪵', 'wooden block'), T('🖍️', 'crayon'), T('📄', 'paper'), T('🪙', 'penny'), T('🥤', 'plastic cup'), T('🧸', 'teddy bear'), T('🍎', 'apple'), T('🧦', 'sock'), T('🪨', 'pebble'), T('🎈', 'balloon')],
  ],
};
const magnetic = mix(
  [sortQ(MAGNETIC, { ask: (t) => `Will a magnet pick up ${art(t.n)}?`, hint: (bin) => (bin === 0 ? 'Magnets pull on iron and steel.' : 'Magnets do not pull on wood, paper, plastic or cloth. A penny is not iron either.') }), 2],
  [whichQ(MAGNETIC, { ask: () => 'Which one will stick to a magnet?', hint: () => 'Look for something made of iron or steel.', bins: [0] }), 1],
  [
    tfQ([
      ['A magnet sticks to every kind of metal.', false, 'Magnets pull on iron and steel, but not on metals like copper or aluminum.', '🧲'],
      ['A magnet can pull a paper clip without touching it.', true, 'Magnets pull from a little way away.', '📎'],
      ['Magnets can hold pictures on a refrigerator door.', true, 'The door has steel in it.', '🧲'],
      ['A magnet can pick up a wooden block.', false, 'Wood is not magnetic.', '🪵'],
    ]),
    1,
  ],
);
const poleQ: Maker = (rng) => {
  const left = rng() < 0.5 ? 'NS' : 'SN';
  const right = rng() < 0.5 ? 'NS' : 'SN';
  const a = left[1];
  const b = right[0];
  const same = a === b;
  const name = (p: string) => (p === 'N' ? 'north' : 'south');
  return pick(rng, {
    key: `poles:${left}-${right}`,
    prompt: 'Will these two magnets pull together or push apart?',
    hint: `The ends that face each other are ${name(a)} and ${name(b)}. Opposite poles pull together; the same poles push apart.`,
    summary: `${a} facing ${b}: ${same ? 'push apart' : 'pull together'}`,
    visual: sci({ d: 'magnets', left, right }),
    right: wordOpt(same ? 'Push apart' : 'Pull together'),
    wrong: [wordOpt(same ? 'Pull together' : 'Push apart')],
    order: ['pull-together', 'push-apart'],
  });
};
const poles = mix(
  [poleQ, 2],
  [
    bankQ(
      [
        ['A north pole faces a south pole. What happens?', 'They pull together', ['They push apart', 'Nothing happens'], 'Opposite poles attract (pull together).', '🧲'],
        ['Two north poles face each other. What happens?', 'They push apart', ['They pull together', 'Nothing happens'], 'The same poles repel (push apart).', '🧲'],
        ['Two south poles face each other. What happens?', 'They push apart', ['They pull together', 'Nothing happens'], 'The same poles repel (push apart).', '🧲'],
        ['The two ends of a magnet are called…', 'poles', ['corners', 'sides', 'tips'], 'One is north and one is south.', '🧲'],
        ['Where is a bar magnet strongest?', 'at its ends', ['in the middle', 'on the label', 'it is the same everywhere'], 'Paper clips bunch up at the poles.', '🧲'],
        ['"Attract" means…', 'pull together', ['push apart', 'spin around', 'fall down'], 'Opposite poles attract.', '🧲'],
        ['"Repel" means…', 'push apart', ['pull together', 'stick on', 'get hot'], 'The same poles repel.', '🧲'],
      ] as Q[],
      { order: ['They pull together', 'They push apart', 'Nothing happens'] },
    ),
    1,
  ],
);

// ---------- What plants and animals need, plant parts (S1L1) ----------

const needs = mix(
  [
    picQ([
      ['Which one does a plant need to grow?', T('☀️', 'sunlight'), [T('🍭', 'candy'), T('🧸', 'teddy bear'), T('📺', 'TV')], 'Plants need air, water, light and nutrients from the soil.'],
      ['Which one does a plant need to grow?', T('💧', 'water'), [T('🍕', 'pizza'), T('👟', 'shoes'), T('🎈', 'balloon')], 'Plants need air, water, light and nutrients from the soil.'],
      ['Which one does an animal need?', T('🍎', 'food'), [T('📱', 'phone'), T('🎮', 'video game'), T('👑', 'crown')], 'Animals need air, water, food and shelter.'],
      ['Which one is a shelter for a bird?', T('🪺', 'nest'), [T('🍎', 'apple'), T('💧', 'water'), T('🌞', 'sun')], 'A shelter is a safe place to live.'],
      ['Which one is a shelter for a bee?', T('🐝', 'beehive'), [T('🌼', 'flower'), T('💧', 'water'), T('☀️', 'sun')], 'Bees live together in a hive.'],
      ['Which one does an animal need to drink?', T('💧', 'water'), [T('🪨', 'rocks'), T('🌬️', 'wind'), T('🧸', 'toys')], 'All animals need water.'],
    ] as PQ[]),
    1,
  ],
  [
    tfQ([
      ['Plants need light to grow.', true, 'Leaves use light to make food for the plant.', '🌱'],
      ['Animals need air to breathe.', true, 'Every animal needs air.', '🐕'],
      ['A plant kept in a dark closet will grow well.', false, 'Plants need light. In the dark, a plant gets weak.', '🚪'],
      ['Plants get nutrients from the soil.', true, 'Roots take in water and nutrients from the soil.', '🌱'],
      ['A fox lives in a den for shelter.', true, 'A den is a fox’s safe home.', '🦊'],
      ['Animals need food to live and grow.', true, 'Food gives animals energy.', '🍎'],
      ['A fish needs air too. It gets it from the water.', true, 'Fish take in air from the water with their gills.', '🐟'],
      ['Plants need toys to grow.', false, 'Plants need air, water, light and nutrients.', '🧸'],
    ]),
    2,
  ],
);
const PARTS: { part: PlantPart; name: string; job: string }[] = [
  { part: 'root', name: 'roots', job: 'takes in water and nutrients from the soil and holds the plant in the ground' },
  { part: 'stem', name: 'stem', job: 'holds the plant up and carries water to the leaves' },
  { part: 'leaf', name: 'leaf', job: 'uses sunlight to make food for the plant' },
  { part: 'flower', name: 'flower', job: 'makes seeds' },
];
const FLOWER_COLORS = ['#E8446A', '#F2A20C', '#8E44C9', '#E25822'];
const labelPart: Maker = (rng) => {
  const p = pickOne(rng, PARTS);
  const color = pickOne(rng, FLOWER_COLORS);
  return pick(rng, {
    key: `part:${p.part}:${color}`,
    prompt: 'What part of the plant is the arrow pointing to?',
    hint: `This part ${p.job}.`,
    summary: `arrow: ${p.name}`,
    visual: sci({ d: 'plant', mark: p.part, color }),
    right: wordOpt(p.name),
    wrong: PARTS.filter((x) => x !== p).map((x) => wordOpt(x.name)),
    order: ['flower', 'leaf', 'stem', 'roots'],
  });
};
const partJob: Maker = (rng) => {
  const p = pickOne(rng, PARTS);
  return pick(rng, {
    key: `job:${p.part}`,
    prompt: `Which part of a plant ${p.job}?`,
    hint: 'Look at the plant. Think about where each part is.',
    summary: `${p.job}: ${p.name}`,
    visual: sci({ d: 'plant', color: FLOWER_COLORS[0] }),
    right: wordOpt(p.name),
    wrong: PARTS.filter((x) => x !== p).map((x) => wordOpt(x.name)),
    order: ['flower', 'leaf', 'stem', 'roots'],
  });
};
const plantParts = mix([labelPart, 2], [partJob, 1]);

// =================== 2nd grade ===================

// ---------- Stars and the sun (S2E1) ----------

const stars = mix(
  [
    tfQ([
      ['The sun is a star.', true, 'The sun is the star closest to Earth.', '☀️'],
      ['The sun is the closest star to Earth.', true, 'That is why it looks so big and bright.', '☀️'],
      ['The sun is the biggest star there is.', false, 'Many stars are much bigger than the sun. The sun is a medium-sized star.', '⭐'],
      ['The sun is a medium-sized star.', true, 'Some stars are bigger and some are smaller.', '☀️'],
      ['Stars look tiny because they are very far away.', true, 'Things far away look smaller.', '✨'],
      ['All stars are the same size.', false, 'Stars come in many sizes.', '⭐'],
      ['All stars are equally bright.', false, 'Some stars are brighter than others.', '🌟'],
      ['Stars give off their own light.', true, 'Stars are huge balls of hot, glowing gas.', '⭐'],
      ['Stars are still in the sky in the daytime.', true, 'The sun is so bright that we cannot see the other stars in the day.', '☀️'],
      ['Some stars are bigger and brighter than the sun.', true, 'They look small only because they are so far away.', '🌟'],
    ]),
    2,
  ],
  [
    bankQ([
      ['Why does the sun look so much bigger than other stars?', 'It is much closer to us', ['It is the biggest star', 'It is the hottest star', 'It is the only star'], 'Things that are closer look bigger.', '☀️'],
      ['What is the sun?', 'a star', ['a planet', 'a moon', 'a cloud'], 'It is a glowing ball of hot gas, like the stars at night.', '☀️'],
      ['Why can we not see stars during the day?', 'The sun is too bright', ['Stars go away in the day', 'Stars sleep in the day', 'Clouds always cover them'], 'The stars are still there.', '🌤️'],
      ['Compared with other stars, the sun is…', 'medium-sized', ['the biggest', 'the smallest', 'not a star'], 'Some stars are bigger and some are smaller.', '☀️'],
      ['A star that looks very bright might be…', 'big or close to us', ['made of ice', 'a cloud', 'turned off'], 'Bigger stars and closer stars look brighter.', '🌟'],
    ] as Q[]),
    1,
  ],
);

// ---------- Shadows through the day (S2E2) ----------

const TIMES = ['morning', 'noon', 'afternoon'] as const;
const shadowTime: Maker = (rng) => {
  const time = pickOne(rng, TIMES);
  return pick(rng, {
    key: `stime:${time}`,
    prompt: 'Look at the sun and the shadow. What time of day is it?',
    hint: 'The sun rises in the east, is high at noon, and sets in the west. Shadows are shortest at noon.',
    summary: `shadow picture: ${time}`,
    visual: sci({ d: 'shadow', time, sun: true }),
    right: wordOpt(cap1(time)),
    wrong: TIMES.filter((t) => t !== time).map((t) => wordOpt(cap1(t))),
    order: ['morning', 'noon', 'afternoon'],
  });
};
const shadowPick: Maker = (rng) => {
  const want = pickOne(rng, ['short', 'noon'] as const);
  const opt = (time: (typeof TIMES)[number]) => ({ id: time, visual: sci({ d: 'shadow', time, sun: want === 'noon' ? false : true }), say: time });
  return pick(rng, {
    key: `spick:${want}`,
    prompt: want === 'short' ? 'Which picture shows the shortest shadow?' : 'Which shadow was made at noon, when the sun is highest?',
    hint: 'When the sun is high in the sky, shadows are short.',
    summary: 'noon: the shortest shadow',
    right: opt('noon'),
    wrong: [opt('morning'), opt('afternoon')],
    order: ['morning', 'noon', 'afternoon'],
  });
};
const shadows2 = mix(
  [shadowTime, 2],
  [shadowPick, 1],
  [
    bankQ([
      ['When is your shadow the shortest?', 'at noon', ['early morning', 'late afternoon', 'at sunset'], 'At noon the sun is highest in the sky.', '☀️'],
      ['When the sun is low in the sky, shadows are…', 'long', ['short', 'gone', 'round'], 'Low sun makes long shadows.', '🌅'],
      ['The sun rises in the…', 'east', ['west', 'north', 'south'], 'It sets in the opposite direction.', '🌄'],
      ['The sun sets in the…', 'west', ['east', 'north', 'south'], 'It rises in the opposite direction.', '🌇'],
      ['In the morning the sun is in the east. Which way does your shadow point?', 'west', ['east', 'up', 'down'], 'Shadows point away from the sun.', '🧍'],
      ['Which season has the longest days in Georgia?', 'summer', ['winter', 'fall', 'spring'], 'In summer the sun is up long past dinner time.', '☀️'],
      ['Which season has the shortest days in Georgia?', 'winter', ['summer', 'spring', 'fall'], 'In winter it gets dark early.', '⛄'],
      ['Why does a shadow move during the day?', 'The sun’s place in the sky changes', ['The object moves', 'The wind blows it', 'The clouds push it'], 'The sun seems to move across the sky from east to west.', '🕐'],
    ] as Q[]),
    2,
  ],
);

// ---------- Moon shapes (S2E2) ----------

const moonNext: Maker = (rng) => {
  const start = Math.floor(rng() * 8);
  const days = [start, (start + 1) % 8, (start + 2) % 8];
  const next = (start + 3) % 8;
  const wrongDays = pickSome(rng, [0, 1, 2, 3, 4, 5, 6, 7].filter((d) => d !== next && !days.includes(d)), 2);
  const opt = (day: number) => ({ id: `m${day}`, visual: sci({ d: 'moon', day }), say: 'this moon' });
  return pick(rng, {
    key: `moonnext:${start}`,
    prompt: 'The moon changes shape night after night in a pattern. Which shape comes next?',
    hint: 'The lit part grows from a thin sliver to a full circle, then shrinks again.',
    summary: 'the next moon shape in the pattern',
    visual: sci({ d: 'moonrow', days: [...days, null] }),
    right: opt(next),
    wrong: wrongDays.map(opt),
  });
};
const moonFull: Maker = (rng) => {
  const full = rng() < 0.5;
  const right = full ? 4 : 0;
  const wrong = pickSome(rng, [1, 2, 3, 5, 6, 7], 2);
  const opt = (day: number) => ({ id: `m${day}`, visual: sci({ d: 'moon', day }), say: 'this moon' });
  return pick(rng, {
    key: `moonfull:${full}:${wrong.join(',')}`,
    prompt: full ? 'Which one is a full moon?' : 'Which one is a new moon, when we cannot see the moon?',
    hint: full ? 'A full moon is a whole bright circle.' : 'A new moon looks dark.',
    summary: full ? 'full moon: the whole circle is lit' : 'new moon: dark',
    right: opt(right),
    wrong: wrong.map(opt),
  });
};
const moon = mix(
  [moonNext, 2],
  [moonFull, 1],
  [
    tfQ([
      ['The moon makes its own light.', false, 'The moon shines because sunlight bounces off it.', '🌙'],
      ['The moon’s shape seems to change in a pattern.', true, 'It goes from new to full and back again, over and over.', '🌗'],
      ['It takes about a month to go from one full moon to the next.', true, 'About 29 or 30 days.', '🌕'],
      ['The moon really changes its shape.', false, 'The moon is always round. We just see different amounts of its lit side.', '🌑'],
    ]),
    1,
  ],
);

// ---------- What changes the land (S2E3) ----------

const LAND: Bins = {
  names: ['Weather', 'Plants', 'Animals', 'People'],
  items: [
    [T('🌧️', 'a heavy rain washes soil down a hill'), T('🌬️', 'wind blows sand into a big pile'), T('🌊', 'waves wash sand off a beach'), T('🧊', 'water freezes in a crack and breaks a rock'), T('🌀', 'a flood carries mud into a field')],
    [T('🌳', 'tree roots crack a sidewalk'), T('🌾', 'grass roots hold soil in place'), T('🌿', 'vines grow over a wall'), T('🌲', 'a new forest grows on an old field')],
    [T('🦫', 'a beaver dam turns a stream into a pond'), T('🪱', 'worms dig tunnels in the soil'), T('🐜', 'ants build a hill of soil'), T('🐇', 'rabbits dig burrows')],
    [T('🛣️', 'workers build a road through a forest'), T('🚜', 'a farmer plows a field'), T('🏗️', 'builders dig for a new house'), T('🌱', 'a class plants trees in a park')],
  ],
};
const land = sortQ(LAND, {
  ask: (t) => `${cap1(t.n)}. What made this change?`,
  hint: (bin) => ['Rain, wind, waves and ice change the land.', 'Roots and growing plants change the land.', 'Digging and building animals change the land.', 'People change the land when they build, farm and plant.'][bin],
});

// ---------- Matter (S2P1) ----------

export const FLEX: Bins = {
  names: ['Bends easily', 'Stiff'],
  items: [
    [T('🧦', 'sock'), T('📄', 'sheet of paper'), T('🧶', 'piece of yarn'), T('🎀', 'ribbon'), T('🪱', 'rubber worm toy'), T('🧽', 'sponge')],
    [T('🧱', 'brick'), T('🪨', 'rock'), T('🪵', 'log'), T('🔑', 'key'), T('🍽️', 'plate'), T('🪑', 'chair')],
  ],
};
const HARD2: Bins = {
  names: ['Hard', 'Soft'],
  items: [
    [T('🪨', 'rock'), T('🧱', 'brick'), T('🔩', 'metal bolt'), T('🥥', 'coconut shell'), T('🦴', 'bone')],
    [T('🧸', 'teddy bear'), T('🧽', 'sponge'), T('🍞', 'slice of bread'), T('🪶', 'feather'), T('🧣', 'scarf')],
  ],
};
const properties = mix(
  [sortQ(FLEX, { ask: (t) => `Is ${art(t.n)} flexible (it bends easily) or stiff?`, hint: (bin) => (bin === 0 ? 'Flexible things bend without breaking.' : 'Stiff things keep their shape when you try to bend them.') }), 1],
  [sortQ(HARD2, { ask: (t) => `Is ${art(t.n)} hard or soft?`, hint: (bin) => (bin === 0 ? 'Hard things do not dent when you press them.' : 'Soft things squish when you press them.') }), 1],
  [
    bankQ([
      ['How a thing feels (rough, smooth, bumpy) is its…', 'texture', ['color', 'weight', 'size'], 'Run your fingers over it.', '✋'],
      ['A rubber band stretches and bends. It is…', 'flexible', ['stiff', 'hard', 'heavy'], 'Flexible means it bends easily.', '➰'],
      ['Which one would make the best rain coat?', 'plastic', ['paper', 'cotton', 'wool'], 'It should keep water out.', '🧥'],
      ['Which one would make the best window?', 'glass', ['wood', 'metal', 'cloth'], 'You need to see through it.', '🪟'],
      ['Which is the best material for a strong bridge?', 'steel', ['paper', 'cloth', 'clay'], 'It must be hard and strong.', '🌉'],
      ['A tower of blocks is taken apart and the blocks are used to build a house. The blocks are…', 'the same blocks', ['new blocks', 'melted', 'smaller blocks'], 'Big things can be built from small pieces, taken apart and built again.', '🧱'],
    ] as Q[]),
    1,
  ],
);

export const STATES: Bins = {
  names: ['Solid', 'Liquid', 'Gas'],
  items: [
    [T('🧊', 'an ice cube'), T('🪨', 'a rock'), T('🪵', 'a log'), T('🪙', 'a coin'), T('✏️', 'a pencil'), T('🍎', 'an apple'), T('🧱', 'a brick')],
    [T('💧', 'water'), T('🥛', 'milk'), T('🧃', 'juice'), T('🍯', 'honey'), T('🫗', 'syrup'), T('🧴', 'liquid soap')],
    [T('♨️', 'steam'), T('🎈', 'the air inside a balloon'), T('🌬️', 'the air we breathe')],
  ],
};
const STATE_HINT = ['A solid keeps its own shape.', 'A liquid flows and takes the shape of its container.', 'A gas spreads out to fill all the space. Often you cannot see it.'];
const states = mix(
  [sortQ(STATES, { ask: (t) => `Is ${t.n} a solid, a liquid or a gas?`, hint: (bin) => STATE_HINT[bin] }), 3],
  [
    bankQ([
      ['Which kind of matter keeps its own shape?', 'solid', ['liquid', 'gas'], 'You can hold it, and it does not change shape in a cup.', '🧊'],
      ['Which kind of matter takes the shape of its container but keeps the same amount?', 'liquid', ['solid', 'gas'], 'Pour it into a cup or a bowl and it fills the bottom.', '🥛'],
      ['Which kind of matter spreads out to fill any container?', 'gas', ['solid', 'liquid'], 'It fills a balloon from end to end.', '🎈'],
      ['You can pour it, and it takes the shape of the cup. It is a…', 'liquid', ['solid', 'gas'], 'Milk, water and juice can be poured.', '🫗'],
    ] as Q[], { order: ['solid', 'liquid', 'gas'] }),
    1,
  ],
);

const CHANGEBACK: Bins = {
  names: ['Yes', 'No'],
  items: [
    [T('🧊', 'ice that melted into water'), T('🍫', 'chocolate that melted'), T('🖍️', 'a crayon that melted'), T('💧', 'water frozen into ice'), T('🧈', 'butter that melted'), T('🍦', 'ice cream that melted (freeze it again)')],
    [T('🍳', 'an egg that was cooked'), T('🍞', 'bread that was toasted'), T('🍿', 'popcorn that popped'), T('🔥', 'paper that burned'), T('🎂', 'cake batter that was baked')],
  ],
};
const heatCool = mix(
  [sortQ(CHANGEBACK, { ask: (t) => `${cap1(t.n)}: can it change back?`, hint: (bin) => (bin === 0 ? 'Melting and freezing can go back again: heat it or cool it.' : 'Cooking, baking and burning make something new. It cannot go back.') }), 2],
  [
    bankQ([
      ['Ice cream left in the hot sun will…', 'melt', ['freeze', 'get bigger', 'stay the same'], 'Heat turns solids into liquids.', '🍦'],
      ['Water put in the freezer will…', 'freeze', ['melt', 'boil', 'disappear'], 'Cold turns liquids into solids.', '🧊'],
      ['Melted chocolate put in the fridge will…', 'get hard again', ['stay runny', 'turn into gas', 'turn into milk'], 'Cooling turns a liquid back into a solid.', '🍫'],
      ['Butter in a hot pan will…', 'melt', ['freeze', 'get harder', 'stay the same'], 'Heat melts solids.', '🧈'],
      ['Heating water until it bubbles makes…', 'steam', ['ice', 'sand', 'juice'], 'Very hot water turns into a gas.', '♨️'],
      ['Turning a solid into a liquid by heating it is called…', 'melting', ['freezing', 'mixing', 'growing'], 'Ice turns to water when it melts.', '🫠'],
      ['Turning a liquid into a solid by cooling it is called…', 'freezing', ['melting', 'boiling', 'baking'], 'Water turns to ice when it freezes.', '❄️'],
    ] as Q[]),
    1,
  ],
);

// ---------- Speed and direction (S2P2) ----------

const forces2 = mix(
  [
    bankQ([
      ['A bigger push makes a ball roll…', 'faster and farther', ['slower', 'the same', 'backward'], 'More force, more speed.', '⚽'],
      ['A soccer player kicks a rolling ball from the side. What changes?', 'its direction', ['its color', 'its size', 'nothing'], 'A push from the side makes it go a new way.', '⚽'],
      ['How can you stop a rolling wagon?', 'push or pull against it', ['blow on it', 'clap your hands', 'look at it'], 'A force the other way slows it down.', '🛷'],
      ['Which needs a bigger push to move the same distance?', 'a heavy box', ['a light box', 'an empty box', 'a paper box'], 'Heavy things need more force to move.', '📦'],
      ['With the same push, which wagon goes faster?', 'an empty wagon', ['a wagon full of rocks', 'a wagon full of sand', 'a wagon full of books'], 'Lighter things speed up more with the same push.', '🛒'],
      ['A gentle tap on a ball makes it roll…', 'slowly', ['very fast', 'up into the sky', 'backward'], 'A small force makes a small change.', '⚽'],
      ['A ball rolls toward you and you push it back. Its direction…', 'changes', ['stays the same', 'disappears', 'gets heavier'], 'Your push sends it back the other way.', '🏐'],
      ['What is a push or a pull called?', 'a force', ['a motion', 'a speed', 'a shape'], 'Forces make things start, stop, speed up, slow down or turn.', '💪'],
      ['A ball rolling on grass slows down and stops because…', 'the grass pushes against it', ['it gets tired', 'it gets lighter', 'the sun stops it'], 'Rubbing on the grass slows the ball.', '⚽'],
    ] as Q[]),
    2,
  ],
  [
    tfQ([
      ['Pushing harder on a swing makes it go higher.', true, 'A bigger push gives a bigger change.', '🔁'],
      ['A force can change the direction a thing moves.', true, 'Kicking a rolling ball can send it a new way.', '⚽'],
      ['A light ball and a heavy ball move the same with the same push.', false, 'The light ball moves faster and farther.', '🎳'],
    ]),
    1,
  ],
);

// ---------- Life cycles and seeds (S2L1) ----------

const S = (name: string, emoji?: string, icon?: Stage['icon']): Stage => ({ name, emoji, icon });
const CYCLES: { animal: string; stages: Stage[] }[] = [
  { animal: 'butterfly', stages: [S('egg', '🥚'), S('caterpillar', '🐛'), S('chrysalis', undefined, 'chrysalis'), S('butterfly', '🦋')] },
  { animal: 'frog', stages: [S('eggs', undefined, 'frogeggs'), S('tadpole', undefined, 'tadpole'), S('froglet', undefined, 'froglet'), S('frog', '🐸')] },
  { animal: 'chicken', stages: [S('egg', '🥚'), S('chick', '🐣'), S('young chicken', '🐤'), S('hen', '🐔')] },
  { animal: 'bean plant', stages: [S('seed', undefined, 'seed'), S('sprout', '🌱'), S('young plant', '🌿'), S('plant with flowers', '🌼')] },
  { animal: 'cat', stages: [S('newborn kitten', '🐱'), S('young cat', '🐈'), S('adult cat', '🐈‍⬛')] },
  { animal: 'dog', stages: [S('newborn puppy', '🐶'), S('young dog', '🐕'), S('adult dog', '🦮')] },
];
const stageOpt = (s: Stage) => ({ id: s.name.replace(/\s+/g, '-'), visual: sci({ d: 'stage', stage: s }), text: s.name });
const cycleGap: Maker = (rng) => {
  const c = pickOne(rng, CYCLES.slice(0, 4));
  const gap = Math.floor(rng() * c.stages.length);
  const right = c.stages[gap];
  const others = CYCLES.flatMap((x) => x.stages).filter((s) => s.name !== right.name && !c.stages.includes(s));
  return pick(rng, {
    key: `cycle:${c.animal}:${gap}`,
    prompt: `This is the life cycle of a ${c.animal}. What goes in the empty box?`,
    hint: `The ${c.animal}’s life cycle: ${c.stages.map((s) => s.name).join(', then ')}.`,
    summary: `${c.animal}: ${right.name}`,
    visual: sci({ d: 'cycle', stages: c.stages.map((s, i) => (i === gap ? null : s)) }),
    right: stageOpt(right),
    wrong: pickSome(rng, [...c.stages.filter((s) => s !== right), ...others], 2).map(stageOpt),
  });
};
const cycleNext: Maker = (rng) => {
  const c = pickOne(rng, CYCLES);
  const i = Math.floor(rng() * (c.stages.length - 1));
  const right = c.stages[i + 1];
  return pick(rng, {
    key: `cnext:${c.animal}:${i}`,
    prompt: `In the life cycle of a ${c.animal}, what comes right after the ${c.stages[i].name}?`,
    hint: `The ${c.animal}’s life cycle: ${c.stages.map((s) => s.name).join(', then ')}.`,
    summary: `${c.animal}: ${c.stages[i].name} → ${right.name}`,
    visual: sci({ d: 'stage', stage: c.stages[i] }),
    right: wordOpt(right.name),
    wrong: c.stages.filter((s) => s !== right && s !== c.stages[i]).map((s) => wordOpt(s.name)),
  });
};
export const BORN: Bins = {
  names: ['Born alive', 'Hatches from an egg'],
  items: [
    [T('🐈', 'cat'), T('🐕', 'dog'), T('🐄', 'cow'), T('🐎', 'horse'), T('🐭', 'mouse')],
    [T('🐔', 'chicken'), T('🐸', 'frog'), T('🦋', 'butterfly'), T('🐢', 'turtle'), T('🐍', 'snake'), T('🦆', 'duck')],
  ],
};
const cycles = mix(
  [cycleGap, 2],
  [cycleNext, 2],
  [sortQ(BORN, { ask: (t) => `Does ${art(t.n)} start life born alive or by hatching from an egg?`, hint: (bin) => (bin === 0 ? 'Cats, dogs and other furry animals give birth to live babies.' : 'Birds, frogs, insects and most reptiles hatch from eggs.') }), 1],
);
export const SEEDTRIP: Bins = {
  names: ['Wind', 'Animals', 'Water'],
  items: [
    [T('🌼', 'dandelion seeds with fluffy tops'), T('🍁', 'maple seeds that spin like helicopters'), T('🌾', 'light, feathery grass seeds')],
    [T('🐕', 'burrs that stick to a dog’s fur'), T('🐦', 'berry seeds a bird eats and drops far away'), T('🐿️', 'acorns a squirrel buries')],
    [T('🥥', 'a coconut that floats to a new beach'), T('🪷', 'lotus seeds that float down a stream')],
  ],
};
const seeds = mix(
  [sortQ(SEEDTRIP, { ask: (t) => `How do ${t.n} get to a new place?`, hint: (bin) => ['Light seeds with wings or fluff are blown away.', 'Seeds stick to fur, or are eaten or carried by animals.', 'Seeds that float can ride on water.'][bin] }), 2],
  [
    bankQ([
      ['Which animal helps flowers make seeds by carrying pollen?', 'bee', ['fish', 'worm', 'snail'], 'It flies from flower to flower, getting dusty with pollen.', '🌸'],
      ['Moving pollen from one flower to another is called…', 'pollination', ['germination', 'migration', 'precipitation'], 'Bees, butterflies and hummingbirds do it.', '🐝'],
      ['What is pollen?', 'a powder made by flowers', ['a kind of seed', 'a kind of leaf', 'flower food'], 'It is often yellow and sticks to bees.', '🌼'],
      ['Why is it good for seeds to travel away from the parent plant?', 'so they have room and light to grow', ['so they stay cold', 'so birds cannot find them', 'so the parent can rest'], 'Under the big plant it is crowded and shady.', '🌳'],
      ['Which one helps carry pollen?', 'hummingbird', ['rock', 'cloud', 'shell'], 'It drinks nectar from flowers.', '🌺'],
    ] as Q[]),
    1,
  ],
);

function cap1(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export const makers: Record<string, Maker> = {
  'sci-weather-tools': weatherTools,
  'sci-precip': precip,
  'sci-seasons': seasons,
  'sci-light': lightSrc,
  'sci-shadows1': shadows1,
  'sci-sound': sound1,
  'sci-magnetic': magnetic,
  'sci-poles': poles,
  'sci-needs': needs,
  'sci-plant-parts': plantParts,
  'sci-stars': stars,
  'sci-shadows2': shadows2,
  'sci-moon': moon,
  'sci-land': few(land, 4),
  'sci-properties': properties,
  'sci-states': states,
  'sci-heatcool': heatCool,
  'sci-forces2': forces2,
  'sci-cycles': cycles,
  'sci-seeds': seeds,
};

