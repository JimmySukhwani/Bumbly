// Stories and articles, all written for Bumbly. In each question the first choice is right.
// A choice is text, or [emoji, words] for a picture (Pre-K).

import type { GradeId } from '../../curriculum';
import type { Passage } from '../types';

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
  ]),
  story('trucks', ['k'], 'Trucks', '🚚', ['Trucks are big. Some trucks carry food to stores. Fire trucks help put out fires. Dump trucks carry dirt and rocks.'], [
    { focus: 'main-topic', q: 'What is this mostly about?', options: ['trucks', 'fires', 'stores'], hint: 'Which word is in every sentence?' },
  ]),
  story('penguins', ['k'], 'Penguins', '🐧', ['Penguins are birds, but they cannot fly. They swim in cold water. Penguins slide on their bellies on the ice.'], [
    { focus: 'main-topic', q: 'What is this mostly about?', options: ['penguins', 'ice', 'water'], hint: 'Look at the title.' },
  ]),
  story('seeds', ['k'], 'Seeds', '🌱', ['A seed is very small. Put it in dirt and give it water. The sun helps it grow. Soon it becomes a plant!'], [
    { focus: 'main-topic', q: 'What is this mostly about?', options: ['how a seed grows', 'the sun', 'dirt'], hint: 'What happens to the seed?' },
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
];
