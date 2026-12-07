// 4th grade: S4E1–S4E4 space, water cycle, weather; S4P1–S4P3 light, sound, forces; S4L1 ecosystems.
// 5th grade: S5E1 landforms; S5P1–S5P3 changes, electricity, magnetism; S5L1–S5L4 living things.

import { art, bankQ, slug, few, mix, pick, pickOne, pickSome, sci, sortQ, T, tfQ, wordOpt, type Bins, type Maker, type Q } from '../kit';
import type { CellPart, CircuitPart, Machine, WaterStep } from '../types';

const up = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// =================== 4th grade ===================

// ---------- Stars and planets (S4E1) ----------

const PLANETS = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
const planetOrder: Maker = (rng) => {
  const i = Math.floor(rng() * 8);
  const after = i === 7 ? false : i === 0 ? true : rng() < 0.5;
  const right = PLANETS[after ? i + 1 : i - 1];
  const wrong = pickSome(rng, PLANETS.filter((p) => p !== right && p !== PLANETS[i]), 3);
  return pick(rng, {
    key: `planet:${after}:${i}`,
    prompt: `Going out from the sun, which planet comes right ${after ? 'after' : 'before'} ${PLANETS[i]}?`,
    hint: 'From the sun: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune.',
    summary: `${after ? 'after' : 'before'} ${PLANETS[i]}: ${right}`,
    right: wordOpt(right),
    wrong: wrong.map(wordOpt),
  });
};
const planets = mix(
  [planetOrder, 1],
  [
    bankQ([
      ['Which planet is closest to the sun?', 'Mercury', ['Venus', 'Earth', 'Neptune'], 'It is small and speeds around the sun fastest.', '☀️'],
      ['Which is the largest planet?', 'Jupiter', ['Saturn', 'Earth', 'Mars'], 'More than 1,000 Earths could fit inside it.', '🪐'],
      ['Which planet is known as the Red Planet?', 'Mars', ['Venus', 'Jupiter', 'Mercury'], 'Its rusty soil makes it look red.', '🔴'],
      ['Which planet has rings that are easy to see with a telescope?', 'Saturn', ['Mars', 'Mercury', 'Earth'], 'Its rings are made of ice and rock.', '🪐'],
      ['Which planet is the hottest?', 'Venus', ['Mercury', 'Mars', 'Earth'], 'Its thick clouds trap heat, even more than Mercury.', '🔥'],
      ['Which planet is farthest from the sun?', 'Neptune', ['Uranus', 'Saturn', 'Jupiter'], 'It is the eighth planet.', '🔵'],
      ['The four planets closest to the sun are made mostly of…', 'rock', ['gas', 'ice cream', 'water only'], 'Mercury, Venus, Earth and Mars are the rocky planets.', '🪨'],
      ['Jupiter, Saturn, Uranus and Neptune are called…', 'gas giants', ['rocky planets', 'moons', 'stars'], 'They are huge and made mostly of gas.', '🪐'],
      ['What is at the center of our solar system?', 'the sun', ['Earth', 'the moon', 'Jupiter'], 'All the planets travel around it.', '☀️'],
      ['The path a planet takes around the sun is its…', 'orbit', ['axis', 'phase', 'shadow'], 'Planets orbit the sun.', '🔄'],
      ['How is a star different from a planet?', 'A star makes its own light', ['A planet makes its own light', 'Stars are always smaller', 'Planets twinkle'], 'Planets shine with reflected sunlight.', '⭐'],
      ['Why do stars look like tiny dots?', 'They are very far away', ['They are tiny', 'They are dim', 'They are close'], 'Many stars are bigger than the sun.', '✨'],
      ['Which tool helps us see faraway planets and stars more clearly?', 'telescope', ['microscope', 'thermometer', 'magnet'], 'It gathers light from far away.', '🔭'],
      ['Earth is which planet from the sun?', 'third', ['first', 'second', 'fourth'], 'Mercury, Venus, then us.', '🌍'],
    ] as Q[]),
    3,
  ],
);

// ---------- Day, year and seasons (S4E2) ----------

const earthMoon = bankQ([
  ['Earth spinning on its axis is called…', 'rotation', ['revolution', 'orbit', 'phase'], 'Rotate means spin.', '🌍'],
  ['Earth traveling around the sun is called…', 'revolution', ['rotation', 'reflection', 'erosion'], 'One trip around is one year.', '☀️'],
  ['How long does Earth take to spin around once?', 'about 24 hours', ['about 1 week', 'about 1 month', 'about 365 days'], 'One spin is one day and night.', '🕛'],
  ['How long does Earth take to travel once around the sun?', 'about 365 days', ['about 24 hours', 'about 30 days', 'about 7 days'], 'That is one year.', '📅'],
  ['What causes day and night?', 'Earth spinning on its axis', ['The sun moving around Earth', 'The moon blocking the sun', 'Clouds covering the sun'], 'The side facing the sun has day.', '🌗'],
  ['What causes the seasons?', 'Earth’s tilted axis as it orbits the sun', ['Earth getting closer to and farther from the sun', 'The moon’s phases', 'Clouds'], 'The tilt changes how directly sunlight hits us.', '🌐'],
  ['When the northern half of Earth is tilted toward the sun, Georgia has…', 'summer', ['winter', 'fall', 'night all day'], 'More direct sunlight and longer days.', '☀️'],
  ['When the northern half of Earth is tilted away from the sun, Georgia has…', 'winter', ['summer', 'spring', 'no seasons'], 'Less direct sunlight and shorter days.', '⛄'],
  ['About how long does the moon take to go around Earth?', 'about a month', ['about a day', 'about a year', 'about an hour'], 'About 27 days to orbit, about 29 days from new moon to new moon.', '🌙'],
  ['Why does the sun seem to move across the sky each day?', 'Earth is spinning', ['The sun orbits Earth', 'The sun is falling', 'The wind pushes it'], 'We spin toward the sun in the morning and away at night.', '🌅'],
  ['In Georgia, the days are longest in…', 'summer', ['winter', 'fall', 'spring'], 'The sun is up for about 14 hours.', '🌞'],
  ['The imaginary line Earth spins around is its…', 'axis', ['orbit', 'equator', 'phase'], 'It goes from the North Pole to the South Pole.', '🌐'],
] as Q[]);

// ---------- Moon phases (S4E2) ----------

const PHASE_NAME = ['new moon', 'crescent', 'quarter', 'gibbous', 'full moon', 'gibbous', 'quarter', 'crescent'];
const PHASES = ['new moon', 'crescent', 'quarter', 'gibbous', 'full moon'];
const phaseName: Maker = (rng) => {
  const day = Math.floor(rng() * 8);
  const right = PHASE_NAME[day];
  return pick(rng, {
    key: `phase:${day}`,
    prompt: 'What is this phase of the moon called?',
    hint: 'New (dark), crescent (a sliver), quarter (half lit), gibbous (more than half), full (all lit).',
    summary: `${right}`,
    visual: sci({ d: 'moon', day }),
    right: wordOpt(right),
    wrong: pickSome(rng, PHASES.filter((p) => p !== right), 3).map(wordOpt),
    order: PHASES.map(slug),
  });
};
const phasePick: Maker = (rng) => {
  const want = pickOne(rng, ['crescent', 'quarter', 'gibbous', 'full moon']);
  const days = [0, 1, 2, 3, 4, 5, 6, 7];
  const right = pickOne(rng, days.filter((d) => PHASE_NAME[d] === want));
  const wrong = pickSome(rng, days.filter((d) => PHASE_NAME[d] !== want), 2);
  const opt = (day: number) => ({ id: `m${day}`, visual: sci({ d: 'moon', day }), say: 'this moon' });
  return pick(rng, {
    key: `phasepick:${want}:${right}:${wrong.join(',')}`,
    prompt: `Which picture shows a ${want === 'full moon' ? 'full moon' : `${want} moon`}?`,
    hint: 'Crescent: a sliver. Quarter: half lit. Gibbous: more than half. Full: all lit.',
    summary: want,
    right: opt(right),
    wrong: wrong.map(opt),
  });
};
const phases = mix(
  [phaseName, 2],
  [phasePick, 2],
  [
    tfQ([
      ['The moon makes its own light.', false, 'It reflects sunlight.', '🌙'],
      ['“Waxing” means the lit part of the moon is growing.', true, 'Waxing comes before a full moon; waning comes after.', '🌒'],
      ['We see moon phases because we see different amounts of the moon’s sunlit half.', true, 'The moon is always half lit by the sun.', '🌓'],
      ['The moon phases repeat about every 29 or 30 days.', true, 'About a month.', '📅'],
      ['Earth’s shadow causes the moon phases.', false, 'Phases come from where the moon is in its orbit. Earth’s shadow causes an eclipse.', '🌑'],
    ]),
    1,
  ],
);

// ---------- Water cycle (S4E3) ----------

const STEPS: { step: WaterStep; what: string }[] = [
  { step: 'evaporation', what: 'the sun heats water and it rises into the air as water vapor' },
  { step: 'condensation', what: 'water vapor cools into tiny drops that form clouds' },
  { step: 'precipitation', what: 'water falls from clouds as rain, snow, sleet or hail' },
  { step: 'collection', what: 'water gathers in oceans, lakes, rivers and underground' },
];
const waterLabel: Maker = (rng) => {
  const s = pickOne(rng, STEPS);
  return pick(rng, {
    key: `wc:${s.step}`,
    prompt: 'Which step of the water cycle goes where the “?” is?',
    hint: `In this step, ${s.what}.`,
    summary: `?: ${s.step}`,
    visual: sci({ d: 'watercycle', mark: s.step }),
    right: wordOpt(s.step),
    wrong: STEPS.filter((x) => x !== s).map((x) => wordOpt(x.step)),
    order: STEPS.map((x) => x.step),
  });
};
const waterWhat: Maker = (rng) => {
  const s = pickOne(rng, STEPS);
  return pick(rng, {
    key: `wcw:${s.step}`,
    prompt: `In which step of the water cycle does ${s.what}?`,
    hint: 'Evaporation goes up, condensation makes clouds, precipitation falls, collection gathers.',
    summary: `${s.what}: ${s.step}`,
    right: wordOpt(s.step),
    wrong: STEPS.filter((x) => x !== s).map((x) => wordOpt(x.step)),
    order: STEPS.map((x) => x.step),
  });
};
const watercycle = mix(
  [waterLabel, 2],
  [waterWhat, 1],
  [
    bankQ([
      ['What powers the water cycle?', 'the sun', ['the moon', 'the wind only', 'fish'], 'Its heat makes water evaporate.', '☀️'],
      ['A puddle dries up on a sunny day. This is…', 'evaporation', ['condensation', 'precipitation', 'freezing'], 'The water turned into water vapor.', '☀️'],
      ['Drops form on the outside of a cold glass of lemonade. This is…', 'condensation', ['evaporation', 'precipitation', 'melting'], 'Water vapor in the air cools and turns to liquid.', '🥤'],
      ['Water vapor is water as a…', 'gas', ['solid', 'liquid'], 'You cannot see it in the air.', '💨'],
      ['Ice is water as a…', 'solid', ['liquid', 'gas'], 'It keeps its own shape.', '🧊'],
      ['Dew on the grass on a cool morning comes from…', 'condensation', ['evaporation', 'precipitation', 'collection'], 'Water vapor cools on the cold grass.', '🌿'],
    ] as Q[]),
    1,
  ],
);

// ---------- Weather tools, fronts and clouds (S4E4) ----------

const TOOLS4: { tool: 'thermometer' | 'raingauge' | 'barometer' | 'windvane' | 'anemometer'; name: string; does: string }[] = [
  { tool: 'thermometer', name: 'thermometer', does: 'temperature' },
  { tool: 'raingauge', name: 'rain gauge', does: 'how much rain fell' },
  { tool: 'barometer', name: 'barometer', does: 'air pressure' },
  { tool: 'windvane', name: 'wind vane', does: 'wind direction' },
  { tool: 'anemometer', name: 'anemometer', does: 'wind speed' },
];
const toolOpt4 = (t: (typeof TOOLS4)[number]) => ({ id: t.tool, visual: sci({ d: 'tool', tool: t.tool }), text: t.name });
const weather4 = mix(
  [
    (rng) => {
      const t = pickOne(rng, TOOLS4);
      return pick(rng, {
        key: `t4:${t.tool}`,
        prompt: `Which tool measures ${t.does}?`,
        hint: `A ${t.name} measures ${t.does}.`,
        summary: `${t.does}: ${t.name}`,
        right: toolOpt4(t),
        wrong: pickSome(rng, TOOLS4.filter((x) => x !== t), 3).map(toolOpt4),
      });
    },
    2,
  ],
  [
    (rng) => {
      const t = pickOne(rng, TOOLS4);
      return pick(rng, {
        key: `t4w:${t.tool}`,
        prompt: 'What does this weather tool measure?',
        say: `What does a ${t.name} measure?`,
        hint: `This is a ${t.name}.`,
        summary: `${t.name}: ${t.does}`,
        visual: sci({ d: 'tool', tool: t.tool }),
        right: wordOpt(t.does),
        wrong: pickSome(rng, TOOLS4.filter((x) => x !== t), 3).map((x) => wordOpt(x.does)),
      });
    },
    2,
  ],
  [
    bankQ([
      ['Falling air pressure on a barometer often means…', 'stormy weather is coming', ['clear skies are coming', 'it will snow for sure', 'nothing will change'], 'Low pressure brings clouds and rain.', '⛈️'],
      ['Rising air pressure often means…', 'fair, clear weather', ['a big storm', 'a tornado', 'hail'], 'High pressure brings sunny skies.', '🌤️'],
      ['What is the difference between weather and climate?', 'Weather is today; climate is the usual weather over many years', ['They mean the same thing', 'Climate changes every hour', 'Weather lasts for 30 years'], 'Climate is the pattern; weather is the day.', '📊'],
      ['A meteorologist is a scientist who…', 'studies and forecasts weather', ['studies rocks', 'studies stars', 'studies fossils'], 'They read weather tools and maps.', '🌦️'],
    ] as Q[]),
    1,
  ],
);
const FRONTS = [
  { kind: 'cold' as const, name: 'cold front', does: 'brings thunderstorms, then cooler, drier air' },
  { kind: 'warm' as const, name: 'warm front', does: 'brings steady rain, then warmer air' },
  { kind: 'stationary' as const, name: 'stationary front', does: 'stays in one place and can bring rain for days' },
];
const CLOUDS = [
  { kind: 'cirrus' as const, name: 'cirrus', looks: 'thin and wispy, high in the sky' },
  { kind: 'cumulus' as const, name: 'cumulus', looks: 'puffy and white, like cotton balls' },
  { kind: 'stratus' as const, name: 'stratus', looks: 'a flat gray layer that covers the sky' },
];
const fronts = mix(
  [
    (rng) => {
      const f = pickOne(rng, FRONTS);
      return pick(rng, {
        key: `front:${f.kind}`,
        prompt: 'Which front does this weather-map symbol show?',
        hint: 'Blue triangles: cold. Red half circles: warm. Both, on opposite sides: stationary.',
        summary: `symbol: ${f.name}`,
        visual: sci({ d: 'front', kind: f.kind }),
        right: wordOpt(f.name),
        wrong: FRONTS.filter((x) => x !== f).map((x) => wordOpt(x.name)),
        order: FRONTS.map((x) => slug(x.name)),
      });
    },
    2,
  ],
  [
    (rng) => {
      const f = pickOne(rng, FRONTS);
      return pick(rng, {
        key: `frontdoes:${f.kind}`,
        prompt: `Which front usually ${f.does}?`,
        hint: 'Cold fronts move fast with storms; warm fronts bring slow, steady rain.',
        summary: `${f.name}: ${f.does}`,
        right: wordOpt(f.name),
        wrong: FRONTS.filter((x) => x !== f).map((x) => wordOpt(x.name)),
        order: FRONTS.map((x) => slug(x.name)),
      });
    },
    1,
  ],
  [
    (rng) => {
      const c = pickOne(rng, CLOUDS);
      return pick(rng, {
        key: `cloud:${c.kind}`,
        prompt: 'What kind of cloud is this?',
        hint: `It is ${c.looks}.`,
        summary: `${c.name}: ${c.looks}`,
        visual: sci({ d: 'cloud', kind: c.kind }),
        right: wordOpt(c.name),
        wrong: CLOUDS.filter((x) => x !== c).map((x) => wordOpt(x.name)),
        order: CLOUDS.map((x) => x.name),
      });
    },
    2,
  ],
  [
    bankQ([
      ['Which clouds are thin and wispy, high in the sky?', 'cirrus', ['cumulus', 'stratus'], 'They look like feathers or horse tails.', '🪶'],
      ['Which clouds are puffy, like cotton balls?', 'cumulus', ['cirrus', 'stratus'], 'They usually mean fair weather, but can grow into storm clouds.', '☁️'],
      ['Which clouds make a flat gray blanket and may bring drizzle?', 'stratus', ['cirrus', 'cumulus'], 'Stratus means layer.', '🌫️'],
      ['A front is…', 'where two air masses meet', ['a kind of cloud', 'a wind vane', 'the top of a storm'], 'Warm and cold air push against each other.', '🗺️'],
    ] as Q[]),
    1,
  ],
);

// ---------- Light (S4P1) and sound (S4P2) ----------

export const SEE: Bins = {
  names: ['Transparent', 'Translucent', 'Opaque'],
  items: [
    [T('🪟', 'clear window glass'), T('💧', 'clean water in a glass'), T('🥤', 'clear plastic cup'), T('👓', 'eyeglass lenses')],
    [T('📄', 'wax paper'), T('🧻', 'tissue paper'), T('🚿', 'frosted shower door'), T('🏮', 'paper lantern')],
    [T('🪵', 'wooden door'), T('📕', 'book'), T('🧱', 'brick wall'), T('🥫', 'metal can'), T('📦', 'cardboard box')],
  ],
};
const seeThrough = mix(
  [sortQ(SEE, { ask: (t) => `${up(t.n)}: transparent, translucent or opaque?`, hint: (bin) => ['Almost all light passes through; you can see clearly through it.', 'Some light passes through, but things look blurry.', 'No light passes through; it makes a dark shadow.'][bin] }), 3],
  [
    bankQ([
      ['Which kind of material makes the darkest shadow?', 'opaque', ['transparent', 'translucent'], 'It blocks all the light.', '🌑'],
      ['You can see clearly through a material that is…', 'transparent', ['translucent', 'opaque'], 'Like a clean window.', '🪟'],
      ['A material that lets some light through but makes things look blurry is…', 'translucent', ['transparent', 'opaque'], 'Like wax paper.', '📄'],
    ] as Q[], { order: ['transparent', 'translucent', 'opaque'] }),
    1,
  ],
);
const reflect = bankQ([
  ['Light bouncing off a mirror is called…', 'reflection', ['refraction', 'absorption', 'vibration'], 'Re-flect: it bounces back.', '🪞'],
  ['A straw looks bent in a glass of water because of…', 'refraction', ['reflection', 'absorption', 'evaporation'], 'Light bends as it passes from water into air.', '🥤'],
  ['Light bending as it passes from air into water is called…', 'refraction', ['reflection', 'shadow', 'condensation'], 'It changes speed and bends.', '💧'],
  ['Which surface reflects light best?', 'a smooth mirror', ['black cloth', 'a brick', 'a paper towel'], 'Smooth, shiny surfaces bounce light well.', '🪞'],
  ['Dark colors … more light than light colors.', 'absorb', ['reflect', 'refract', 'make'], 'Absorbed light turns into heat.', '⬛'],
  ['A rainbow forms when sunlight is … by raindrops.', 'bent and split into colors', ['made darker', 'stopped', 'frozen'], 'Refraction spreads white light into colors.', '🌈'],
  ['A magnifying glass makes things look bigger by…', 'bending light', ['reflecting sound', 'making light', 'blocking light'], 'Its curved lens refracts light.', '🔍'],
  ['Light travels in…', 'straight lines', ['circles', 'zigzags only', 'waves of water'], 'That is why shadows have sharp edges.', '🔦'],
  ['We see a book because light…', 'reflects off it into our eyes', ['comes out of the book', 'goes around it', 'is absorbed by our eyes only'], 'The book does not glow by itself.', '📕'],
  ['Sunlight looks white, but it is really made of…', 'all the colors of the rainbow', ['only yellow', 'only blue', 'no colors'], 'A prism splits it into colors.', '🌈'],
  ['A periscope uses … to let you see over a wall.', 'mirrors', ['magnets', 'batteries', 'lenses only'], 'Two mirrors reflect the light down to your eye.', '🔭'],
] as Q[]);
const pitch = mix(
  [
    bankQ([
      ['Faster vibrations make a … pitch.', 'higher', ['lower', 'quieter', 'louder'], 'Pitch is how high or low a sound is.', '🎵'],
      ['Slower vibrations make a … pitch.', 'lower', ['higher', 'louder', 'quieter'], 'A tuba vibrates slowly.', '🎺'],
      ['A short, tight guitar string makes a … sound.', 'higher', ['lower', 'quieter', 'silent'], 'Short and tight strings vibrate faster.', '🎸'],
      ['A long, loose string makes a … sound.', 'lower', ['higher', 'louder', 'silent'], 'It vibrates more slowly.', '🎸'],
      ['Which makes a higher sound: a small bell or a big bell?', 'a small bell', ['a big bell'], 'Small things vibrate faster.', '🔔'],
      ['Which drum makes a lower sound?', 'a big drum', ['a small drum'], 'Big drums vibrate slowly.', '🥁'],
      ['Hitting a drum harder changes how … the sound is.', 'loud', ['high', 'low', 'fast'], 'More energy, bigger vibrations, louder sound. The pitch stays about the same.', '🥁'],
      ['Sound travels by…', 'vibrations moving through matter', ['light rays', 'magnets', 'electricity only'], 'Through air, water and solids.', '🔊'],
      ['Can sound travel through empty space, where there is no air?', 'No', ['Yes'], 'Sound needs matter to vibrate.', '🚀'],
      ['A tin-can telephone works because the string…', 'carries the vibrations', ['carries electricity', 'carries light', 'is magnetic'], 'Your voice shakes the can, then the string.', '🥫'],
      ['Which can send a message far away using light?', 'a flashlight blinking a code', ['a whisper', 'a drum in a closet', 'a pillow'], 'Long and short flashes can spell words.', '🔦'],
    ] as Q[]),
    1,
  ],
);

// ---------- Forces and gravity, simple machines (S4P3) ----------

const gravity = bankQ([
  ['Gravity pulls objects…', 'toward Earth’s center (down)', ['up into the sky', 'sideways', 'nowhere'], 'That is why a dropped ball falls.', '🍎'],
  ['Two teams pull a rope equally hard and nobody moves. The forces are…', 'balanced', ['unbalanced', 'magnetic', 'gone'], 'Equal and opposite forces cancel out.', '🪢'],
  ['One team pulls harder and the rope moves. The forces are…', 'unbalanced', ['balanced', 'equal', 'stopped'], 'Unbalanced forces change motion.', '🪢'],
  ['Friction is a force that…', 'slows things down when surfaces rub', ['makes things fall', 'pulls magnets', 'makes light'], 'Rubbing surfaces push against motion.', '🛹'],
  ['On which surface would a toy car roll farthest?', 'smooth ice', ['thick carpet', 'grass', 'sand'], 'Less friction, farther roll.', '🧊'],
  ['A ball thrown straight up comes back down because of…', 'gravity', ['friction', 'magnetism', 'light'], 'Earth pulls it back.', '⚾'],
  ['A book resting on a table does not move. The forces on it are…', 'balanced', ['unbalanced', 'zero gravity', 'magnetic'], 'Gravity pulls down; the table pushes up just as hard.', '📕'],
  ['To make a heavy box move, you need a … force than for a light box.', 'bigger', ['smaller', 'the same'], 'More mass needs more force.', '📦'],
  ['Why do sneakers have bumpy soles?', 'to add friction so you don’t slip', ['to make you heavier', 'to reduce gravity', 'to make noise'], 'More grip, more friction.', '👟'],
  ['What happens to a rolling ball when an unbalanced force acts on it?', 'its speed or direction changes', ['nothing', 'it disappears', 'it gets heavier'], 'Unbalanced forces change motion.', '⚽'],
] as Q[]);
const MACHINES: { m: Machine; uses: string[] }[] = [
  { m: 'lever', uses: ['a seesaw', 'a crowbar lifting a heavy rock', 'a bottle opener'] },
  { m: 'pulley', uses: ['raising a flag up a flagpole', 'pulling up window blinds', 'a crane lifting a load with a rope and wheel'] },
  { m: 'wedge', uses: ['an axe splitting wood', 'a doorstop', 'a knife cutting an apple'] },
  { m: 'inclined plane', uses: ['a wheelchair ramp', 'a slide at the park', 'a ramp into a moving truck'] },
  { m: 'wheel and axle', uses: ['a doorknob', 'a steering wheel', 'a pizza cutter'] },
  { m: 'screw', uses: ['a jar lid', 'the base of a light bulb', 'a spiral staircase'] },
];
const machineOpt = (m: Machine) => ({ id: m.replace(/\s+/g, '-'), visual: sci({ d: 'machine', m }), text: m });
const machines = mix(
  [
    (rng) => {
      const x = pickOne(rng, MACHINES);
      const use = pickOne(rng, x.uses);
      return pick(rng, {
        key: `mach:${use}`,
        prompt: `Which simple machine is ${use}?`,
        hint: 'Lever, pulley, wedge, inclined plane, wheel and axle, screw.',
        summary: `${use}: ${x.m}`,
        right: machineOpt(x.m),
        wrong: pickSome(rng, MACHINES.filter((y) => y !== x), 3).map((y) => machineOpt(y.m)),
      });
    },
    3,
  ],
  [
    (rng) => {
      const x = pickOne(rng, MACHINES);
      return pick(rng, {
        key: `machpic:${x.m}`,
        prompt: 'Which simple machine is this?',
        hint: `One example is ${x.uses[0]}.`,
        summary: `picture: ${x.m}`,
        visual: sci({ d: 'machine', m: x.m }),
        right: wordOpt(x.m),
        wrong: pickSome(rng, MACHINES.filter((y) => y !== x), 3).map((y) => wordOpt(y.m)),
      });
    },
    1,
  ],
  [
    tfQ([
      ['Simple machines make work easier.', true, 'They change the size or direction of a force.', '🛠️'],
      ['A ramp lets you use less force to lift something, but over a longer distance.', true, 'That is the trade an inclined plane makes.', '♿'],
      ['A screw is an inclined plane wrapped around a pole.', true, 'Follow the thread around and up.', '🔩'],
    ]),
    1,
  ],
);

// ---------- Ecosystems (S4L1) ----------

export const ROLES: Bins = {
  names: ['Producer', 'Consumer', 'Decomposer'],
  items: [
    [T('🌳', 'oak tree'), T('🌾', 'grass'), T('🌻', 'sunflower'), T('🌽', 'corn plant'), T('🍀', 'clover')],
    [T('🐇', 'rabbit'), T('🦊', 'fox'), T('🦅', 'hawk'), T('🐍', 'snake'), T('🦌', 'deer'), T('🐛', 'caterpillar')],
    [T('🍄', 'mushroom'), T('🪱', 'earthworm'), T('🦠', 'bacteria in the soil'), T('🍞', 'mold growing on old bread')],
  ],
};
const roles = mix(
  [sortQ(ROLES, { ask: (t) => `${up(t.n)}: producer, consumer or decomposer?`, hint: (bin) => ['Producers make their own food from sunlight.', 'Consumers eat other living things.', 'Decomposers break down dead plants and animals.'][bin] }), 3],
  [
    bankQ([
      ['An animal that eats only plants is a…', 'herbivore', ['carnivore', 'omnivore', 'producer'], 'Like a rabbit or a deer.', '🐇'],
      ['An animal that eats only other animals is a…', 'carnivore', ['herbivore', 'omnivore', 'decomposer'], 'Like a hawk or a shark.', '🦈'],
      ['An animal that eats both plants and animals is an…', 'omnivore', ['herbivore', 'carnivore', 'producer'], 'Like a bear, a raccoon or people.', '🐻'],
      ['Where does almost all the energy in a food chain start?', 'the sun', ['the soil', 'water', 'the moon'], 'Plants use sunlight to make food.', '☀️'],
      ['Why are decomposers important?', 'they return nutrients to the soil', ['they make sunlight', 'they hunt predators', 'they make rain'], 'They recycle dead things.', '🍄'],
    ] as Q[]),
    1,
  ],
);
const CHAINS = [
  [T('🌾', 'grass'), T('🦗', 'grasshopper'), T('🐸', 'frog'), T('🐍', 'snake'), T('🦅', 'hawk')],
  [T('🍀', 'clover'), T('🐇', 'rabbit'), T('🦊', 'fox')],
  [T('🌽', 'corn'), T('🐭', 'mouse'), T('🦉', 'owl')],
  [T('🌿', 'algae'), T('🐟', 'small fish'), T('🐠', 'bigger fish'), T('🪶', 'heron')],
  [T('🌳', 'oak leaves'), T('🐛', 'caterpillar'), T('🐦', 'bird'), T('🐈', 'wild cat')],
];
const chainGap: Maker = (rng) => {
  const c = pickOne(rng, CHAINS);
  const gap = Math.floor(rng() * c.length);
  const right = c[gap];
  const others = CHAINS.flat().filter((x) => !c.includes(x));
  return pick(rng, {
    key: `chain:${c[0].n}:${gap}`,
    prompt: 'The arrows show where the energy goes. Which living thing goes in the “?” box?',
    hint: gap === 0 ? 'A food chain starts with a producer: a plant.' : `It eats the ${c[gap - 1].n}.`,
    summary: `${c.map((x) => x.n).join(' → ')}: ${right.n}`,
    visual: sci({ d: 'chain', links: c.map((x, i) => (i === gap ? null : x)) }),
    right: wordOpt(right.n),
    wrong: pickSome(rng, [...c.filter((x) => x !== right), ...others], 3).map((x) => wordOpt(x.n)),
  });
};
const chainWhat: Maker = (rng) => {
  const c = pickOne(rng, CHAINS);
  const ask = pickOne(rng, ['producer', 'top', 'fewer', 'more'] as const);
  const last = c.length - 1;
  const mid = 1 + Math.floor(rng() * (last - 1));
  const qs = {
    producer: [`Which living thing is the producer in this food chain?`, c[0].n, 'It makes its own food from sunlight.'],
    top: [`Which living thing is the top consumer in this food chain?`, c[last].n, 'Nothing in this chain eats it.'],
    fewer: [`If all the ${plural(c[mid].n)} disappeared, what would happen to the ${plural(c[mid + 1].n)}?`, 'they would have less food', `The ${plural(c[mid + 1].n)} eat the ${plural(c[mid].n)}.`],
    more: [`If all the ${plural(c[mid + 1].n)} disappeared, what would happen to the ${plural(c[mid].n)}?`, 'there would be more of them', `The ${plural(c[mid + 1].n)} eat the ${plural(c[mid].n)}, so fewer would be eaten.`],
  }[ask];
  const wrongs = ask === 'producer' || ask === 'top' ? pickSome(rng, c.filter((x) => x.n !== qs[1]).map((x) => x.n), 3) : pickSome(rng, ['they would have less food', 'there would be more of them', 'nothing would change', 'they would turn into plants'].filter((x) => x !== qs[1]), 2);
  return pick(rng, {
    key: `chainq:${c[0].n}:${ask}:${mid}`,
    prompt: qs[0],
    hint: qs[2],
    summary: `${qs[0].replace(/\?$/, '')} — ${qs[1]}`,
    visual: sci({ d: 'chain', links: c }),
    right: wordOpt(qs[1]),
    wrong: wrongs.map(wordOpt),
  });
};
function plural(n: string) {
  if (/(fish|deer|corn|algae|grass|clover|oak leaves|bacteria)$/.test(n)) return n;
  if (n.endsWith('mouse')) return n.replace(/mouse$/, 'mice');
  if (/(x|s|sh|ch)$/.test(n)) return `${n}es`;
  return `${n}s`;
}
const foodweb = mix([chainGap, 2], [chainWhat, 2]);

// =================== 5th grade ===================

// ---------- Landforms, weathering (S5E1) ----------

const BUILDTEAR: Bins = {
  names: ['Builds up land', 'Wears land down'],
  items: [
    [T('🌋', 'lava from a volcano cools into new land'), T('🏞️', 'a river drops sand and mud at its mouth, making a delta'), T('🏜️', 'wind piles sand into dunes'), T('🏔️', 'rock is slowly pushed up into mountains'), T('🏖️', 'waves leave sand on a beach')],
    [T('🌊', 'waves wear away a sea cliff'), T('🪨', 'a landslide carries rocks down a hill'), T('🏞️', 'a river carves a deep canyon'), T('🌧️', 'heavy rain washes soil off a field'), T('🧊', 'a glacier scrapes a valley wider')],
  ],
};
const landforms = mix(
  [sortQ(BUILDTEAR, { ask: (t) => `${up(t.n)}. Does this build up land or wear it down?`, hint: (bin) => (bin === 0 ? 'Constructive: new land is added or piled up.' : 'Destructive: land is broken down or carried away.') }), 2],
  [
    bankQ([
      ['A delta forms where…', 'a river drops sand and mud as it enters the sea', ['a volcano erupts', 'a glacier melts on a mountain', 'wind blows over a desert'], 'Deposition at the river’s mouth.', '🏞️'],
      ['A canyon is usually carved by…', 'a river, over a very long time', ['an earthquake in one day', 'a volcano', 'wind blowing snow'], 'Running water erodes rock.', '🏜️'],
      ['Providence Canyon in Georgia formed mostly because…', 'rain washed away soil from poorly farmed land', ['a volcano erupted', 'a meteor hit', 'a glacier dug it'], 'Erosion after trees were cleared in the 1800s.', '🍑'],
      ['Which tool measures earthquakes?', 'seismograph', ['barometer', 'telescope', 'rain gauge'], 'It records how the ground shakes.', '📈'],
      ['Which helps stop soil from washing off a hill?', 'planting grass and trees', ['cutting down trees', 'plowing up and down the hill', 'removing rocks'], 'Roots hold the soil.', '🌱'],
      ['A levee is built along a river to…', 'stop floods', ['make waves', 'start earthquakes', 'make the river faster'], 'It is a wall of earth beside the river.', '🌊'],
      ['Sand dunes are built by…', 'wind', ['volcanoes', 'earthquakes', 'glaciers'], 'Wind drops the sand in piles.', '🏜️'],
    ] as Q[]),
    2,
  ],
);
const WEATHERING: Bins = {
  names: ['Weathering', 'Erosion', 'Deposition'],
  items: [
    [T('🌳', 'tree roots crack a rock apart'), T('🧊', 'water freezes in a crack and splits a rock'), T('🌧️', 'rain slowly wears away a statue')],
    [T('🏞️', 'a river carries sand downstream'), T('🌬️', 'wind blows dry soil off a field'), T('🧊', 'a glacier drags rocks along')],
    [T('🏖️', 'waves drop sand to make a beach'), T('🏜️', 'wind drops sand into a dune'), T('🌊', 'a river drops mud where it slows down')],
  ],
};
const weathering = mix(
  [sortQ(WEATHERING, { ask: (t) => `${up(t.n)}. Is this weathering, erosion or deposition?`, hint: (bin) => ['Weathering breaks rock into smaller pieces.', 'Erosion carries the pieces away.', 'Deposition drops them in a new place.'][bin] }), 3],
  [
    bankQ([
      ['Breaking rock into smaller pieces is called…', 'weathering', ['erosion', 'deposition', 'condensation'], 'It stays in place.', '🪨'],
      ['Moving bits of rock and soil to a new place is called…', 'erosion', ['weathering', 'deposition', 'evaporation'], 'Water, wind and ice carry them.', '🌊'],
      ['Dropping sand and soil in a new place is called…', 'deposition', ['erosion', 'weathering', 'precipitation'], 'It happens where water or wind slows down.', '🏖️'],
      ['How can animals change the land?', 'by digging burrows that loosen soil', ['by making it rain', 'by building volcanoes', 'by moving the sun'], 'Gophers, ants and worms move soil.', '🐜'],
    ] as Q[], { order: ['weathering', 'erosion', 'deposition'] }),
    1,
  ],
);

// ---------- Physical or chemical change (S5P1) ----------

export const CHANGE: Bins = {
  names: ['Physical change', 'Chemical change'],
  items: [
    [T('✂️', 'cutting paper'), T('🧊', 'melting ice'), T('🍬', 'dissolving sugar in water'), T('♨️', 'boiling water'), T('🥫', 'crushing a can'), T('🧃', 'freezing juice'), T('🪨', 'mixing sand and gravel')],
    [T('🔥', 'burning wood'), T('🔩', 'a nail rusting'), T('🎂', 'baking a cake'), T('🍳', 'frying an egg'), T('🫧', 'vinegar and baking soda fizzing'), T('🍎', 'a cut apple turning brown'), T('🥛', 'milk going sour'), T('🎆', 'fireworks exploding')],
  ],
};
const changes = mix(
  [sortQ(CHANGE, { ask: (t) => `${up(t.n)}: physical or chemical change?`, hint: (bin) => (bin === 0 ? 'The stuff is the same stuff, just a new shape, size or state.' : 'A new substance is made: look for new color, gas, heat, light or smell.') }), 3],
  [
    bankQ([
      ['Which is a sign of a chemical change?', 'bubbles of gas form', ['it changes shape', 'it gets smaller', 'it melts'], 'New substances can make gas, color, heat, light or a smell.', '🫧'],
      ['How can you separate iron filings from sand?', 'with a magnet', ['with water', 'with a sieve that is too big', 'by shaking it'], 'Iron sticks to magnets; sand does not.', '🧲'],
      ['How can you get salt back from salt water?', 'let the water evaporate', ['use a magnet', 'freeze it', 'stir it'], 'The water goes into the air; salt stays behind.', '🧂'],
      ['How can you separate pebbles from sand?', 'with a sieve', ['with a magnet', 'with a thermometer', 'by melting'], 'The holes let sand through but not pebbles.', '🪣'],
      ['When sugar dissolves in water, is it still sugar?', 'yes, it is a physical change', ['no, it is a new substance', 'no, it turns into salt'], 'Let the water evaporate and the sugar is left.', '🍬'],
      ['When something changes, the mass of all the matter…', 'stays the same', ['always goes up', 'always goes down', 'disappears'], 'Matter is not lost, even in a chemical change.', '⚖️'],
    ] as Q[]),
    1,
  ],
);

// ---------- Electricity (S5P2) ----------

const PARTS_C: { part: CircuitPart; does: string }[] = [
  { part: 'battery', does: 'gives the circuit its electrical energy' },
  { part: 'bulb', does: 'turns electricity into light' },
  { part: 'wire', does: 'is the path the electricity flows along' },
  { part: 'switch', does: 'opens and closes the circuit' },
];
const circuitOpt = (gap: 'none' | 'switch' | 'wire') => ({ id: gap, visual: sci({ d: 'circuit', gap }), say: gap === 'none' ? 'closed circuit' : gap === 'switch' ? 'switch open' : 'wire not connected' });
const circuits = mix(
  [
    (rng) =>
      pick(rng, {
        key: 'circ:lit',
        prompt: 'Which circuit will light the bulb?',
        hint: 'Electricity flows only around a closed circuit, with no gaps.',
        summary: 'the closed circuit lights the bulb',
        right: circuitOpt('none'),
        wrong: [circuitOpt('switch'), circuitOpt('wire')],
      }),
    1,
  ],
  [
    (rng) => {
      const gap = pickOne(rng, ['none', 'switch', 'wire'] as const);
      return pick(rng, {
        key: `circ:open:${gap}`,
        prompt: 'Is this circuit open or closed?',
        hint: 'Follow the path from the battery. Is there a gap anywhere?',
        summary: gap === 'none' ? 'closed: no gaps' : `open: ${gap === 'switch' ? 'the switch is open' : 'a wire is not connected'}`,
        visual: sci({ d: 'circuit', gap }),
        right: wordOpt(gap === 'none' ? 'Closed' : 'Open'),
        wrong: [wordOpt(gap === 'none' ? 'Open' : 'Closed')],
        order: ['open', 'closed'],
      });
    },
    1,
  ],
  [
    (rng) => {
      const p = pickOne(rng, PARTS_C);
      return pick(rng, {
        key: `circ:part:${p.part}`,
        prompt: 'What part of the circuit is the arrow pointing to?',
        hint: `This part ${p.does}.`,
        summary: `arrow: ${p.part}`,
        visual: sci({ d: 'circuit', gap: 'none', mark: p.part }),
        right: wordOpt(p.part),
        wrong: PARTS_C.filter((x) => x !== p).map((x) => wordOpt(x.part)),
        order: PARTS_C.map((x) => x.part),
      });
    },
    1,
  ],
  [
    bankQ([
      ['A circuit with a gap in it is…', 'open', ['closed', 'charged', 'magnetic'], 'Electricity cannot jump the gap.', '🔌'],
      ['Electricity flows only through a … circuit.', 'closed', ['open', 'broken', 'empty'], 'A complete loop.', '💡'],
      ['Which part gives a flashlight its energy?', 'battery', ['bulb', 'switch', 'case'], 'It stores electrical energy.', '🔋'],
      ['What does a switch do?', 'opens and closes the circuit', ['makes electricity', 'turns electricity into light', 'stores energy'], 'Off opens it; on closes it.', '🎚️'],
    ] as Q[]),
    1,
  ],
);
export const COND: Bins = {
  names: ['Conductor', 'Insulator'],
  items: [
    [T('🔌', 'copper wire'), T('🥄', 'metal spoon'), T('🪙', 'coin'), T('📎', 'steel paper clip'), T('🔩', 'iron nail'), T('🍫', 'aluminum foil')],
    [T('🧶', 'wool yarn'), T('🥤', 'plastic straw'), T('🪵', 'wooden stick'), T('🔮', 'glass marble'), T('🧽', 'rubber eraser'), T('📄', 'paper'), T('🎈', 'rubber balloon')],
  ],
};
const conductors = mix(
  [sortQ(COND, { ask: (t) => `${up(t.n)}: a conductor or an insulator of electricity?`, hint: (bin) => (bin === 0 ? 'Metals let electricity flow through easily.' : 'Plastic, rubber, wood, glass and cloth block electricity.') }), 3],
  [
    bankQ([
      ['Why are electrical wires covered in plastic or rubber?', 'they are insulators that keep us safe', ['they make electricity faster', 'they are conductors', 'they look nice'], 'The metal inside carries electricity; the cover blocks it from us.', '🔌'],
      ['A material that lets electricity flow through easily is a…', 'conductor', ['insulator', 'battery', 'switch'], 'Most metals are good conductors.', '⚡'],
      ['A material that does not let electricity flow easily is an…', 'insulator', ['conductor', 'electromagnet', 'circuit'], 'Rubber and plastic are insulators.', '🧤'],
    ] as Q[]),
    1,
  ],
);
const STATIC: Bins = {
  names: ['Static electricity', 'Current electricity'],
  items: [
    [T('🎈', 'a balloon rubbed on hair sticks to a wall'), T('⚡', 'lightning'), T('🚪', 'a shock from a doorknob after walking on carpet'), T('🧦', 'socks sticking together out of the dryer')],
    [T('💡', 'a lamp plugged into the wall'), T('🔦', 'a flashlight with batteries'), T('📺', 'a TV turned on'), T('🧲', 'an electromagnet in a crane')],
  ],
};
const staticQ = mix(
  [sortQ(STATIC, { ask: (t) => `${up(t.n)}. Static or current electricity?`, hint: (bin) => (bin === 0 ? 'Charges build up, then jump or cling.' : 'Charges flow steadily around a circuit.') }), 2],
  [
    bankQ([
      ['Static electricity is…', 'a build-up of electric charges on something', ['electricity flowing in a wire', 'a kind of battery', 'light from a bulb'], 'Rubbing can move charges from one thing to another.', '🎈'],
      ['Opposite charges…', 'attract (pull together)', ['repel (push apart)', 'do nothing'], 'Positive and negative pull together.', '➕'],
      ['Like charges (two negatives)…', 'repel (push apart)', ['attract (pull together)', 'do nothing'], 'Same charges push away.', '➖'],
      ['Lightning is a giant spark of…', 'static electricity', ['current from a wire', 'magnetism', 'sunlight'], 'Charges build up in storm clouds.', '⚡'],
    ] as Q[]),
    1,
  ],
);

// ---------- Magnets and electromagnets (S5P3) ----------

const MAGKIND: Bins = {
  names: ['Permanent magnet', 'Electromagnet'],
  items: [
    [T('🧲', 'a refrigerator magnet'), T('🧭', 'the needle of a compass'), T('🧷', 'a magnetic cabinet latch')],
    [T('🏗️', 'a junkyard crane that lifts and drops cars'), T('🔔', 'an electric doorbell'), T('🏥', 'an MRI machine at a hospital'), T('🚄', 'a maglev train that floats on magnets')],
  ],
};
const electromagnets = mix(
  [sortQ(MAGKIND, { ask: (t) => `${up(t.n)}: permanent magnet or electromagnet?`, hint: (bin) => (bin === 0 ? 'It is always magnetic.' : 'It is magnetic only when electricity flows, so it can be switched on and off.') }), 1],
  [
    bankQ([
      ['How can you make an electromagnet?', 'wrap wire around an iron nail and connect a battery', ['rub a balloon on your hair', 'freeze a nail', 'paint a nail red'], 'Electricity in the coil makes the nail magnetic.', '🔋'],
      ['How can you make an electromagnet stronger?', 'add more coils of wire', ['use fewer coils', 'use a wooden stick', 'take out the battery'], 'More coils (or more batteries) make it stronger.', '🌀'],
      ['How do you turn off an electromagnet?', 'open the circuit', ['shake it', 'paint it', 'turn it upside down'], 'No current, no magnetism.', '🎚️'],
      ['The area around a magnet where it pushes or pulls is its…', 'magnetic field', ['circuit', 'orbit', 'pole'], 'Iron filings show its shape.', '🧲'],
      ['A compass needle points north because…', 'Earth acts like a giant magnet', ['the sun pulls it', 'wind pushes it', 'it is heavy on one end'], 'Earth has a magnetic field.', '🧭'],
      ['How is an electromagnet different from a permanent magnet?', 'It can be turned on and off', ['It has no poles', 'It is always stronger', 'It works without electricity'], 'It needs electricity to be a magnet.', '⚡'],
      ['Two north poles of magnets…', 'push apart', ['pull together', 'stick together', 'do nothing'], 'Like poles repel.', '🧲'],
    ] as Q[]),
    3,
  ],
);

// ---------- Classifying living things (S5L1) ----------

export const VERT: Bins = {
  names: ['Vertebrate', 'Invertebrate'],
  items: [
    [T('🐟', 'fish'), T('🐸', 'frog'), T('🐍', 'snake'), T('🦅', 'eagle'), T('🐕', 'dog'), T('🐢', 'turtle'), T('🐋', 'whale'), T('👧', 'person')],
    [T('🪱', 'earthworm'), T('🕷️', 'spider'), T('🐙', 'octopus'), T('🦀', 'crab'), T('🐌', 'snail'), T('🐝', 'bee'), T('🦞', 'lobster'), T('🦑', 'squid')],
  ],
};
const vertebrates = mix(
  [sortQ(VERT, { ask: (t) => `Is ${art(t.n)} a vertebrate or an invertebrate?`, hint: (bin) => (bin === 0 ? 'Vertebrates have a backbone.' : 'Invertebrates have no backbone.') }), 3],
  [
    bankQ([
      ['A vertebrate is an animal with a…', 'backbone', ['shell', 'beak', 'tail'], 'Vertebra are the bones in your back.', '🦴'],
      ['Most animals on Earth are…', 'invertebrates', ['vertebrates', 'mammals', 'birds'], 'Insects alone outnumber all vertebrates.', '🐜'],
      ['A crab has a hard covering on the outside instead of a backbone. It is an…', 'invertebrate', ['vertebrate', 'amphibian', 'mammal'], 'Its outside shell is called an exoskeleton.', '🦀'],
    ] as Q[]),
    1,
  ],
);
export const GROUPS: Bins = {
  names: ['Fish', 'Amphibian', 'Reptile', 'Bird', 'Mammal'],
  items: [
    [T('🦈', 'shark'), T('🐠', 'clownfish'), T('🐡', 'pufferfish'), T('🐟', 'trout')],
    [T('🐸', 'frog'), T('🐸', 'toad')],
    [T('🐍', 'snake'), T('🐢', 'turtle'), T('🦎', 'lizard'), T('🐊', 'alligator')],
    [T('🦅', 'eagle'), T('🐧', 'penguin'), T('🦉', 'owl'), T('🦆', 'duck')],
    [T('🐕', 'dog'), T('🐋', 'whale'), T('🦇', 'bat'), T('🐘', 'elephant'), T('🐬', 'dolphin')],
  ],
};
const SEEDS: Bins = {
  names: ['Makes seeds', 'Makes spores'],
  items: [
    [T('🌳', 'oak tree'), T('🌻', 'sunflower'), T('🌲', 'pine tree'), T('🍎', 'apple tree'), T('🌽', 'corn')],
    [T('🌿', 'fern'), T('🟩', 'moss')],
  ],
};
const groups = mix(
  [few(sortQ(GROUPS, { ask: (t) => `Which group of vertebrates does the ${t.n} belong to?`, hint: (bin) => GROUP_HINT[bin] }), 4), 3],
  [sortQ(SEEDS, { ask: (t) => `Does the ${t.n} make seeds or spores?`, hint: (bin) => (bin === 0 ? 'Flowering plants and cone plants make seeds.' : 'Ferns and mosses make spores instead of seeds.') }), 1],
  [
    bankQ([
      ['Which group has feathers and lays eggs?', 'birds', ['mammals', 'reptiles', 'fish'], 'Every bird has feathers.', '🪶'],
      ['Which group has hair or fur and feeds its babies milk?', 'mammals', ['birds', 'reptiles', 'amphibians'], 'Whales and bats are mammals too!', '🍼'],
      ['Which group lives in water, has scales and breathes with gills?', 'fish', ['amphibians', 'reptiles', 'mammals'], 'Gills take air from the water.', '🐟'],
      ['Which group has moist skin and lives part of its life in water and part on land?', 'amphibians', ['reptiles', 'fish', 'birds'], 'A tadpole becomes a frog.', '🐸'],
      ['Which group has dry, scaly skin and lays eggs on land?', 'reptiles', ['amphibians', 'fish', 'mammals'], 'Snakes, lizards, turtles and alligators.', '🦎'],
    ] as Q[]),
    1,
  ],
);
const GROUP_HINT = [
  'Lives in water, has scales and gills.',
  'Moist skin; starts life in water, then lives on land.',
  'Dry, scaly skin; lays eggs on land.',
  'Feathers, wings and a beak.',
  'Hair or fur; babies drink milk.',
];

// ---------- Inherited or learned (S5L2) ----------

const TRAITS: Bins = {
  names: ['Inherited trait', 'Acquired trait'],
  items: [
    [T('👁️', 'your eye color'), T('🦒', 'a giraffe’s long neck'), T('🐕', 'a dalmatian’s spots'), T('🌸', 'the color of a flower'), T('🦜', 'the shape of a bird’s beak')],
    [T('🚲', 'knowing how to ride a bike'), T('🩹', 'a scar on your knee'), T('🎹', 'playing the piano'), T('📖', 'being able to read'), T('🗣️', 'speaking Spanish')],
  ],
};
const BEHAVE: Bins = {
  names: ['Instinct', 'Learned behavior'],
  items: [
    [T('🕷️', 'a spider spinning its first web'), T('🐢', 'baby sea turtles crawling to the ocean'), T('🐦', 'a bird building a nest'), T('👶', 'a baby crying when hungry'), T('🐻', 'a bear going into its den for winter')],
    [T('🐕', 'a dog sitting when told “sit”'), T('👟', 'a child tying shoes'), T('🐬', 'a dolphin doing tricks for a fish'), T('🐒', 'a young chimp copying its mother to fish for termites with a stick')],
  ],
};
const traits = mix(
  [sortQ(TRAITS, { ask: (t) => `${up(t.n)}: inherited or acquired?`, hint: (bin) => (bin === 0 ? 'Inherited traits are passed from parents to young.' : 'Acquired traits come from learning or from things that happen to you.') }), 2],
  [sortQ(BEHAVE, { ask: (t) => `${up(t.n)}: instinct or learned behavior?`, hint: (bin) => (bin === 0 ? 'An instinct is done without ever being taught.' : 'A learned behavior is taught or practiced.') }), 2],
);

// ---------- Cells (S5L3) ----------

const CELL: { part: CellPart; does: string; plantOnly?: boolean }[] = [
  { part: 'nucleus', does: 'controls what the cell does' },
  { part: 'cell membrane', does: 'is a thin layer that lets things in and out of the cell' },
  { part: 'cytoplasm', does: 'is the jelly-like fluid that fills the cell' },
  { part: 'cell wall', does: 'is a stiff outer layer that gives a plant cell its shape', plantOnly: true },
  { part: 'chloroplast', does: 'uses sunlight to make food for a plant', plantOnly: true },
];
const cellLabel: Maker = (rng) => {
  const kind = rng() < 0.6 ? 'plant' : 'animal';
  const p = pickOne(rng, CELL.filter((x) => kind === 'plant' || !x.plantOnly));
  const wrong = pickSome(rng, CELL.filter((x) => x !== p), 3);
  return pick(rng, {
    key: `cell:${kind}:${p.part}`,
    prompt: `This is ${kind === 'plant' ? 'a plant' : 'an animal'} cell. What part is the arrow pointing to?`,
    hint: `This part ${p.does}.`,
    summary: `${kind} cell, arrow: ${p.part}`,
    visual: sci({ d: 'cell', kind, mark: p.part }),
    right: wordOpt(p.part),
    wrong: wrong.map((x) => wordOpt(x.part)),
  });
};
const cellJob: Maker = (rng) => {
  const p = pickOne(rng, CELL);
  return pick(rng, {
    key: `celljob:${p.part}`,
    prompt: `Which cell part ${p.does}?`,
    hint: 'Nucleus, cell membrane, cytoplasm, cell wall, chloroplast.',
    summary: `${p.part}: ${p.does}`,
    right: wordOpt(p.part),
    wrong: pickSome(rng, CELL.filter((x) => x !== p), 3).map((x) => wordOpt(x.part)),
  });
};
const cells = mix(
  [cellLabel, 2],
  [cellJob, 2],
  [
    bankQ([
      ['Which two parts are in plant cells but not in animal cells?', 'cell wall and chloroplasts', ['nucleus and cytoplasm', 'cell membrane and nucleus', 'cytoplasm and cell membrane'], 'Plants need to stand stiff and make food from sunlight.', '🌿'],
      ['Which tool do scientists use to see cells?', 'microscope', ['telescope', 'thermometer', 'periscope'], 'Cells are too small to see with your eyes alone.', '🔬'],
      ['All living things are made of…', 'cells', ['rocks', 'plastic', 'water only'], 'Some are made of one cell; you are made of trillions.', '🧫'],
      ['Which shape is a plant cell usually?', 'boxy, like a brick', ['perfectly round', 'star-shaped', 'a long string'], 'The stiff cell wall keeps its shape.', '🧱'],
    ] as Q[]),
    1,
  ],
);

// ---------- Microorganisms (S5L4) ----------

export const MICROBES: Bins = {
  names: ['Helpful', 'Harmful'],
  items: [
    [T('🍞', 'yeast that makes bread dough rise'), T('🥛', 'bacteria that turn milk into yogurt'), T('🍂', 'decomposers that break down dead leaves'), T('💊', 'mold used to make the medicine penicillin'), T('🧀', 'microbes that help make cheese'), T('🫃', 'bacteria in your gut that help digest food')],
    [T('🤒', 'bacteria that cause strep throat'), T('🍓', 'mold that spoils strawberries'), T('🤢', 'bacteria that cause food poisoning'), T('🦶', 'a fungus that causes athlete’s foot'), T('🩹', 'germs that infect a dirty cut')],
  ],
};
const microbes = mix(
  [sortQ(MICROBES, { ask: (t) => `${up(t.n)}: helpful or harmful?`, hint: (bin) => (bin === 0 ? 'It helps people, plants or animals.' : 'It makes living things sick or spoils food.') }), 3],
  [
    bankQ([
      ['Microorganisms are…', 'living things too small to see without a microscope', ['tiny rocks', 'baby insects', 'drops of water'], 'Bacteria, some fungi and other tiny living things.', '🔬'],
      ['Why should you wash your hands with soap?', 'to wash away harmful germs', ['to feed bacteria', 'to make your hands grow', 'to make microbes bigger'], 'Soap and water remove germs.', '🧼'],
      ['Keeping food in the refrigerator helps because cold…', 'slows the growth of microbes', ['kills all microbes', 'adds vitamins', 'makes mold grow'], 'Microbes grow fast when warm.', '🧊'],
    ] as Q[]),
    1,
  ],
);

export const makers: Record<string, Maker> = {
  'sci-planets': planets,
  'sci-earth-moon': earthMoon,
  'sci-phases': phases,
  'sci-watercycle': watercycle,
  'sci-weather4': weather4,
  'sci-fronts': fronts,
  'sci-see-through': seeThrough,
  'sci-reflect': reflect,
  'sci-pitch': pitch,
  'sci-gravity': gravity,
  'sci-machines': machines,
  'sci-roles': roles,
  'sci-foodweb': foodweb,
  'sci-landforms': landforms,
  'sci-weathering': weathering,
  'sci-changes': changes,
  'sci-circuits': circuits,
  'sci-conductors': conductors,
  'sci-static': staticQ,
  'sci-electromagnets': electromagnets,
  'sci-vertebrates': vertebrates,
  'sci-groups': groups,
  'sci-traits': traits,
  'sci-cells': cells,
  'sci-microbes': microbes,
};
