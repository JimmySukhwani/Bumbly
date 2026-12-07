// Stories and articles, all written for Bumbly. In each question the first choice is right.
// A choice is text, or [emoji, words] for a picture (Pre-K).

import type { GradeId } from '../../curriculum';
import type { Passage } from '../types';
import { READINGS_45 } from './reading45';

export interface ReadingQuestion {
  focus: string;
  q: string;
  options: (string | [string, string])[];
  hint: string;
}

export interface Reading {
  id: string;
  grades: GradeId[];
  passage: Passage;
  questions: ReadingQuestion[];
}

const story = (id: string, grades: GradeId[], title: string, emoji: string, text: string[], questions: ReadingQuestion[]): Reading => ({
  id,
  grades,
  passage: { title, emoji, paragraphs: text },
  questions,
});

export const READINGS: Reading[] = [
  // ---------- Pre-K: listen and answer ----------
  story('max', ['prek'], 'Max and the Ball', '🐶', ['Max is a little brown dog. Max has a red ball. He likes to run and get the ball in the yard.'], [
    { focus: 'listen', q: 'Who is the story about?', options: [['🐶', 'a dog'], ['🐱', 'a cat'], ['🐟', 'a fish']], hint: 'Max is a little brown dog.' },
    { focus: 'listen', q: 'What does Max play with?', options: [['⚽', 'a ball'], ['🪁', 'a kite'], ['🧸', 'a teddy bear']], hint: 'Max has a red ball.' },
  ]),
  story('rain', ['prek'], 'Rainy Day', '☔', ['It is raining. Lily puts on her boots and her coat. She jumps in a big puddle. Splash!'], [
    { focus: 'listen', q: 'What is the weather like?', options: [['🌧️', 'rainy'], ['☀️', 'sunny'], ['❄️', 'snowy']], hint: 'It is raining.' },
    { focus: 'listen', q: 'What did Lily put on her feet?', options: [['👢', 'boots'], ['🩴', 'flip-flops'], ['🧦', 'socks']], hint: 'Lily puts on her boots.' },
  ]),
  story('bedtime', ['prek'], 'Bedtime', '🌙', ['The moon is up. Sam brushes his teeth. Mom reads him a book. Then Sam goes to sleep.'], [
    { focus: 'listen', q: 'What did Mom read to Sam?', options: [['📖', 'a book'], ['✉️', 'a letter'], ['🗺️', 'a map']], hint: 'Mom reads him a book.' },
    { focus: 'listen', q: 'When does this story happen?', options: [['🌙', 'at night'], ['🌅', 'in the morning'], ['🏖️', 'at the beach']], hint: 'The moon is up.' },
  ]),
  story('bunny', ['prek'], 'The Hungry Bunny', '🐰', ['A bunny was hungry. It hopped to the garden. It found an orange carrot and ate it all up.'], [
    { focus: 'listen', q: 'What did the bunny eat?', options: [['🥕', 'a carrot'], ['🍎', 'an apple'], ['🍕', 'pizza']], hint: 'It found an orange carrot.' },
    { focus: 'listen', q: 'How did the bunny feel at the start?', options: [['😋', 'hungry'], ['😴', 'sleepy'], ['😢', 'sad']], hint: 'A bunny was hungry.' },
  ]),
  story('birthday', ['prek'], 'Ava’s Birthday', '🎂', ['Today is Ava’s birthday. She is five! Her friends sing to her. Ava blows out the candles on her cake.'], [
    { focus: 'listen', q: 'What did Ava blow out?', options: [['🕯️', 'candles'], ['🎈', 'balloons'], ['🫧', 'bubbles']], hint: 'Ava blows out the candles on her cake.' },
    { focus: 'listen', q: 'How old is Ava?', options: [['5️⃣', 'five'], ['2️⃣', 'two'], ['9️⃣', 'nine']], hint: 'She is five!' },
  ]),
  story('snow', ['prek'], 'Snow Day', '⛄', ['Snow fell all night. Ben and his dad made a snowman. They gave it a carrot nose.'], [
    { focus: 'listen', q: 'What did Ben and his dad make?', options: [['⛄', 'a snowman'], ['🏰', 'a castle'], ['🪁', 'a kite']], hint: 'They made a snowman.' },
    { focus: 'listen', q: 'What was the snowman’s nose?', options: [['🥕', 'a carrot'], ['🍌', 'a banana'], ['🍪', 'a cookie']], hint: 'They gave it a carrot nose.' },
  ]),

  // ---------- Kindergarten stories ----------
  story('mitten', ['k'], 'The Lost Mitten', '🧤', [
    'Rosa went to the park on a cold day. She played on the slide.',
    'When she got home, one mitten was gone! Rosa and her mom went back to the park. They found the mitten by the slide.',
  ], [
    { focus: 'characters-setting', q: 'Who is in the story?', options: ['Rosa and her mom', 'Rosa and her dog', 'a teacher and a bus driver'], hint: 'Rosa and her mom went back to the park.' },
    { focus: 'characters-setting', q: 'Where does Rosa play?', options: ['at the park', 'at the beach', 'at school'], hint: 'Rosa went to the park.' },
    { focus: 'retell', q: 'What happened first?', options: ['Rosa played on the slide.', 'Rosa found her mitten.', 'Rosa went home.'], hint: 'Look at the start of the story.' },
    { focus: 'retell', q: 'What happened at the end?', options: ['They found the mitten by the slide.', 'Rosa lost her hat.', 'Rosa went to sleep.'], hint: 'Look at the last sentence.' },
  ]),
  story('pip', ['k'], 'Pip the Frog', '🐸', [
    'Pip the frog lived in a pond. One day, Pip wanted to see the big hill. He hopped and hopped.',
    'At the top, he saw the whole pond. Then he hopped home for dinner.',
  ], [
    { focus: 'characters-setting', q: 'Who is the story about?', options: ['Pip the frog', 'a fish', 'a duck'], hint: 'Look at the title.' },
    { focus: 'characters-setting', q: 'Where does Pip live?', options: ['in a pond', 'in a tree', 'in a house'], hint: 'Pip the frog lived in a pond.' },
    { focus: 'retell', q: 'What happened first?', options: ['Pip wanted to see the big hill.', 'Pip hopped home for dinner.', 'Pip saw the whole pond.'], hint: 'Look at the start of the story.' },
    { focus: 'retell', q: 'What happened last?', options: ['Pip hopped home for dinner.', 'Pip lived in a tree.', 'Pip fell asleep on the hill.'], hint: 'Look at the last sentence.' },
  ]),
  story('bread', ['k'], 'Dan Bakes Bread', '🍞', [
    'Dan and Grandpa baked bread in the kitchen. First, they mixed flour and water.',
    'Next, they put the bread in the oven. Last, they ate warm bread with butter.',
  ], [
    { focus: 'characters-setting', q: 'Who is in the story?', options: ['Dan and Grandpa', 'Dan and his sister', 'a chef and a cat'], hint: 'Dan and Grandpa baked bread.' },
    { focus: 'characters-setting', q: 'Where are Dan and Grandpa?', options: ['in the kitchen', 'in the garden', 'on a boat'], hint: 'They baked bread in the kitchen.' },
    { focus: 'retell', q: 'What did they do after mixing?', options: ['They put the bread in the oven.', 'They ate the bread.', 'They went to the store.'], hint: 'Look for the word "Next".' },
    { focus: 'retell', q: 'What happened last?', options: ['They ate warm bread with butter.', 'They mixed flour and water.', 'They washed the car.'], hint: 'Look for the word "Last".' },
  ]),
  story('beach', ['k'], 'A Day at the Beach', '🏖️', [
    'Kim went to the beach with her brother Tom. They built a sand castle.',
    'A big wave came and washed it away! Kim and Tom laughed and built a new one.',
  ], [
    { focus: 'characters-setting', q: 'Who is in the story?', options: ['Kim and Tom', 'Kim and her mom', 'Tom and his dog'], hint: 'Kim went with her brother Tom.' },
    { focus: 'characters-setting', q: 'Where does the story happen?', options: ['at the beach', 'at the zoo', 'in the snow'], hint: 'Look at the title.' },
    { focus: 'retell', q: 'What happened first?', options: ['They built a sand castle.', 'A wave washed it away.', 'They built a new castle.'], hint: 'Look at the start of the story.' },
    { focus: 'retell', q: 'What happened after the wave?', options: ['They laughed and built a new one.', 'They went home crying.', 'They ate lunch.'], hint: 'Look at the last sentence.' },
  ]),

  // ---------- Kindergarten: main topic ----------
  story('bees-k', ['k'], 'Bees', '🐝', ['Bees live in hives. Bees fly from flower to flower. They make honey. Bees are busy all day long.'], [
    { focus: 'main-topic', q: 'What is this mostly about?', options: ['bees', 'birds', 'trees'], hint: 'Which word is in every sentence?' },
    { focus: 'main-topic', q: 'What do bees make?', options: ['honey', 'milk', 'bread'], hint: 'They make honey.' },
  ]),
  story('trucks', ['k'], 'Trucks', '🚚', ['Trucks are big. Some trucks carry food to stores. Fire trucks help put out fires. Dump trucks carry dirt and rocks.'], [
    { focus: 'main-topic', q: 'What is this mostly about?', options: ['trucks', 'fires', 'stores'], hint: 'Which word is in every sentence?' },
    { focus: 'main-topic', q: 'What do fire trucks help do?', options: ['put out fires', 'carry dirt and rocks', 'bring food to stores'], hint: 'Fire trucks help put out fires.' },
  ]),
  story('penguins', ['k'], 'Penguins', '🐧', ['Penguins are birds, but they cannot fly. They swim in cold water. Penguins slide on their bellies on the ice.'], [
    { focus: 'main-topic', q: 'What is this mostly about?', options: ['penguins', 'ice', 'water'], hint: 'Look at the title.' },
    { focus: 'main-topic', q: 'Where do penguins swim?', options: ['in cold water', 'in warm water', 'in a pool'], hint: 'They swim in cold water.' },
  ]),
  story('seeds', ['k'], 'Seeds', '🌱', ['A seed is very small. Put it in dirt and give it water. The sun helps it grow. Soon it becomes a plant!'], [
    { focus: 'main-topic', q: 'What is this mostly about?', options: ['how a seed grows', 'the sun', 'dirt'], hint: 'What happens to the seed?' },
    { focus: 'main-topic', q: 'What helps the seed grow?', options: ['the sun', 'the moon', 'a toy'], hint: 'The sun helps it grow.' },
  ]),

  // ---------- Grade 1: problem and solution ----------
  story('kite', ['g1'], 'The Stuck Kite', '🪁', [
    'Leo flew his new kite at the park. The wind blew hard, and the kite got stuck in a tall tree. Leo was sad.',
    'His big sister Nina had an idea. She got a long broom and gently pushed the kite down. Leo said thank you and flew his kite again.',
  ], [
    { focus: 'problem-solution', q: 'What was the problem?', options: ['The kite got stuck in a tree.', 'Leo lost his shoe.', 'It started to rain.'], hint: 'Why was Leo sad?' },
    { focus: 'problem-solution', q: 'How was the problem solved?', options: ['Nina pushed the kite down with a broom.', 'Leo bought a new kite.', 'The wind blew the kite down.'], hint: 'What was Nina’s idea?' },
  ]),
  story('toys', ['g1'], 'Too Many Toys', '🧸', [
    'Maya’s room was so messy that she could not find her favorite book. Toys were everywhere!',
    'Maya got three big bins. She put blocks in one bin, dolls in another, and cars in the last one. Then she found her book under the bed.',
  ], [
    { focus: 'problem-solution', q: 'What was the problem?', options: ['Maya could not find her book in her messy room.', 'Maya had no toys.', 'Maya’s book was torn.'], hint: 'Read the first sentence.' },
    { focus: 'problem-solution', q: 'How did Maya solve the problem?', options: ['She sorted her toys into bins.', 'She asked for a new book.', 'She went outside to play.'], hint: 'What did Maya do with the three bins?' },
  ]),
  story('plant', ['g1'], 'The Thirsty Plant', '🪴', [
    'Sam’s plant had droopy leaves. It looked sick. Sam’s dad said, “I think it needs water and sun.”',
    'Sam watered the plant and moved it next to the window. In two days, the leaves stood up tall again.',
  ], [
    { focus: 'problem-solution', q: 'What was the problem?', options: ['The plant had droopy leaves.', 'The plant grew too big.', 'Sam lost his plant.'], hint: 'How did the plant look?' },
    { focus: 'problem-solution', q: 'How was the problem solved?', options: ['Sam gave it water and sun.', 'Sam bought a new plant.', 'Sam put it in a dark closet.'], hint: 'What did Dad say it needed?' },
  ]),
  story('lunch', ['g1'], 'Lunch Mix-Up', '🥪', [
    'At lunch, Ella opened her lunch box and found a tuna sandwich. Ella does not like tuna!',
    'Her friend Jack had a cheese sandwich, and he did not like cheese. They traded sandwiches, and both of them smiled.',
  ], [
    { focus: 'problem-solution', q: 'What was the problem?', options: ['Ella and Jack each had a sandwich they did not like.', 'Ella forgot her lunch.', 'Jack spilled his milk.'], hint: 'What did Ella and Jack not like?' },
    { focus: 'problem-solution', q: 'How did they solve the problem?', options: ['They traded sandwiches.', 'They bought pizza.', 'They skipped lunch.'], hint: 'Read the last sentence.' },
  ]),

  // ---------- Grade 1: main topic and details ----------
  story('owls', ['g1'], 'Owls', '🦉', [
    'Owls are birds that hunt at night. They have big eyes to help them see in the dark.',
    'Owls can turn their heads almost all the way around. Their soft feathers help them fly without making a sound.',
  ], [
    { focus: 'topic-details', q: 'What is the main topic?', options: ['owls', 'the night', 'feathers'], hint: 'What is every sentence about?' },
    { focus: 'topic-details', q: 'What helps owls see in the dark?', options: ['their big eyes', 'their soft feathers', 'their sharp claws'], hint: 'Read the second sentence.' },
    { focus: 'topic-details', q: 'How can owls fly without a sound?', options: ['They have soft feathers.', 'They have big eyes.', 'They turn their heads.'], hint: 'Read the last sentence.' },
  ]),
  story('apples', ['g1'], 'Apples', '🍎', [
    'Apples grow on trees. In spring, apple trees have pink and white flowers.',
    'In fall, the apples are ready to pick. Apples can be red, green, or yellow.',
  ], [
    { focus: 'topic-details', q: 'What is the main topic?', options: ['apples', 'spring', 'flowers'], hint: 'What is every sentence about?' },
    { focus: 'topic-details', q: 'When are apples ready to pick?', options: ['in fall', 'in spring', 'in winter'], hint: 'Find the word "pick".' },
    { focus: 'topic-details', q: 'What colors can apples be?', options: ['red, green, or yellow', 'blue or purple', 'black or white'], hint: 'Read the last sentence.' },
  ]),
  story('teeth', ['g1'], 'Healthy Teeth', '🦷', [
    'Your teeth help you bite and chew food. You should brush your teeth two times a day.',
    'Brushing gets rid of germs. A dentist checks your teeth to keep them healthy.',
  ], [
    { focus: 'topic-details', q: 'What is the main topic?', options: ['taking care of your teeth', 'eating food', 'going to school'], hint: 'Look at the title.' },
    { focus: 'topic-details', q: 'How many times a day should you brush?', options: ['two', 'five', 'zero'], hint: 'Find the word "brush".' },
    { focus: 'topic-details', q: 'Who checks your teeth?', options: ['a dentist', 'a baker', 'a pilot'], hint: 'Read the last sentence.' },
  ]),
  story('butterfly', ['g1'], 'From Egg to Butterfly', '🦋', [
    'A butterfly starts as a tiny egg. A caterpillar hatches from the egg and eats lots of leaves.',
    'Then it makes a chrysalis. Later, a butterfly comes out!',
  ], [
    { focus: 'topic-details', q: 'What is the main topic?', options: ['how a butterfly grows', 'leaves', 'eggs'], hint: 'Look at the title.' },
    { focus: 'topic-details', q: 'What does the caterpillar eat?', options: ['leaves', 'rocks', 'fish'], hint: 'Find the word "eats".' },
  ]),

  // ---------- Grade 2: articles (main idea, text features) ----------
  {
    id: 'beavers',
    grades: ['g2'],
    passage: {
      title: 'Busy Beavers',
      emoji: '🦫',
      caption: 'A beaver carries a branch to its dam.',
      paragraphs: [
        'Beavers are amazing builders. They use their strong front teeth to cut down small trees.',
        'Then they drag the branches into a river to build a **dam**. The dam makes a pond, where beavers build a safe home called a **lodge**.',
      ],
      glossary: [
        { word: 'dam', meaning: 'a wall that holds back water' },
        { word: 'lodge', meaning: 'a beaver’s home made of sticks and mud' },
      ],
    },
    questions: [
      { focus: 'main-idea', q: 'What is the main idea?', options: ['Beavers are amazing builders.', 'Beavers have teeth.', 'Rivers have water.'], hint: 'The main idea is often in the first sentence.' },
      { focus: 'main-idea', q: 'What is the second paragraph mostly about?', options: ['how beavers build a dam and a lodge', 'what beavers eat', 'how big beavers are'], hint: 'Read the second paragraph again.' },
      { focus: 'text-features', q: 'What is the heading of this article?', options: ['Busy Beavers', 'A beaver carries a branch to its dam.', 'Glossary'], hint: 'The heading is the big title at the top.' },
      { focus: 'text-features', q: 'Where can you find what “lodge” means?', options: ['the glossary', 'the heading', 'the caption'], hint: 'A glossary lists important words and what they mean.' },
      { focus: 'text-features', q: 'What does the caption tell you?', options: ['A beaver carries a branch to its dam.', 'Beavers eat fish.', 'How to build a lodge.'], hint: 'The caption is the small words under the picture.' },
      { focus: 'text-features', q: 'Why are some words in bold?', options: ['They are important words explained in the glossary.', 'They are people’s names.', 'They are spelled wrong.'], hint: 'Look for the bold words in the glossary.' },
    ],
  },
  {
    id: 'weather',
    grades: ['g2'],
    passage: {
      title: 'Weather Watchers',
      emoji: '🌦️',
      caption: 'A rain gauge collects rain to measure it.',
      paragraphs: [
        'Meteorologists are scientists who study the weather. They use tools to learn about the air around us.',
        'A **thermometer** measures how hot or cold it is. A **rain gauge** measures how much rain falls. With these tools, meteorologists can tell us if we need an umbrella!',
      ],
      glossary: [
        { word: 'thermometer', meaning: 'a tool that measures temperature' },
        { word: 'rain gauge', meaning: 'a tool that measures rain' },
      ],
    },
    questions: [
      { focus: 'main-idea', q: 'What is the main idea?', options: ['Scientists use tools to study the weather.', 'Umbrellas keep you dry.', 'Rain falls from clouds.'], hint: 'What are most of the sentences about?' },
      { focus: 'main-idea', q: 'What is the second paragraph mostly about?', options: ['tools that measure the weather', 'how clouds are made', 'where scientists live'], hint: 'What does each tool in the second paragraph do?' },
      { focus: 'text-features', q: 'What is the heading of this article?', options: ['Weather Watchers', 'A rain gauge collects rain to measure it.', 'thermometer'], hint: 'The heading is the big title at the top.' },
      { focus: 'text-features', q: 'Where can you find what a “thermometer” is?', options: ['the glossary', 'the caption', 'the heading'], hint: 'A glossary lists important words and what they mean.' },
      { focus: 'text-features', q: 'What does the caption tell you?', options: ['A rain gauge collects rain to measure it.', 'Meteorologists are scientists.', 'It will rain tomorrow.'], hint: 'The caption is the small words under the picture.' },
    ],
  },
  {
    id: 'turtles',
    grades: ['g2'],
    passage: {
      title: 'Sea Turtle Babies',
      emoji: '🐢',
      caption: 'Baby sea turtles crawl to the ocean.',
      paragraphs: [
        'Sea turtles live in the ocean, but they lay their eggs on land. A mother turtle digs a nest in the sand and lays about one hundred eggs.',
        'When the babies **hatch**, they crawl straight to the water. They follow the light of the moon on the waves.',
      ],
      glossary: [{ word: 'hatch', meaning: 'to come out of an egg' }],
    },
    questions: [
      { focus: 'main-idea', q: 'What is the main idea?', options: ['Sea turtles live in the ocean but lay their eggs on land.', 'Sand is on the beach.', 'The moon is bright.'], hint: 'What is the whole article about?' },
      { focus: 'main-idea', q: 'What is the second paragraph mostly about?', options: ['what baby turtles do after they hatch', 'how a mother turtle digs a nest', 'what turtles eat'], hint: 'Read the second paragraph again.' },
      { focus: 'text-features', q: 'What does the word “hatch” mean? Use the glossary.', options: ['to come out of an egg', 'to dig a nest', 'to swim fast'], hint: 'Look at the glossary under the article.' },
      { focus: 'text-features', q: 'What does the caption tell you?', options: ['Baby sea turtles crawl to the ocean.', 'Turtles eat jellyfish.', 'Turtles are slow.'], hint: 'The caption is the small words under the picture.' },
      { focus: 'sequence', q: 'What happens right after the babies hatch?', options: ['They crawl to the water.', 'The mother digs a nest.', 'The mother lays eggs.'], hint: 'Find the word "hatch".' },
    ],
  },
  story('sunflower', ['g2'], 'Life of a Sunflower', '🌻', [
    'A sunflower starts as a seed. In spring, the seed sprouts, and a small stem pushes up through the dirt.',
    'The stem grows taller every day. By summer, a big yellow flower opens. In fall, the flower makes new seeds.',
  ], [
    { focus: 'main-idea', q: 'What is the main idea?', options: ['A sunflower grows from a seed into a big flower.', 'Sunflowers are yellow.', 'Seeds are small.'], hint: 'What happens from the start to the end?' },
    { focus: 'main-idea', q: 'What is the first paragraph mostly about?', options: ['how a sunflower starts to grow', 'how tall sunflowers get', 'what color sunflowers are'], hint: 'Read the first paragraph again.' },
    { focus: 'sequence', q: 'What happens right after the seed sprouts?', options: ['A small stem pushes up.', 'The flower makes new seeds.', 'A big yellow flower opens.'], hint: 'Find the word "sprouts".' },
    { focus: 'sequence', q: 'What happens last?', options: ['The flower makes new seeds.', 'The seed sprouts.', 'The stem grows taller.'], hint: 'Read the last sentence.' },
  ]),
  story('pancakes', ['g2'], 'Saturday Pancakes', '🥞', [
    'On Saturday, Jada helped her dad make pancakes. First, she cracked two eggs into a bowl. Next, she added milk and flour and stirred.',
    'Then Dad poured the batter onto the hot pan. When bubbles popped on top, Dad flipped the pancakes. Finally, they ate them with berries.',
  ], [
    { focus: 'sequence', q: 'What did Jada do first?', options: ['She cracked eggs into a bowl.', 'She flipped the pancakes.', 'She ate berries.'], hint: 'Look for the word "First".' },
    { focus: 'sequence', q: 'What happened right before Dad flipped the pancakes?', options: ['Bubbles popped on top.', 'They ate the pancakes.', 'Jada cracked the eggs.'], hint: 'Find the word "flipped".' },
    { focus: 'sequence', q: 'What happened last?', options: ['They ate pancakes with berries.', 'Jada stirred the batter.', 'Dad poured the batter.'], hint: 'Look for the word "Finally".' },
  ]),
  story('fair', ['g2'], 'The Science Fair', '🔬', [
    'Omar wanted to enter the science fair. First, he asked a question: Which paper towel soaks up the most water? Next, he tested three brands.',
    'He wrote his results in a chart. Then he made a poster. At the fair, Omar explained his project, and he won second place!',
  ], [
    { focus: 'sequence', q: 'What did Omar do after he tested the paper towels?', options: ['He wrote his results in a chart.', 'He asked a question.', 'He won second place.'], hint: 'Find the word "tested", then read what comes next.' },
    { focus: 'sequence', q: 'What did Omar do first?', options: ['He asked a question.', 'He made a poster.', 'He tested three brands.'], hint: 'Look for the word "First".' },
  ]),

  // ---------- Grade 3: articles (main idea and details, cause and effect) ----------
  story('hive', ['g3'], 'Honeybees at Work', '🐝', [
    'A honeybee hive is like a busy city where every bee has a job. The queen bee lays all the eggs, sometimes more than a thousand in one day.',
    'Worker bees collect nectar, clean the hive, and feed the babies. Drones have only one job: to help start new hives. When every bee does its part, the whole hive survives.',
  ], [
    { focus: 'idea-details', q: 'What is the main idea?', options: ['In a hive, every bee has a job that helps the hive survive.', 'The queen bee lays eggs.', 'Bees make honey from nectar.'], hint: 'Look at the first and last sentences.' },
    { focus: 'idea-details', q: 'Which detail supports the main idea?', options: ['Worker bees collect nectar, clean the hive, and feed the babies.', 'Honey tastes sweet.', 'Some people are afraid of bees.'], hint: 'Which detail is about a bee’s job?' },
    { focus: 'cause-effect', q: 'What happens when every bee does its part?', options: ['The whole hive survives.', 'The queen flies away.', 'The bees build a new city.'], hint: 'Read the last sentence.' },
  ]),
  story('leaves', ['g3'], 'Why Leaves Change Color', '🍁', [
    'In summer, leaves are green because they are full of chlorophyll, which helps trees make food from sunlight.',
    'In fall, the days get shorter and colder. Because there is less sunlight, trees stop making chlorophyll. As the green fades, yellow and orange colors that were hiding in the leaf finally show.',
  ], [
    { focus: 'idea-details', q: 'What is the main idea?', options: ['Leaves change color in fall because trees stop making chlorophyll.', 'Trees need water.', 'Summer is warm.'], hint: 'Look at the title, then find the answer to it.' },
    { focus: 'cause-effect', q: 'Why do trees stop making chlorophyll in fall?', options: ['There is less sunlight.', 'It rains more.', 'The leaves fall off first.'], hint: 'Find the word "Because".' },
    { focus: 'cause-effect', q: 'What happens as the green fades?', options: ['Yellow and orange colors show.', 'The tree grows taller.', 'The leaves turn blue.'], hint: 'Read the last sentence.' },
    { focus: 'idea-details', q: 'Which detail tells why leaves are green in summer?', options: ['They are full of chlorophyll.', 'The days get shorter.', 'Yellow colors hide in the leaf.'], hint: 'Read the first sentence.' },
  ]),
  story('pony', ['g3'], 'The Pony Express', '🐎', [
    'In 1860, sending a letter across the United States could take weeks. The Pony Express changed that. Riders on fast horses carried mail nearly two thousand miles in about ten days.',
    'Riders switched to fresh horses every ten to fifteen miles. But only eighteen months later, the telegraph could send messages in minutes, so the Pony Express closed.',
  ], [
    { focus: 'idea-details', q: 'What is the main idea?', options: ['The Pony Express sped up the mail until the telegraph replaced it.', 'Horses are fast.', 'Letters need stamps.'], hint: 'What is the whole article about, from start to end?' },
    { focus: 'idea-details', q: 'How long did Pony Express mail take to cross the country?', options: ['about ten days', 'about one hour', 'about one year'], hint: 'Find the word "days".' },
    { focus: 'cause-effect', q: 'Why did the Pony Express close?', options: ['The telegraph sent messages much faster.', 'The horses got tired.', 'People stopped writing letters.'], hint: 'Find the word "so" in the last sentence.' },
    { focus: 'cause-effect', q: 'Why did riders switch horses every ten to fifteen miles?', options: ['Fresh horses could keep running fast.', 'The riders got lost.', 'The mail got heavier.'], hint: 'Think about what happens to a horse that runs a long way.' },
  ]),

  // ---------- Grade 3: stories (character traits, cause and effect) ----------
  story('vase', ['g3'], 'The Broken Vase', '🏺', [
    'Theo was tossing a ball in the living room, even though he knew the rule. Crash! His mom’s blue vase shattered.',
    'Theo could have hidden the pieces. Instead, he found his mom and told her the truth. “I’m sorry,” he said. “I’ll use my allowance to help buy a new one.” His mom hugged him and said she was proud of him for being honest.',
  ], [
    { focus: 'character-traits', q: 'Which word best describes Theo at the end?', options: ['honest', 'lazy', 'sneaky'], hint: 'What did Theo choose to do instead of hiding the pieces?' },
    { focus: 'character-traits', q: 'Which detail shows that Theo is responsible?', options: ['He offered to use his allowance to help buy a new vase.', 'He tossed a ball inside.', 'He knew the rule.'], hint: 'Responsible people fix their mistakes.' },
    { focus: 'cause-effect', q: 'What caused the vase to break?', options: ['Theo was tossing a ball inside.', 'The cat knocked it over.', 'Mom dropped it.'], hint: 'Read the first sentence.' },
    { focus: 'cause-effect', q: 'What happened because Theo told the truth?', options: ['His mom said she was proud of him.', 'Theo lost his ball.', 'Theo had to go to bed early.'], hint: 'Read the last sentence.' },
  ]),
  story('newkid', ['g3'], 'Grace and the New Student', '🏫', [
    'When a new student named Ana joined the class, she sat alone at lunch and stared at her tray. Grace noticed and carried her lunch over. “Want to sit together?” she asked.',
    'Grace showed Ana where the library was and introduced her to the soccer team. By Friday, Ana was laughing with a whole table of new friends.',
  ], [
    { focus: 'character-traits', q: 'Which word best describes Grace?', options: ['kind', 'bossy', 'shy'], hint: 'How did Grace treat Ana?' },
    { focus: 'character-traits', q: 'Which action shows that Grace is caring?', options: ['She sat with Ana at lunch.', 'She played soccer.', 'She went to the library alone.'], hint: 'What did Grace notice, and what did she do?' },
    { focus: 'cause-effect', q: 'Why did Ana have new friends by Friday?', options: ['Grace helped her meet people.', 'Ana changed schools again.', 'The teacher gave her a prize.'], hint: 'Who did Grace introduce Ana to?' },
  ]),
  story('volcano', ['g3'], 'Marco’s Volcano', '🌋', [
    'Marco’s volcano model collapsed the night before the science fair. Instead of giving up, he studied what went wrong. The clay had been too wet.',
    'Marco rebuilt it with a cardboard frame, worked until bedtime, and tested it twice. The next day, it erupted perfectly.',
  ], [
    { focus: 'character-traits', q: 'Which word best describes Marco?', options: ['determined', 'careless', 'grumpy'], hint: 'Did Marco give up?' },
    { focus: 'character-traits', q: 'Which detail shows that Marco did not give up?', options: ['He rebuilt it with a cardboard frame.', 'The model collapsed.', 'The fair was the next day.'], hint: 'What did Marco do after it collapsed?' },
    { focus: 'cause-effect', q: 'Why did the first volcano collapse?', options: ['The clay was too wet.', 'Marco dropped it.', 'His sister broke it.'], hint: 'What did Marco find out went wrong?' },
  ]),
  // =============== More stories (added Dec 2026, so sets repeat less) ===============

  // ---------- Pre-K: listen and answer ----------
  story('duck', ['prek'], 'Little Duck', '🦆', ['A little duck swims in the pond. It says, “Quack, quack!” Then it eats some bread.'], [
    { focus: 'listen', q: 'Where does the duck swim?', options: [['🏞️', 'in a pond'], ['🛁', 'in a bathtub'], ['🌳', 'in a tree']], hint: 'A little duck swims in the pond.' },
    { focus: 'listen', q: 'What does the duck eat?', options: [['🍞', 'bread'], ['🍦', 'ice cream'], ['🥕', 'a carrot']], hint: 'Then it eats some bread.' },
  ]),
  story('park', ['prek'], 'Fun at the Park', '🌳', ['Mia goes to the park with Grandma. Mia goes down the slide. Then they eat ice cream.'], [
    { focus: 'listen', q: 'Who goes to the park with Mia?', options: [['👵', 'Grandma'], ['👮', 'a police officer'], ['🐶', 'a dog']], hint: 'Mia goes to the park with Grandma.' },
    { focus: 'listen', q: 'What do they eat?', options: [['🍦', 'ice cream'], ['🥦', 'broccoli'], ['🍔', 'a burger']], hint: 'Then they eat ice cream.' },
  ]),
  story('tig', ['prek'], 'The Sleepy Cat', '🐱', ['Tig is an orange cat. Tig is sleepy. Tig curls up on a soft bed and takes a nap.'], [
    { focus: 'listen', q: 'What color is Tig?', options: [['🟧', 'orange'], ['🟦', 'blue'], ['🟩', 'green']], hint: 'Tig is an orange cat.' },
    { focus: 'listen', q: 'What does Tig do?', options: [['😴', 'takes a nap'], ['🏃', 'runs a race'], ['🍳', 'cooks eggs']], hint: 'Tig is sleepy.' },
  ]),
  story('bath', ['prek'], 'Bath Time', '🛁', ['Leo gets in the bath. He plays with his toy duck. Mom washes his hair with lots of bubbles.'], [
    { focus: 'listen', q: 'Where is Leo?', options: [['🛁', 'in the bath'], ['🛏️', 'in bed'], ['🚗', 'in the car']], hint: 'Leo gets in the bath.' },
    { focus: 'listen', q: 'What toy does Leo play with?', options: [['🦆', 'a duck'], ['🚂', 'a train'], ['🧩', 'a puzzle']], hint: 'He plays with his toy duck.' },
  ]),
  story('plant-prek', ['prek'], 'Planting a Flower', '🌷', ['Nora and her dad dig a hole. They put in a seed and give it water. Soon a red flower grows.'], [
    { focus: 'listen', q: 'What did they put in the hole?', options: [['🌱', 'a seed'], ['🧸', 'a teddy bear'], ['🚲', 'a bike']], hint: 'They put in a seed.' },
    { focus: 'listen', q: 'What grew?', options: [['🌹', 'a red flower'], ['🍄', 'a mushroom'], ['🌵', 'a cactus']], hint: 'Soon a red flower grows.' },
  ]),

  // ---------- Kindergarten stories ----------
  story('library', ['k'], 'Library Day', '📚', [
    'Ella and her dad went to the library. Ella picked a book about dinosaurs.',
    'At home, Dad read the book to her before bed.',
  ], [
    { focus: 'characters-setting', q: 'Who is in the story?', options: ['Ella and her dad', 'Ella and her teacher', 'a dinosaur and a bird'], hint: 'Ella and her dad went to the library.' },
    { focus: 'characters-setting', q: 'Where did Ella pick a book?', options: ['at the library', 'at the zoo', 'at the beach'], hint: 'Ella and her dad went to the library.' },
    { focus: 'retell', q: 'What happened first?', options: ['Ella and her dad went to the library.', 'Dad read the book.', 'Ella went to bed.'], hint: 'Look at the start of the story.' },
    { focus: 'retell', q: 'What happened last?', options: ['Dad read the book to Ella before bed.', 'Ella picked a book.', 'They went to the library.'], hint: 'Look at the last sentence.' },
  ]),
  story('hens', ['k'], 'Eggs on the Farm', '🐔', [
    'Ben lives on a farm. In the morning, he feeds the hens.',
    'Then he looks in the hen house and finds six eggs. He takes them to Grandma in a basket.',
  ], [
    { focus: 'characters-setting', q: 'Who feeds the hens?', options: ['Ben', 'Grandma', 'a cow'], hint: 'He feeds the hens.' },
    { focus: 'characters-setting', q: 'Where does Ben live?', options: ['on a farm', 'in a city', 'on a boat'], hint: 'Ben lives on a farm.' },
    { focus: 'retell', q: 'What does Ben do first?', options: ['He feeds the hens.', 'He finds six eggs.', 'He takes the eggs to Grandma.'], hint: 'Look for "In the morning".' },
    { focus: 'retell', q: 'What does Ben do last?', options: ['He takes the eggs to Grandma.', 'He feeds the hens.', 'He looks in the hen house.'], hint: 'Look at the last sentence.' },
  ]),
  story('fort', ['k'], 'The Snow Fort', '❄️', [
    'It snowed all night. In the morning, Jay and his friend Lucy built a snow fort in the backyard.',
    'Then they went inside and drank hot cocoa.',
  ], [
    { focus: 'characters-setting', q: 'Who built the snow fort?', options: ['Jay and Lucy', 'Jay and his mom', 'Lucy and her dog'], hint: 'Jay and his friend Lucy built a snow fort.' },
    { focus: 'characters-setting', q: 'Where did they build the fort?', options: ['in the backyard', 'at the beach', 'in the kitchen'], hint: 'They built it in the backyard.' },
    { focus: 'retell', q: 'What happened first?', options: ['It snowed all night.', 'They drank hot cocoa.', 'They built a snow fort.'], hint: 'Look at the first sentence.' },
    { focus: 'retell', q: 'What did they do after they built the fort?', options: ['They drank hot cocoa.', 'They went to school.', 'They built a sand castle.'], hint: 'Look for the word "Then".' },
  ]),
  story('biscuit', ['k'], 'Where Is Biscuit?', '🐕', [
    'Biscuit the puppy was missing! Zoe looked under her bed. Then she looked in the yard.',
    'At last, she found Biscuit asleep in the laundry basket.',
  ], [
    { focus: 'characters-setting', q: 'Who is Biscuit?', options: ['a puppy', 'a cat', 'a baby'], hint: 'Biscuit the puppy was missing!' },
    { focus: 'characters-setting', q: 'Who looked for Biscuit?', options: ['Zoe', 'Zoe’s teacher', 'a firefighter'], hint: 'Zoe looked under her bed.' },
    { focus: 'retell', q: 'Where did Zoe look first?', options: ['under her bed', 'in the yard', 'in the laundry basket'], hint: 'Look at the start of the story.' },
    { focus: 'retell', q: 'How does the story end?', options: ['Zoe found Biscuit asleep in the laundry basket.', 'Biscuit ran away.', 'Zoe got a new puppy.'], hint: 'Look for the words "At last".' },
  ]),

  // ---------- Kindergarten: main topic ----------
  story('frogs', ['k'], 'Frogs', '🐸', ['Frogs live near ponds. Frogs can jump far. They catch bugs with their long tongues. Frogs say ribbit!'], [
    { focus: 'main-topic', q: 'What is this mostly about?', options: ['frogs', 'bugs', 'ponds'], hint: 'Which word is in every sentence?' },
    { focus: 'main-topic', q: 'How do frogs catch bugs?', options: ['with their long tongues', 'with a net', 'with their tails'], hint: 'They catch bugs with their long tongues.' },
  ]),
  story('rain-k', ['k'], 'Rain', '🌧️', ['Rain falls from clouds. Rain makes puddles. Plants drink the rain. Rain helps things grow.'], [
    { focus: 'main-topic', q: 'What is this mostly about?', options: ['rain', 'puddles', 'clouds'], hint: 'Which word is in every sentence?' },
    { focus: 'main-topic', q: 'Where does rain fall from?', options: ['clouds', 'trees', 'the sun'], hint: 'Rain falls from clouds.' },
  ]),
  story('firefighters', ['k'], 'Firefighters', '🚒', ['Firefighters help people. They put out fires with big hoses. They ride in red fire trucks. Firefighters keep us safe.'], [
    { focus: 'main-topic', q: 'What is this mostly about?', options: ['firefighters', 'hoses', 'the color red'], hint: 'Who is every sentence about?' },
    { focus: 'main-topic', q: 'What do firefighters use to put out fires?', options: ['big hoses', 'paint brushes', 'spoons'], hint: 'They put out fires with big hoses.' },
  ]),
  story('moon', ['k'], 'The Moon', '🌙', ['The moon is in the sky at night. Sometimes it looks like a big circle. Sometimes it looks thin, like a banana. Astronauts have walked on the moon.'], [
    { focus: 'main-topic', q: 'What is this mostly about?', options: ['the moon', 'bananas', 'circles'], hint: 'Look at the title.' },
    { focus: 'main-topic', q: 'When is the moon in the sky?', options: ['at night', 'only at lunch', 'never'], hint: 'Read the first sentence.' },
  ]),
  story('dogs-k', ['k'], 'Dogs', '🐶', ['Dogs make good pets. Dogs like to run and play. They wag their tails when they are happy. Dogs need food, water, and walks.'], [
    { focus: 'main-topic', q: 'What is this mostly about?', options: ['dogs', 'tails', 'walks'], hint: 'Which word is in almost every sentence?' },
    { focus: 'main-topic', q: 'What do dogs do when they are happy?', options: ['They wag their tails.', 'They climb trees.', 'They sing songs.'], hint: 'Find the word "happy".' },
  ]),
  story('shapes', ['k'], 'Shapes All Around', '🔺', ['Shapes are all around us. A clock is a circle. A door is a rectangle. A slice of pizza is a triangle.'], [
    { focus: 'main-topic', q: 'What is this mostly about?', options: ['shapes', 'pizza', 'doors'], hint: 'Read the first sentence.' },
    { focus: 'main-topic', q: 'What shape is a slice of pizza?', options: ['a triangle', 'a circle', 'a square'], hint: 'Find the word "pizza".' },
  ]),
  story('bus', ['k'], 'The School Bus', '🚌', ['The school bus is big and yellow. It takes kids to school. The driver stops at every bus stop. Kids sit in their seats and ride safely.'], [
    { focus: 'main-topic', q: 'What is this mostly about?', options: ['the school bus', 'seats', 'drivers'], hint: 'Look at the title.' },
    { focus: 'main-topic', q: 'What color is the school bus?', options: ['yellow', 'purple', 'green'], hint: 'The school bus is big and yellow.' },
  ]),
  story('fish-k', ['k'], 'Fish', '🐟', ['Fish live in water. They use their fins to swim. Fish breathe with gills. Some fish are tiny, and some are very big.'], [
    { focus: 'main-topic', q: 'What is this mostly about?', options: ['fish', 'water', 'fins'], hint: 'Which word is in every sentence?' },
    { focus: 'main-topic', q: 'What do fish use to swim?', options: ['their fins', 'their legs', 'their wings'], hint: 'They use their fins to swim.' },
  ]),

  // ---------- Grade 1: problem and solution ----------
  story('recess', ['g1'], 'Indoor Recess', '🌧️', [
    'It was raining, so the class could not go outside for recess. The kids were grumpy.',
    'Ms. Lee had a plan. She pushed the desks to the side and played freeze dance music. Everyone danced and laughed.',
  ], [
    { focus: 'problem-solution', q: 'What was the problem?', options: ['The class could not go outside because of the rain.', 'The music was too loud.', 'Ms. Lee was sick.'], hint: 'Why were the kids grumpy?' },
    { focus: 'problem-solution', q: 'How did Ms. Lee solve the problem?', options: ['She played freeze dance music inside.', 'She gave everyone an umbrella.', 'She sent the kids home.'], hint: 'What was Ms. Lee’s plan?' },
  ]),
  story('tire', ['g1'], 'The Flat Tire', '🚲', [
    'Owen rode his bike to the park, but the back tire went flat. He could not ride home.',
    'Owen called his mom. She came with a pump, and they filled the tire with air. Owen rode home.',
  ], [
    { focus: 'problem-solution', q: 'What was the problem?', options: ['Owen’s bike tire went flat.', 'Owen lost his helmet.', 'The park was closed.'], hint: 'Why could Owen not ride home?' },
    { focus: 'problem-solution', q: 'How was the problem solved?', options: ['His mom brought a pump to fill the tire.', 'Owen bought a new bike.', 'Owen walked to the store.'], hint: 'What did Owen’s mom bring?' },
  ]),
  story('cookies', ['g1'], 'Not Enough Cookies', '🍪', [
    'Lily baked eight cookies, but ten friends came to her party. There were not enough cookies for everyone!',
    'Lily had an idea. She broke each cookie in half. Now there were plenty to share.',
  ], [
    { focus: 'problem-solution', q: 'What was the problem?', options: ['There were not enough cookies for all her friends.', 'The cookies burned.', 'Nobody came to the party.'], hint: 'Read the end of the first paragraph.' },
    { focus: 'problem-solution', q: 'How did Lily solve the problem?', options: ['She broke each cookie in half.', 'She ate all the cookies.', 'She sent some friends home.'], hint: 'What was Lily’s idea?' },
  ]),
  story('shelf', ['g1'], 'Too High', '📚', [
    'Ravi wanted his favorite book, but it was on the top shelf. He was too short to reach it.',
    'Ravi did not climb the shelf, because that is not safe. He asked his big brother, who reached up and handed him the book.',
  ], [
    { focus: 'problem-solution', q: 'What was the problem?', options: ['The book was too high for Ravi to reach.', 'Ravi’s book was torn.', 'The shelf was broken.'], hint: 'Read the first paragraph.' },
    { focus: 'problem-solution', q: 'How did Ravi solve the problem?', options: ['He asked his big brother for help.', 'He climbed the shelf.', 'He picked a different book.'], hint: 'Who handed Ravi the book?' },
  ]),

  // ---------- Grade 1: main topic and details ----------
  story('bats', ['g1'], 'Bats', '🦇', [
    'Bats are the only mammals that can fly. They sleep upside down during the day.',
    'At night, bats come out to eat bugs and fruit. Many bats make sounds and listen to the echoes to find their way in the dark.',
  ], [
    { focus: 'topic-details', q: 'What is the main topic?', options: ['bats', 'bugs', 'the night'], hint: 'What is every sentence about?' },
    { focus: 'topic-details', q: 'When do bats sleep?', options: ['during the day', 'at night', 'only in winter'], hint: 'Find the word "sleep".' },
    { focus: 'topic-details', q: 'How do many bats find their way in the dark?', options: ['They listen to echoes.', 'They use flashlights.', 'They follow the moon.'], hint: 'Read the last sentence.' },
  ]),
  story('rainbows', ['g1'], 'Rainbows', '🌈', [
    'A rainbow can appear when the sun shines while it rains. Sunlight goes through the raindrops and bends.',
    'The light splits into colors: red, orange, yellow, green, blue, and purple. You see a rainbow when the sun is behind you.',
  ], [
    { focus: 'topic-details', q: 'What is the main topic?', options: ['rainbows', 'rain boots', 'the color blue'], hint: 'Look at the title.' },
    { focus: 'topic-details', q: 'When can a rainbow appear?', options: ['when the sun shines while it rains', 'when it snows at night', 'when it is cloudy all day'], hint: 'Read the first sentence.' },
    { focus: 'topic-details', q: 'Where is the sun when you see a rainbow?', options: ['behind you', 'in front of you', 'under the ground'], hint: 'Read the last sentence.' },
  ]),
  story('trees', ['g1'], 'Trees Help Us', '🌳', [
    'Trees help people and animals. They give us shade on hot days.',
    'Birds and squirrels make homes in trees. Trees also give us fruit, like apples and oranges.',
  ], [
    { focus: 'topic-details', q: 'What is the main topic?', options: ['how trees help us', 'birds', 'hot days'], hint: 'Read the first sentence.' },
    { focus: 'topic-details', q: 'What do trees give us on hot days?', options: ['shade', 'snow', 'raincoats'], hint: 'Find the words "hot days".' },
    { focus: 'topic-details', q: 'Who makes homes in trees?', options: ['birds and squirrels', 'fish and crabs', 'cows and horses'], hint: 'Read the second paragraph.' },
  ]),

  // ---------- Grade 2: articles (main idea, text features, sequence) ----------
  {
    id: 'recycling',
    grades: ['g2'],
    passage: {
      title: 'Where Does Recycling Go?',
      emoji: '♻️',
      caption: 'A truck picks up recycling bins.',
      paragraphs: [
        'When you put a bottle in the recycling bin, its trip is just beginning. A truck takes it to a recycling center, where workers and machines **sort** paper, plastic, and metal.',
        'Next, the plastic is cleaned, chopped into tiny pieces, and heated until it starts to **melt**. The melted plastic can be made into new things, like park benches or even jackets!',
      ],
      glossary: [
        { word: 'sort', meaning: 'to put things into groups' },
        { word: 'melt', meaning: 'to turn soft or liquid when heated' },
      ],
    },
    questions: [
      { focus: 'main-idea', q: 'What is the main idea?', options: ['Recycled things are sorted and made into new things.', 'Trucks are big and loud.', 'Jackets keep you warm.'], hint: 'What happens to the bottle from start to end?' },
      { focus: 'main-idea', q: 'What is the first paragraph mostly about?', options: ['how recycling gets to the center and is sorted', 'what jackets are made of', 'how to wash a bottle'], hint: 'Read the first paragraph again.' },
      { focus: 'text-features', q: 'Where can you find what “sort” means?', options: ['the glossary', 'the caption', 'the heading'], hint: 'A glossary lists important words and what they mean.' },
      { focus: 'text-features', q: 'What does the caption tell you?', options: ['A truck picks up recycling bins.', 'Plastic can become a jacket.', 'Paper comes from trees.'], hint: 'The caption is the small words under the picture.' },
      { focus: 'text-features', q: 'Why are some words in bold?', options: ['They are important words explained in the glossary.', 'They are the names of the workers.', 'They are spelled wrong.'], hint: 'Look for the bold words in the glossary.' },
      { focus: 'sequence', q: 'What happens to the plastic right after it is cleaned?', options: ['It is chopped into tiny pieces.', 'It goes into the bin.', 'It is made into a bench.'], hint: 'Find the word "cleaned".' },
    ],
  },
  {
    id: 'space',
    grades: ['g2'],
    passage: {
      title: 'Life in Space',
      emoji: '🚀',
      caption: 'An astronaut floats inside the space station.',
      paragraphs: [
        'Astronauts live and work on the **space station** for months at a time. There is almost no **gravity** pulling on them, so they float!',
        'At night, astronauts zip into sleeping bags tied to the wall so they don’t drift away. They drink from pouches with straws, because water would float out of a cup in little balls.',
      ],
      glossary: [
        { word: 'space station', meaning: 'a large spacecraft where astronauts live and work' },
        { word: 'gravity', meaning: 'the pull that keeps us on the ground' },
      ],
    },
    questions: [
      { focus: 'main-idea', q: 'What is the main idea?', options: ['Astronauts live and work in space, where things float.', 'Space is dark.', 'Straws are fun to use.'], hint: 'What is the whole article about?' },
      { focus: 'main-idea', q: 'What is the second paragraph mostly about?', options: ['how astronauts sleep and drink while floating', 'how rockets take off', 'what the moon looks like'], hint: 'Read the second paragraph again.' },
      { focus: 'text-features', q: 'What does “gravity” mean? Use the glossary.', options: ['the pull that keeps us on the ground', 'a kind of space food', 'a large spacecraft'], hint: 'Look at the glossary under the article.' },
      { focus: 'text-features', q: 'What does the caption tell you?', options: ['An astronaut floats inside the space station.', 'Astronauts drink from pouches.', 'Rockets are fast.'], hint: 'The caption is the small words under the picture.' },
    ],
  },
  {
    id: 'ants',
    grades: ['g2'],
    passage: {
      title: 'Ant Teamwork',
      emoji: '🐜',
      caption: 'Ants carry a leaf back to their nest.',
      paragraphs: [
        'Ants live together in a big group called a **colony**. One colony can have thousands of ants!',
        'Ants work as a team. Some ants dig a long **tunnel** under the ground. Other ants go out to find food. When an ant finds food, it leaves a smell trail so the others can find it too.',
      ],
      glossary: [
        { word: 'colony', meaning: 'a large group of ants that live together' },
        { word: 'tunnel', meaning: 'a path dug under the ground' },
      ],
    },
    questions: [
      { focus: 'main-idea', q: 'What is the main idea?', options: ['Ants live in colonies and work as a team.', 'Ants are very small.', 'Leaves are green.'], hint: 'What are both paragraphs about?' },
      { focus: 'main-idea', q: 'What is the second paragraph mostly about?', options: ['how ants work as a team', 'how big a colony is', 'what ants look like'], hint: 'Read the first sentence of the second paragraph.' },
      { focus: 'text-features', q: 'Where can you find what a “colony” is?', options: ['the glossary', 'the caption', 'the heading'], hint: 'A glossary lists important words and what they mean.' },
      { focus: 'text-features', q: 'What is the heading of this article?', options: ['Ant Teamwork', 'Ants carry a leaf back to their nest.', 'Glossary'], hint: 'The heading is the big title at the top.' },
      { focus: 'sequence', q: 'What does an ant do right after it finds food?', options: ['It leaves a smell trail.', 'It digs a tunnel.', 'It starts a new colony.'], hint: 'Find the words "finds food".' },
    ],
  },
  {
    id: 'hummingbirds',
    grades: ['g2'],
    passage: {
      title: 'Tiny Hummingbirds',
      emoji: '🐦',
      caption: 'A hummingbird drinks from a flower.',
      paragraphs: [
        'Hummingbirds are some of the smallest birds in the world. Some weigh less than a penny!',
        'A hummingbird’s wings beat so fast that they hum. The bird can **hover** in front of a flower and drink its **nectar** with a long tongue.',
      ],
      glossary: [
        { word: 'hover', meaning: 'to stay in one place in the air' },
        { word: 'nectar', meaning: 'a sweet juice inside flowers' },
      ],
    },
    questions: [
      { focus: 'main-idea', q: 'What is the main idea?', options: ['Hummingbirds are tiny birds with very fast wings.', 'Pennies are small.', 'Flowers are pretty.'], hint: 'What are both paragraphs about?' },
      { focus: 'main-idea', q: 'What is the first paragraph mostly about?', options: ['how small hummingbirds are', 'what hummingbirds eat', 'how hummingbirds sleep'], hint: 'Read the first paragraph again.' },
      { focus: 'text-features', q: 'What does “hover” mean? Use the glossary.', options: ['to stay in one place in the air', 'to fly very far away', 'a sweet juice inside flowers'], hint: 'Look at the glossary under the article.' },
    ],
  },

  // ---------- Grade 2: sequence ----------
  story('tooth', ['g2'], 'The Wiggly Tooth', '🦷', [
    'Cara’s front tooth was wiggly for a week. On Monday, it fell out while she was eating an apple!',
    'First, she rinsed the tooth. Next, she put it in a little box. That night, she put the box under her pillow. In the morning, she found a shiny coin.',
  ], [
    { focus: 'sequence', q: 'What did Cara do right after the tooth fell out?', options: ['She rinsed the tooth.', 'She found a coin.', 'She went to bed.'], hint: 'Look for the word "First".' },
    { focus: 'sequence', q: 'What did Cara do before she put the box under her pillow?', options: ['She put the tooth in the box.', 'She found a shiny coin.', 'She ate breakfast.'], hint: 'Look for the word "Next".' },
    { focus: 'sequence', q: 'What happened last?', options: ['Cara found a shiny coin.', 'Cara rinsed the tooth.', 'The tooth fell out.'], hint: 'Read the last sentence.' },
  ]),
  story('tomatoes', ['g2'], 'Growing Tomatoes', '🍅', [
    'Mr. Ortiz and his class planted tomato seeds in small cups. After a week, tiny green sprouts popped up.',
    'When the plants were as tall as a pencil, the class moved them to the school garden. The plants grew all summer. In August, the class picked red tomatoes and made salsa.',
  ], [
    { focus: 'sequence', q: 'What happened first?', options: ['The class planted seeds in small cups.', 'Tiny sprouts popped up.', 'The class picked tomatoes.'], hint: 'Read the first sentence.' },
    { focus: 'sequence', q: 'What did the class do when the plants were as tall as a pencil?', options: ['They moved them to the school garden.', 'They made salsa.', 'They planted more seeds.'], hint: 'Find the word "pencil".' },
    { focus: 'sequence', q: 'What happened last?', options: ['The class made salsa.', 'The plants grew all summer.', 'Sprouts popped up.'], hint: 'Read the last sentence.' },
  ]),

  // ---------- Grade 3: articles (main idea and details, cause and effect) ----------
  story('coral', ['g3'], 'Coral Reefs in Trouble', '🐠', [
    'Coral reefs look like colorful rocks, but they are built by tiny living animals called coral. Reefs are home to about one out of every four kinds of ocean animals.',
    'When ocean water gets too warm, coral push out the tiny plants that live inside them and give them color. The coral turns white, which is called bleaching. If the water stays warm too long, the coral can die, and the fish lose their homes.',
  ], [
    { focus: 'idea-details', q: 'What is the main idea?', options: ['Coral reefs are important homes that warm water can harm.', 'Fish are colorful.', 'Rocks are hard.'], hint: 'Think about both paragraphs together.' },
    { focus: 'idea-details', q: 'Which detail shows that reefs are important?', options: ['They are home to about one out of every four kinds of ocean animals.', 'Coral looks like rocks.', 'Bleaching turns coral white.'], hint: 'Why would fish need reefs?' },
    { focus: 'cause-effect', q: 'What causes coral to turn white?', options: ['The water gets too warm.', 'Fish eat the coral.', 'People paint the coral.'], hint: 'Find the word "bleaching".' },
    { focus: 'cause-effect', q: 'What can happen if the water stays warm too long?', options: ['The coral can die, and fish lose their homes.', 'The coral turns blue.', 'More fish move to the reef.'], hint: 'Read the last sentence.' },
  ]),
  story('wright', ['g3'], 'The First Airplane', '✈️', [
    'For hundreds of years, people dreamed of flying. Two brothers, Orville and Wilbur Wright, ran a bicycle shop in Ohio. They used what they knew about balance and machines to build gliders.',
    'After many crashes, they added an engine and propellers. On December 17, 1903, at Kitty Hawk, North Carolina, Orville flew for twelve seconds. It was the first powered airplane flight, and it changed travel forever.',
  ], [
    { focus: 'idea-details', q: 'What is the main idea?', options: ['The Wright brothers built the first powered airplane after many tries.', 'Bicycles have two wheels.', 'North Carolina has beaches.'], hint: 'What is the whole article about, from start to end?' },
    { focus: 'idea-details', q: 'How long was the first flight?', options: ['twelve seconds', 'twelve minutes', 'twelve hours'], hint: 'Find the word "flew".' },
    { focus: 'idea-details', q: 'Which detail shows that the brothers kept trying?', options: ['After many crashes, they added an engine and propellers.', 'They ran a bicycle shop.', 'The flight was in December.'], hint: 'What did they do after things went wrong?' },
    { focus: 'cause-effect', q: 'How did running a bicycle shop help the brothers?', options: ['They learned about balance and machines.', 'They earned money to buy a plane.', 'They met a pilot there.'], hint: 'Read the end of the first paragraph.' },
  ]),
  story('sleep', ['g3'], 'Why We Need Sleep', '😴', [
    'Sleep is not just resting. While you sleep, your brain sorts out what you learned during the day, and your body repairs itself and grows.',
    'Kids your age need about ten hours of sleep each night. Without enough sleep, it is harder to pay attention, remember things, and stay in a good mood. That is why a regular bedtime is a smart habit.',
  ], [
    { focus: 'idea-details', q: 'What is the main idea?', options: ['Sleep helps your brain and body, so kids need enough of it.', 'Beds are soft.', 'Some kids stay up late.'], hint: 'Look at the first and last sentences.' },
    { focus: 'idea-details', q: 'About how many hours of sleep do kids need?', options: ['about ten hours', 'about two hours', 'about twenty hours'], hint: 'Find the word "hours".' },
    { focus: 'cause-effect', q: 'What can happen without enough sleep?', options: ['It is harder to pay attention and remember.', 'You grow taller overnight.', 'Your brain learns more.'], hint: 'Find the word "Without".' },
    { focus: 'cause-effect', q: 'Why is a regular bedtime a smart habit?', options: ['It helps you get enough sleep.', 'It makes the night shorter.', 'It means no homework.'], hint: 'Find the words "That is why".' },
  ]),
  story('workdogs', ['g3'], 'Dogs at Work', '🐕', [
    'Some dogs have important jobs. Guide dogs help people who cannot see cross streets safely. Search dogs use their strong noses to find people who are lost.',
    'Training a working dog can take up to two years. The dogs learn to stay calm in crowds and to follow commands, even when there are loud noises around them.',
  ], [
    { focus: 'idea-details', q: 'What is the main idea?', options: ['Working dogs are trained to do important jobs.', 'Dogs like to play fetch.', 'Streets can be busy.'], hint: 'Read the first sentence.' },
    { focus: 'idea-details', q: 'What helps search dogs find lost people?', options: ['their strong noses', 'their long tails', 'their loud barks'], hint: 'Find the word "Search".' },
    { focus: 'idea-details', q: 'Which detail shows that training takes hard work?', options: ['Training a working dog can take up to two years.', 'Some dogs have jobs.', 'Guide dogs cross streets.'], hint: 'Read the second paragraph.' },
    { focus: 'cause-effect', q: 'Why do some people need guide dogs to cross streets?', options: ['They cannot see.', 'The streets are closed.', 'They are lost.'], hint: 'Read the second sentence.' },
  ]),

  // ---------- Grade 3: stories (character traits, cause and effect) ----------
  story('neighbor', ['g3'], 'Mrs. Patel’s Garden', '🍅', [
    'Every Saturday, Eli noticed that his neighbor, Mrs. Patel, struggled to carry her heavy watering can. One morning, he knocked on her door and offered to help.',
    'All summer, Eli watered her tomatoes and pulled weeds without being asked. In August, Mrs. Patel handed him a basket of tomatoes and a thank-you card.',
  ], [
    { focus: 'character-traits', q: 'Which word best describes Eli?', options: ['helpful', 'selfish', 'silly'], hint: 'What did Eli do for Mrs. Patel?' },
    { focus: 'character-traits', q: 'Which detail shows that Eli is helpful?', options: ['He watered her tomatoes and pulled weeds without being asked.', 'He noticed his neighbor.', 'He got a basket of tomatoes.'], hint: 'What did Eli do all summer?' },
    { focus: 'cause-effect', q: 'Why did Mrs. Patel give Eli a basket of tomatoes?', options: ['He helped in her garden all summer.', 'He paid her for them.', 'He asked her for a snack.'], hint: 'What came with the tomatoes?' },
  ]),
  story('funrun', ['g3'], 'The Fun Run', '🏃', [
    'During the school fun run, Priya was in the lead when the girl behind her tripped and scraped her knee.',
    'Priya stopped, helped her up, and walked her to the nurse’s tent. Priya didn’t win the race, but her whole class cheered when she crossed the finish line.',
  ], [
    { focus: 'character-traits', q: 'Which word best describes Priya?', options: ['caring', 'bossy', 'careless'], hint: 'What did Priya do when the girl fell?' },
    { focus: 'character-traits', q: 'Which detail shows that helping mattered more to Priya than winning?', options: ['She stopped to help the girl who fell.', 'She was in the lead.', 'She crossed the finish line.'], hint: 'What did Priya give up?' },
    { focus: 'cause-effect', q: 'Why didn’t Priya win the race?', options: ['She stopped to help the girl who tripped.', 'She tripped and fell.', 'She started late.'], hint: 'Who tripped?' },
    { focus: 'cause-effect', q: 'Why did the class cheer for Priya?', options: ['She was kind to the girl who fell.', 'She won first place.', 'She ran the fastest lap.'], hint: 'Did Priya win?' },
  ]),
  story('piano', ['g3'], 'Practice Makes Progress', '🎹', [
    'Jun wanted to play a song on the piano for his grandmother’s birthday, but the song was hard. Every day after school, he practiced the tricky part ten times, even when his friends asked him to play outside.',
    'At the party, Jun played the whole song without a mistake, and his grandmother wiped away a happy tear.',
  ], [
    { focus: 'character-traits', q: 'Which word best describes Jun?', options: ['hardworking', 'lazy', 'rude'], hint: 'How often did Jun practice?' },
    { focus: 'character-traits', q: 'Which detail shows that Jun is hardworking?', options: ['He practiced the tricky part ten times every day.', 'He has a grandmother.', 'His friends played outside.'], hint: 'What did Jun do every day after school?' },
    { focus: 'cause-effect', q: 'Why could Jun play the song without a mistake?', options: ['He practiced every day.', 'The song was easy.', 'His grandmother played it for him.'], hint: 'Remember: the song was hard.' },
  ]),
  story('cupcake', ['g3'], 'The Last Cupcake', '🧁', [
    'There was one cupcake left on the counter for after dinner. Zane ate it while no one was looking.',
    'When his little sister cried about the missing cupcake, Zane felt a knot in his stomach. He told the truth and gave his sister his own dessert the next night.',
  ], [
    { focus: 'character-traits', q: 'How does Zane feel when his sister cries?', options: ['guilty', 'proud', 'bored'], hint: 'What does a "knot in his stomach" tell you?' },
    { focus: 'character-traits', q: 'Which word describes Zane at the end?', options: ['honest', 'greedy', 'sneaky'], hint: 'What did Zane tell his sister?' },
    { focus: 'cause-effect', q: 'Why did Zane feel a knot in his stomach?', options: ['He ate the cupcake, and his sister was sad.', 'He ate too fast.', 'He was scared of the dark.'], hint: 'What made his sister cry?' },
  ]),
  story('spellingbee', ['g3'], 'The Spelling Bee', '🎤', [
    'Lena’s hands shook as she walked to the microphone at the spelling bee. She was nervous about speaking in front of the whole school.',
    'She took a deep breath, found her mom’s smile in the crowd, and spelled “necessary” correctly.',
  ], [
    { focus: 'character-traits', q: 'How does Lena feel at the start?', options: ['nervous', 'angry', 'sleepy'], hint: 'Why were her hands shaking?' },
    { focus: 'character-traits', q: 'Which word best describes Lena when she steps up to spell?', options: ['brave', 'lazy', 'mean'], hint: 'She was nervous, but what did she do?' },
  ]),
  // ---------- Grades 4 and 5 (src/english/data/reading45.ts) ----------
  ...READINGS_45,
];
