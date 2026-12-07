// 3rd grade: S3E1 rocks and soil, S3E2 fossils, S3P1 heat, S3L1 Georgia's regions and
// adaptations, S3L2 pollution and conservation.

import { bankQ, few, mix, sortQ, T, tfQ, whichQ, type Bins, type Maker, type Q } from '../kit';

// ---------- Testing rocks (S3E1) ----------

const rocks = mix(
  [
    bankQ([
      ['Which property tells how shiny a mineral is?', 'luster', ['hardness', 'texture', 'weight'], 'Shiny like metal, or dull like chalk.', '💎'],
      ['Which property tells whether one mineral can scratch another?', 'hardness', ['luster', 'color', 'texture'], 'A harder mineral scratches a softer one.', '🪨'],
      ['How a rock feels (rough, smooth or grainy) is its…', 'texture', ['luster', 'hardness', 'color'], 'Run your fingers over it.', '✋'],
      ['A mineral scratches glass. Compared with glass, it is…', 'harder', ['softer', 'shinier', 'lighter'], 'Only something harder can scratch it.', '🪟'],
      ['You can scratch talc with your fingernail. Talc is…', 'very soft', ['very hard', 'very shiny', 'a metal'], 'Your fingernail is soft, so talc must be softer.', '💅'],
      ['Which is the hardest mineral of all?', 'diamond', ['talc', 'chalk', 'salt'], 'It can scratch every other mineral.', '💎'],
      ['Rocks are made of one or more…', 'minerals', ['plants', 'animals', 'clouds'], 'Granite has several minerals you can see as specks.', '🪨'],
      ['A mineral that looks shiny like a metal has a … luster.', 'metallic', ['dull', 'soft', 'rough'], 'Like a new coin.', '✨'],
      ['Which tool helps you see the tiny grains in a rock?', 'hand lens', ['thermometer', 'rain gauge', 'magnet'], 'It makes small things look bigger.', '🔍'],
      ['How do scientists test the hardness of a mineral?', 'scratch it with other things', ['weigh it', 'smell it', 'put it in water'], 'Does it scratch, or get scratched?', '🧪'],
      ['Which is harder: a steel nail or your fingernail?', 'steel nail', ['fingernail', 'they are the same'], 'The nail can scratch things your fingernail cannot.', '🔩'],
      ['Over a very long time, water and wind break rocks into…', 'smaller pieces', ['bigger rocks', 'minerals of gold', 'water'], 'Pebbles, sand and finally soil.', '🌊'],
      ['Which two properties can you see just by looking at a rock?', 'color and luster', ['hardness and weight', 'smell and taste', 'hardness and texture'], 'You need to touch or scratch it for the others.', '👀'],
    ] as Q[]),
    3,
  ],
  [
    tfQ([
      ['Granite has speckled grains you can see.', true, 'Its specks are different minerals.', '🪨'],
      ['All rocks are the same color.', false, 'Rocks can be many colors because they have different minerals.', '🪨'],
      ['Wind and water can change rocks over time.', true, 'They wear rocks down into smaller pieces.', '🌬️'],
      ['A dull mineral is very shiny.', false, 'Dull means not shiny.', '🪨'],
    ]),
    1,
  ],
);

// ---------- Sand, clay and loam (S3E1) ----------

const SOIL: Bins = {
  names: ['Sand', 'Clay', 'Loam'],
  items: [
    [T('🏖️', 'gritty, with big grains'), T('🚿', 'water drains through it fastest'), T('🏝️', 'found on beaches')],
    [T('🏺', 'smooth and sticky when wet'), T('💧', 'holds water the longest'), T('🧱', 'can be shaped into pots and bricks')],
    [T('🍂', 'dark and crumbly, full of humus'), T('🥕', 'best for growing most garden plants'), T('🪱', 'a mix of sand, clay and humus')],
  ],
};
const soil = mix(
  [sortQ(SOIL, { ask: (t) => `Which soil is ${t.n}?`, hint: (bin) => ['Sand has the biggest grains.', 'Clay has the tiniest grains.', 'Loam is the mix gardeners love.'][bin] }), 2],
  [
    bankQ([
      ['Humus is…', 'bits of dead plants and animals', ['tiny rocks', 'water', 'air bubbles'], 'It makes soil dark and rich.', '🍂'],
      ['Georgia’s red clay gets its color from…', 'iron in the soil', ['red leaves', 'red rain', 'red worms'], 'Iron makes it rusty red.', '🟥'],
      ['A pond needs soil that water drains through slowly. Which is best?', 'clay', ['sand', 'gravel', 'humus'], 'Its tiny grains pack tightly.', '🦆'],
      ['A farmer wants to grow vegetables. Which soil is best?', 'loam', ['sand', 'clay', 'gravel'], 'It holds some water and has nutrients from humus.', '🥕'],
      ['Soil is made of bits of rock, humus, water and…', 'air', ['plastic', 'glass', 'metal'], 'Tiny spaces between grains hold air.', '🌬️'],
      ['Which soil feels gritty between your fingers?', 'sand', ['clay', 'loam', 'humus'], 'Its grains are the biggest.', '🏖️'],
    ] as Q[]),
    1,
  ],
);

// ---------- Fossils (S3E2) ----------

const fossils = mix(
  [
    bankQ([
      ['A fossil is…', 'the remains or trace of a living thing from long ago', ['a shiny new rock', 'a kind of mineral', 'an animal living today'], 'Bones, shells, footprints and leaf prints can become fossils.', '🦴'],
      ['Most fossils form in layers of…', 'mud and sand that harden into rock', ['lava', 'ice', 'clouds'], 'Layers pile up and press down over millions of years.', '🪨'],
      ['A fossil fish is found on a mountain top. Long ago that place was…', 'covered by water', ['a desert', 'covered in ice', 'a city'], 'Fish live in water.', '🐟'],
      ['Fossil palm leaves are found in a cold place. Long ago it was…', 'warm', ['colder', 'under ice', 'dark'], 'Palm trees grow where it is warm.', '🌴'],
      ['Which is most likely to become a fossil?', 'a clam shell', ['a flower petal', 'a jellyfish', 'a mushroom'], 'Hard parts last long enough to be buried and turn to stone.', '🐚'],
      ['Scientists who study fossils are called…', 'paleontologists', ['astronomers', 'meteorologists', 'geologists of weather'], 'They dig up and study ancient life.', '🦕'],
      ['Fossils of animals that live nowhere today show those animals are…', 'extinct', ['asleep', 'hiding', 'still growing'], 'Like the dinosaurs.', '🦖'],
      ['In layers of rock, the oldest fossils are usually…', 'in the bottom layers', ['in the top layers', 'in the middle only', 'on the surface'], 'Older layers are covered by newer ones.', '📚'],
      ['A footprint pressed into mud that turned to rock is a…', 'trace fossil', ['mineral', 'cast of a shell', 'living thing'], 'It shows where an animal walked.', '👣'],
      ['Sticky tree sap that hardened (amber) can hold a fossil…', 'insect', ['elephant', 'whale', 'tree'], 'Small animals get stuck in the sap.', '🦟'],
      ['Fossil shark teeth are found in Georgia’s Coastal Plain. That land was once…', 'under the ocean', ['a mountain', 'a glacier', 'a desert'], 'Sharks live in the sea.', '🦈'],
    ] as Q[]),
    3,
  ],
  [
    tfQ([
      ['Dinosaur bones are fossils.', true, 'They turned to stone over millions of years.', '🦴'],
      ['Fossils form in just a few days.', false, 'It takes thousands to millions of years.', '⏳'],
      ['A shell pressed into mud can leave a fossil print.', true, 'The mud hardens and keeps the shape.', '🐚'],
      ['Fossils tell us what living things and places were like long ago.', true, 'They are clues to the past.', '🔍'],
    ]),
    1,
  ],
);

// ---------- Heat and sunlight (S3P1) ----------

export const HEAT: Bins = {
  names: ['Gives off heat', 'Does not'],
  items: [
    [T('☀️', 'the sun'), T('🔥', 'a campfire'), T('🍞', 'a toaster that is on'), T('🕯️', 'a burning candle'), T('🍳', 'a hot stove')],
    [T('🧊', 'an ice cube'), T('⛄', 'a snowman'), T('🥛', 'cold milk'), T('🍦', 'ice cream')],
  ],
};
const heat = mix(
  [whichQ(HEAT, { ask: () => 'Which one is a source of heat?', hint: () => 'A heat source makes things around it warmer.', bins: [0] }), 1],
  [
    bankQ([
      ['What is Earth’s main source of heat?', 'the sun', ['the moon', 'campfires', 'ovens'], 'It warms land, water and air.', '☀️'],
      ['Rubbing your hands together quickly makes them…', 'warm', ['cold', 'wet', 'sticky'], 'Rubbing (friction) makes heat.', '🙌'],
      ['Which shirt gets hotter in the sun?', 'a black shirt', ['a white shirt', 'a yellow shirt'], 'Dark colors take in more sunlight.', '👕'],
      ['A thermometer measures…', 'temperature', ['weight', 'length', 'rain'], 'How hot or cold something is.', '🌡️'],
      ['One cup of water sits in the sun, one in the shade. Which gets warmer?', 'the cup in the sun', ['the cup in the shade', 'they stay the same'], 'Sunlight warms things.', '🥤'],
      ['What would keep a cooler from warming up in the sun?', 'a white cover', ['a black cover', 'no cover'], 'Light colors bounce sunlight away.', '🧊'],
      ['Heat moves from…', 'warmer things to cooler things', ['cooler things to warmer things', 'up only', 'down only'], 'A hot cup of cocoa warms your hands.', '☕'],
      ['A metal spoon in hot soup gets hot because metal…', 'lets heat move through it easily', ['makes its own heat', 'is cold', 'blocks heat'], 'Metals are good at passing heat along.', '🥄'],
      ['Which cup keeps hot cocoa hot the longest?', 'a foam cup', ['a thin metal cup', 'a cup with no lid in the wind'], 'Foam slows heat from moving out.', '☕'],
      ['Which place on a playground is coolest on a sunny day?', 'under a shady tree', ['on the black top', 'on the metal slide'], 'Shade blocks the sunlight.', '🌳'],
    ] as Q[]),
    3,
  ],
  [
    tfQ([
      ['Dark colors take in more sunlight than light colors.', true, 'That is why black pavement gets so hot.', '⬛'],
      ['Shade is cooler than a sunny spot.', true, 'Shade blocks the sun’s heat.', '🌳'],
      ['Ice gives off heat.', false, 'Ice is cold. It takes in heat and melts.', '🧊'],
    ]),
    1,
  ],
);

// ---------- Georgia's regions (S3L1) ----------

const REGIONS: Bins = {
  names: ['Blue Ridge', 'Valley and Ridge', 'Appalachian Plateau', 'Piedmont', 'Coastal Plain'],
  items: [
    [T('🏔️', 'Georgia’s highest mountain, Brasstown Bald'), T('🥾', 'where the Appalachian Trail begins'), T('🐻', 'cool mountain forests with black bears')],
    [T('⛰️', 'long ridges with farm valleys between them'), T('🌄', 'in northwest Georgia, between the mountains and the plateau, with long parallel ridges')],
    [T('🏞️', 'Cloudland Canyon, in the far northwest corner'), T('🕳️', 'the smallest region, with caves and canyons')],
    [T('🏙️', 'Atlanta and Forsyth County'), T('🟥', 'rolling hills and red clay soil'), T('🐿️', 'gray squirrels in oak and pine woods around our homes')],
    [T('🥜', 'flat land with peanut and cotton farms'), T('🐊', 'the Okefenokee Swamp with alligators'), T('🐢', 'gopher tortoises in longleaf pine forests'), T('🏖️', 'sandy soil and the beaches by the ocean')],
  ],
};
const regions = mix(
  [few(sortQ(REGIONS, { ask: (t) => `Which region of Georgia has ${t.n}?`, hint: (bin) => REGION_HINT[bin] }), 4), 2],
  [
    bankQ([
      ['Which is the largest of Georgia’s regions?', 'Coastal Plain', ['Blue Ridge', 'Piedmont', 'Appalachian Plateau'], 'It covers more than half the state.', '🗺️'],
      ['Which is the smallest of Georgia’s regions?', 'Appalachian Plateau', ['Coastal Plain', 'Piedmont', 'Blue Ridge'], 'It is a small corner in the northwest.', '🗺️'],
      ['Forsyth County, where we live, is in which region?', 'Piedmont', ['Coastal Plain', 'Blue Ridge', 'Valley and Ridge'], 'Rolling hills and red clay.', '🏡'],
      ['Which region has the tallest mountains in Georgia?', 'Blue Ridge', ['Piedmont', 'Coastal Plain', 'Valley and Ridge'], 'Brasstown Bald is there.', '🏔️'],
      ['The Okefenokee Swamp is in which region?', 'Coastal Plain', ['Piedmont', 'Blue Ridge', 'Appalachian Plateau'], 'Down in south Georgia, flat and wet.', '🐊'],
      ['Which animal lives in the Okefenokee Swamp?', 'alligator', ['black bear in a cave', 'polar bear', 'camel'], 'It loves warm, wet places.', '🐊'],
      ['Where would you most likely find a loggerhead sea turtle nest?', 'on a Georgia beach', ['on a mountain top', 'in a cave', 'in red clay hills'], 'They lay eggs in the sand by the ocean.', '🐢'],
    ] as Q[]),
    1,
  ],
);
const REGION_HINT = [
  'The mountains of north Georgia.',
  'Long ridges and valleys in the northwest.',
  'The tiny northwest corner with canyons.',
  'The middle of the state, where we live: hills and red clay.',
  'The flat, sandy south and the coast.',
];

// ---------- Adaptations (S3L1) ----------

export const ADAPT: Bins = {
  names: ['Camouflage', 'Hibernation', 'Migration', 'Mimicry'],
  items: [
    [T('🦎', 'a green anole turns brown to match a tree trunk'), T('🐇', 'a snowshoe hare grows white fur for winter'), T('🐙', 'an octopus changes color to match the rocks'), T('🦉', 'an owl’s feathers look just like tree bark')],
    [T('🐻', 'a black bear sleeps through the winter in a den'), T('🐿️', 'a chipmunk sleeps in its burrow all winter'), T('🦇', 'bats sleep in caves through the cold months')],
    [T('🦋', 'monarch butterflies fly to Mexico for the winter'), T('🐦', 'birds fly south when it gets cold'), T('🐋', 'whales swim to warm water to have their babies'), T('🦌', 'caribou walk hundreds of miles to find food')],
    [T('🪰', 'a harmless hover fly has stripes like a bee'), T('🐍', 'a harmless scarlet king snake has bands like a coral snake'), T('🐛', 'a caterpillar has spots that look like snake eyes')],
  ],
};
const adapt = mix(
  [sortQ(ADAPT, { ask: (t) => `${t.n.charAt(0).toUpperCase() + t.n.slice(1)}. Which adaptation is this?`, hint: (bin) => ADAPT_HINT[bin] }), 3],
  [
    bankQ([
      ['An adaptation is…', 'a body part or behavior that helps a living thing survive', ['a kind of food', 'a home', 'a type of weather'], 'Like thick fur in the cold or a long neck for high leaves.', '🦒'],
      ['A duck’s webbed feet help it…', 'swim', ['climb trees', 'dig', 'fly faster'], 'They push water like paddles.', '🦆'],
      ['A cactus stores water in its thick stem because it lives…', 'in a dry desert', ['in a rain forest', 'in the ocean', 'in a swamp'], 'Deserts get very little rain.', '🌵'],
      ['Thick fat and fur help a polar bear…', 'stay warm', ['swim faster', 'see at night', 'hide in trees'], 'The Arctic is very cold.', '❄️'],
    ] as Q[]),
    1,
  ],
);
const ADAPT_HINT = [
  'Blending in with the colors around it.',
  'A long, deep sleep through the winter.',
  'Moving to a new place for part of the year.',
  'Looking like a different, more dangerous animal.',
];

// ---------- Pollution, conservation (S3L2) ----------

export const POLLUTION: Bins = {
  names: ['Air', 'Water', 'Land'],
  items: [
    [T('🏭', 'smoke from a factory chimney'), T('🚗', 'exhaust from cars stuck in traffic'), T('🔥', 'burning a pile of trash')],
    [T('🛢️', 'oil spilled in the ocean'), T('🧴', 'soap and chemicals washed into a river'), T('🥤', 'plastic cups floating in a lake')],
    [T('🚯', 'litter dropped on the ground'), T('🗑️', 'garbage dumped in the woods'), T('🛞', 'old tires left in a field')],
  ],
};
const pollution = mix(
  [sortQ(POLLUTION, { ask: (t) => `${t.n.charAt(0).toUpperCase() + t.n.slice(1)}: what kind of pollution is this?`, hint: (bin) => ['It goes up into the air we breathe.', 'It gets into rivers, lakes or the ocean.', 'It is left lying on the ground.'][bin] }), 2],
  [
    bankQ([
      ['Pollution is…', 'harmful things added to air, water or land', ['clean rain', 'new plants', 'fresh air'], 'It makes the environment dirty and unsafe.', '🏭'],
      ['How can plastic in the ocean hurt sea turtles?', 'they mistake it for food', ['it keeps them warm', 'it helps them swim', 'it feeds them'], 'A floating bag looks like a jellyfish.', '🐢'],
      ['Which helps keep air cleaner?', 'riding a bike instead of driving', ['burning leaves', 'leaving the car running', 'more factory smoke'], 'Less exhaust goes into the air.', '🚲'],
      ['What happens to fish when a river is polluted?', 'they can get sick or die', ['they grow faster', 'nothing', 'they turn into frogs'], 'Pollution harms the habitat.', '🐟'],
    ] as Q[]),
    1,
  ],
);
export const RRR: Bins = {
  names: ['Reduce', 'Reuse', 'Recycle'],
  items: [
    [T('🚰', 'turn off the water while you brush your teeth'), T('💡', 'turn off the lights when you leave a room'), T('🚿', 'take shorter showers')],
    [T('🫙', 'use an old jar to hold pencils'), T('👕', 'give outgrown clothes to someone else'), T('🍶', 'refill the same water bottle every day')],
    [T('♻️', 'put cans in the recycling bin'), T('📰', 'send old newspapers to be made into new paper'), T('🧴', 'turn plastic bottles into new fleece jackets')],
  ],
};
const conserve = mix(
  [sortQ(RRR, { ask: (t) => `${t.n.charAt(0).toUpperCase() + t.n.slice(1)}. Is this reduce, reuse or recycle?`, hint: (bin) => ['Reduce means use less.', 'Reuse means use it again.', 'Recycle means make it into something new.'][bin] }), 2],
  [
    bankQ([
      ['Conservation means…', 'saving and protecting natural resources', ['using up everything', 'throwing things away', 'building more roads'], 'Using less and taking care of nature.', '🌍'],
      ['Which is a natural resource?', 'water', ['plastic toys', 'cars', 'video games'], 'It comes from nature.', '💧'],
      ['Planting trees helps because trees…', 'clean the air and give animals homes', ['make more trash', 'use up water only', 'make noise'], 'Trees give off oxygen and shelter wildlife.', '🌳'],
      ['Which saves the most trash: a reusable lunch box or a new paper bag every day?', 'a reusable lunch box', ['a new paper bag every day'], 'Using the same thing again makes less trash.', '🍱'],
    ] as Q[]),
    1,
  ],
);

export const makers: Record<string, Maker> = {
  'sci-rocks': rocks,
  'sci-soil': soil,
  'sci-fossils': fossils,
  'sci-heat': heat,
  'sci-regions': regions,
  'sci-adapt': adapt,
  'sci-pollution': pollution,
  'sci-conserve': conserve,
};
