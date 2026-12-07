// Grade 4–5 grammar banks (Georgia ELA language standards).
// Every item is written fresh for Bumbly. The FIRST option is the right one.

import type { BankItem } from './bank45';

const FITS = 'Which word fits?';
const PUNCT = 'Which sentence is punctuated correctly?';
const COMMA = 'Where does the comma go?';
const PHRASE = 'Which words are the prepositional phrase?';
const SAME = 'Which sentence keeps the same tense?';
const KEEP = 'Which verb keeps the tense the same?';
const SENSE = 'Which word makes the sentence make sense?';

export const GRAMMAR_BANKS: Record<string, BankItem[]> = {
  // ───────────── Grade 4 ─────────────

  /** Grade 4 commonly confused words. */
  confused: [
    { sentence: 'The puppy wagged ___ tail.', q: FITS, options: ['its', 'it’s', 'it is'], hint: 'Say “it is” in the blank. If that sounds wrong, you need the word that shows owning, with no apostrophe.' },
    { sentence: '___ going to love this book!', q: FITS, options: ['You’re', 'Your', 'Yours'], hint: 'Try “you are” in the blank. Does it make sense?' },
    { sentence: 'Maya is taller ___ her brother.', q: FITS, options: ['than', 'then', 'that'], hint: 'One word compares two things; the other tells about time, like “next.”' },
    { sentence: 'The kids left ___ boots by the door.', q: FITS, options: ['their', 'there', 'they’re'], hint: 'Which spelling shows that something belongs to them?' },
    { sentence: 'This soup is ___ hot to eat.', q: FITS, options: ['too', 'to', 'two'], hint: 'Which spelling means “very” or “more than enough”?' },
    { sentence: 'Everyone ___ Leo went on the field trip.', q: FITS, options: ['except', 'accept', 'expect'], hint: 'One word means “to take or agree to”; the other means “leaving out.”' },
    { sentence: 'The loud music did not ___ my sleep.', q: FITS, options: ['affect', 'effect', 'effort'], hint: 'Usually the action word (verb) starts with a, and the result (noun) starts with e.' },
    { sentence: 'My shoelace came ___, so I tied it again.', q: FITS, options: ['loose', 'lose', 'lost'], hint: 'One word means “not tight”; the other means “to misplace.”' },
    { sentence: 'We checked the ___ before our hike.', q: FITS, options: ['weather', 'whether', 'feather'], hint: 'Are you talking about rain and sun, or about a choice between two things?' },
    { sentence: 'For ___, we had apple pie.', q: FITS, options: ['dessert', 'desert', 'deserts'], hint: 'The sweet treat has two s’s, like “strawberry shortcake.”' },
    { sentence: 'Please be ___ in the library.', q: FITS, options: ['quiet', 'quite', 'quit'], hint: 'One word means “making little noise”; the other means “very” or “completely.”' },
    { sentence: '___ backpack is this?', q: FITS, options: ['Whose', 'Who’s', 'Who is'], hint: 'Try “who is” in the blank. If it sounds wrong, use the word that asks about owning.' },
  ],

  /** Grade 4 relative pronouns and relative adverbs. */
  'relative-pronouns': [
    { sentence: 'The girl ___ won the race is my cousin.', q: FITS, options: ['who', 'which', 'whose'], hint: 'This word stands for a person, and that person does the action.' },
    { sentence: 'The boy ___ dog barks all night lives next door.', q: FITS, options: ['whose', 'who', 'which'], hint: 'The dog belongs to the boy. Which word shows owning?' },
    { sentence: 'This is the park ___ we had our picnic.', q: FITS, options: ['where', 'when', 'why', 'who'], hint: 'The blank tells about a place.' },
    { sentence: 'Saturday is the day ___ we clean our rooms.', q: FITS, options: ['when', 'where', 'who'], hint: 'The blank tells about a time.' },
    { sentence: 'Do you know the reason ___ the bus is late?', q: FITS, options: ['why', 'where', 'who'], hint: 'Look at the word just before the blank: “reason.”' },
    { sentence: 'My lunchbox, ___ is bright green, has a broken latch.', q: FITS, options: ['which', 'who', 'whose'], hint: 'After a comma, pick the word used for a thing, not a person.' },
    { sentence: 'The coach, ___ we all like, gave us a high five.', q: FITS, options: ['whom', 'which', 'whose'], hint: 'The coach gets the action here. Test it: “we all like him.”' },
    { sentence: 'To ___ should I give this note?', q: FITS, options: ['whom', 'who', 'which'], hint: 'After a word like “to” or “for,” use the object form for a person.' },
    { sentence: 'The cookies ___ Grandma baked are gone.', q: FITS, options: ['that', 'who', 'whose'], hint: 'Pick the word used for things, with no commas around the clause.' },
    { sentence: 'I met a woman ___ grows giant pumpkins.', q: FITS, options: ['who', 'which', 'where'], hint: 'The blank stands for a person.' },
    { sentence: 'The author ___ book we read visited our school.', q: FITS, options: ['whose', 'who', 'which'], hint: 'The book belongs to the author. Which word shows owning?' },
    { sentence: 'Ms. Lane, ___ teaches art, loves bright colors.', q: FITS, options: ['who', 'which', 'whose'], hint: 'After a comma, pick the word used for a person.' },
  ],

  /** Grade 4 progressive verb tenses. */
  progressive: [
    { sentence: 'Right now, Mia ___ her bike.', q: FITS, options: ['is riding', 'was riding', 'will be riding', 'rides'], hint: '“Right now” means the action is going on at this moment.' },
    { sentence: 'At 3:00 yesterday, we ___ soccer.', q: FITS, options: ['were playing', 'are playing', 'will be playing'], hint: 'Yesterday is in the past. Which helper verb is a past one?' },
    { sentence: 'Tomorrow at noon, Dad ___ the car.', q: FITS, options: ['will be washing', 'was washing', 'is washing'], hint: 'Tomorrow is in the future. Look for the helper that means later.' },
    { q: 'Which sentence uses the past progressive?', options: ['Ella was reading a book.', 'Ella is reading a book.', 'Ella will be reading a book.', 'Ella reads a book.'], hint: 'Past progressive uses was or were plus a verb ending in -ing.' },
    { q: 'Which sentence uses the future progressive?', options: ['The birds will be singing at dawn.', 'The birds were singing at dawn.', 'The birds are singing at dawn.'], hint: 'Future progressive uses will be plus a verb ending in -ing.' },
    { q: 'Which sentence uses the present progressive?', options: ['I am baking muffins.', 'I was baking muffins.', 'I will be baking muffins.', 'I baked muffins.'], hint: 'Present progressive uses am, is, or are plus a verb ending in -ing.' },
    { sentence: 'Look! The baby ___.', q: FITS, options: ['is laughing', 'was laughing', 'will be laughing'], hint: '“Look!” means it is happening right now.' },
    { sentence: 'When the phone rang, I ___ a bath.', q: FITS, options: ['was taking', 'am taking', 'will be taking'], hint: 'The phone rang in the past, so the bath was going on in the past too.' },
    { sentence: 'This time next week, we ___ at the beach.', q: FITS, options: ['will be relaxing', 'were relaxing', 'are relaxing'], hint: '“This time next week” is in the future.' },
    { sentence: 'The twins ___ in the pool right now.', q: FITS, options: ['are swimming', 'is swimming', 'were swimming'], hint: 'Twins means more than one, and “right now” means the present.' },
    { sentence: 'Last night, the owls ___ loudly.', q: FITS, options: ['were hooting', 'are hooting', 'will be hooting'], hint: '“Last night” is in the past, and owls means more than one.' },
    { sentence: 'While Mom cooked dinner, we ___ the table.', q: FITS, options: ['were setting', 'are setting', 'will be setting'], hint: '“Cooked” is a past-tense verb. Match its time.' },
  ],

  /** Grade 4 prepositional phrases. */
  prepositions: [
    { sentence: 'The cat slept under the warm blanket.', q: PHRASE, options: ['under the warm blanket', 'The cat slept', 'slept under', 'warm blanket'], hint: 'Find the word that shows where, then read on to the noun it points to.' },
    { sentence: 'We walked across the old bridge.', q: PHRASE, options: ['across the old bridge', 'We walked', 'walked across', 'old bridge'], hint: 'A prepositional phrase starts with a word like in or over and ends with a noun.' },
    { sentence: 'After school, Nora fed her fish.', q: PHRASE, options: ['After school', 'Nora fed', 'fed her fish', 'her fish'], hint: 'Look for a word that shows when, plus the noun that follows it.' },
    { sentence: 'The kite flew above the tall trees.', q: PHRASE, options: ['above the tall trees', 'The kite flew', 'flew above', 'tall trees'], hint: 'Find the word that shows where, then read on to the noun it points to.' },
    { sentence: 'A note was taped to the door.', q: PHRASE, options: ['to the door', 'A note was', 'was taped', 'A note'], hint: 'A prepositional phrase starts with a small linking word and ends with a noun.' },
    { sentence: 'The book on the top shelf is mine.', q: PHRASE, options: ['on the top shelf', 'The book', 'is mine', 'top shelf'], hint: 'Which words tell which book? Start with the word that shows where.' },
    { sentence: 'The dog ran around the yard twice.', q: PHRASE, options: ['around the yard', 'The dog ran', 'ran around', 'yard twice'], hint: 'Find the word that shows where, then read on to the noun it points to.' },
    { sentence: 'We ate popcorn ___ the movie.', q: 'Which preposition fits?', options: ['during', 'under', 'across'], hint: 'Which word shows when something happened?' },
    { sentence: 'The frog jumped ___ the pond with a splash.', q: 'Which preposition fits?', options: ['into', 'during', 'since'], hint: 'Which word shows moving from outside to inside?' },
    { sentence: 'Please wait ___ the front door.', q: 'Which preposition fits?', options: ['by', 'during', 'until'], hint: 'Which word tells where to wait?' },
    { sentence: 'Sam hid the gift ___ his bed.', q: 'Which preposition fits?', options: ['under', 'during', 'until'], hint: 'Which word tells where the gift is?' },
    { sentence: 'We have lived here ___ 2020.', q: 'Which preposition fits?', options: ['since', 'during', 'across'], hint: 'Which word tells the time something started?' },
  ],

  /** Grade 4 comparative and superlative adjectives and adverbs. */
  comparatives: [
    { sentence: 'This test was ___ than the last one.', q: FITS, options: ['easier', 'easiest', 'more easy'], hint: 'Comparing two things? Use -er. For three or more, use -est.' },
    { sentence: 'Ava is the ___ runner on the team.', q: FITS, options: ['fastest', 'faster', 'most fast'], hint: 'She is compared with the whole team, so use the -est form.' },
    { sentence: 'My cold is ___ today than yesterday.', q: FITS, options: ['worse', 'worst', 'badder'], hint: 'Bad does not take -er or -est. Two days are compared, so pick the middle form.' },
    { sentence: 'That was the ___ pizza I have ever eaten!', q: FITS, options: ['best', 'better', 'goodest'], hint: 'Good is irregular. “Ever eaten” compares it with all the others.' },
    { sentence: 'Your drawing is ___ than mine.', q: FITS, options: ['better', 'best', 'gooder'], hint: 'Good is irregular. Comparing two things uses the middle form.' },
    { sentence: 'This puzzle is the ___ one in the box.', q: FITS, options: ['most difficult', 'difficultest', 'more difficult'], hint: 'Long words use more or most instead of -er or -est. How many puzzles are compared?' },
    { sentence: 'The turtle moved ___ than the rabbit.', q: FITS, options: ['more slowly', 'most slowly', 'slowlier'], hint: 'Adverbs that end in -ly use more for two things and most for three or more.' },
    { sentence: 'Of all the kids, Jada sang the ___.', q: FITS, options: ['most loudly', 'more loudly', 'loudliest'], hint: '“Of all” means more than two are being compared.' },
    { sentence: 'Today is ___ than yesterday.', q: FITS, options: ['colder', 'coldest', 'more colder'], hint: 'Two days are compared. Never use more together with -er.' },
    { sentence: 'This is the ___ day of the whole year!', q: FITS, options: ['worst', 'worse', 'baddest'], hint: 'Bad is irregular. “The whole year” means many days are compared.' },
    { sentence: 'Which of the two kittens is ___?', q: FITS, options: ['smaller', 'smallest', 'more small'], hint: '“Of the two” means only two things are compared.' },
    { sentence: 'Mount Everest is the ___ mountain on Earth.', q: FITS, options: ['highest', 'higher', 'most high'], hint: 'One mountain is compared with every other one, so use the -est form.' },
  ],

  /** Grade 4 quotation marks and commas in dialogue. */
  dialogue: [
    { q: PUNCT, options: ['“Let’s go to the park,” said Mia.', '“Let’s go to the park” said Mia.', '“Let’s go to the park.” said Mia.', '“Let’s go to the park”, said Mia.'], hint: 'When the speaker comes after the quote, put a comma inside the closing quotation mark.' },
    { q: PUNCT, options: ['Dad said, “Dinner is ready.”', 'Dad said “Dinner is ready.”', 'Dad said, “Dinner is ready”.', 'Dad said, Dinner is ready.'], hint: 'Put a comma after the speaker tag, and keep the end mark inside the quotation marks.' },
    { q: PUNCT, options: ['“Can I help?” asked Leo.', '“Can I help?,” asked Leo.', '“Can I help,” asked Leo.', '“Can I help”? asked Leo.'], hint: 'A question mark can take the place of the comma. Keep it inside the quotation marks.' },
    { q: PUNCT, options: ['“Watch out!” yelled Ava.', '“Watch out!,” yelled Ava.', '“Watch out” yelled Ava.', '“Watch out”! yelled Ava.'], hint: 'An exclamation point can take the place of the comma. Keep it inside the quotation marks.' },
    { q: PUNCT, options: ['Grandma asked, “Who wants pie?”', 'Grandma asked, “Who wants pie”?', 'Grandma asked “Who wants pie?”', 'Grandma asked, Who wants pie?'], hint: 'Put a comma before the quote, and keep the question mark inside the quotation marks.' },
    { q: PUNCT, options: ['“I think,” said Sam, “that it will rain.”', '“I think” said Sam, “that it will rain.”', '“I think,” said Sam. “that it will rain.”', '“I think,” said Sam “that it will rain.”'], hint: 'When one quote is split, put commas on both sides of the speaker tag.' },
    { q: PUNCT, options: ['“My dog loves to swim,” Nora told us.', '“My dog loves to swim.” Nora told us.', '“My dog loves to swim” Nora told us.', '“My dog loves to swim”, Nora told us.'], hint: 'End the spoken part with a comma inside the quotation marks, then tell who spoke.' },
    { q: PUNCT, options: ['Ms. Lee said, “Open your books.”', 'Ms. Lee said “Open your books.”', 'Ms. Lee said, “Open your books”.', 'Ms. Lee said, “Open your books.'], hint: 'Use a comma after the speaker tag, and close the quotation marks after the period.' },
    { q: PUNCT, options: ['“Where is my hat?” wondered Ben.', '“Where is my hat.” wondered Ben.', '“Where is my hat”? wondered Ben.', '“Where is my hat?”, wondered Ben.'], hint: 'A question keeps its question mark inside the quotation marks, with no extra comma.' },
    { q: PUNCT, options: ['Jada whispered, “The baby is asleep.”', 'Jada whispered “The baby is asleep.”', 'Jada whispered, “The baby is asleep”.', 'Jada whispered, “The baby is asleep.'], hint: 'Comma after the speaker tag, end mark inside, and always close the quotation marks.' },
    { q: PUNCT, options: ['“Hurry up,” said Mom. “The bus is here.”', '“Hurry up,” said Mom, “The bus is here.”', '“Hurry up” said Mom. “The bus is here.”', '“Hurry up,” said Mom. “The bus is here”.'], hint: 'The second part is a new sentence, so put a period after the speaker tag.' },
    { q: PUNCT, options: ['“Yes,” said Lily, “you may borrow my pen.”', '“Yes” said Lily, “you may borrow my pen.”', '“Yes,” said Lily “you may borrow my pen.”', '“Yes,” said Lily, “you may borrow my pen”.'], hint: 'In a split quote, put a comma inside the first closing mark and another after the speaker tag.' },
  ],

  /** Grade 4 commas after introductory words, phrases, and clauses. */
  'intro-commas': [
    { sentence: 'After lunch we played tag.', q: COMMA, options: ['after “lunch”', 'after “After”', 'after “we”', 'after “played”'], hint: 'Find where the opening part ends and the main sentence begins.' },
    { q: PUNCT, options: ['Yes, I finished my chores.', 'Yes I, finished my chores.', 'Yes I finished, my chores.'], hint: 'A word like yes, no, or well at the start is followed by a comma.' },
    { q: PUNCT, options: ['When the bell rang, we lined up.', 'When the bell, rang we lined up.', 'When, the bell rang we lined up.', 'When the bell rang we, lined up.'], hint: 'Put the comma at the end of the opening part, right before the main idea.' },
    { sentence: 'Well I think it looks great.', q: COMMA, options: ['after “Well”', 'after “I”', 'after “think”', 'after “looks”'], hint: 'An opening word like oh or yes gets a comma right after it.' },
    { q: PUNCT, options: ['Before the game, Leo stretched his legs.', 'Before, the game Leo stretched his legs.', 'Before the game Leo, stretched his legs.', 'Before the game Leo stretched, his legs.'], hint: 'Put the comma where the opening phrase ends and the main sentence begins.' },
    { sentence: 'If it snows tomorrow we will build a fort.', q: COMMA, options: ['after “tomorrow”', 'after “snows”', 'after “we”', 'after “If”'], hint: 'Find the end of the opening part. The main sentence starts with who will do the action.' },
    { q: PUNCT, options: ['No, we can’t go swimming today.', 'No we, can’t go swimming today.', 'No we can’t, go swimming today.'], hint: 'A word like yes, no, or well at the start is followed by a comma.' },
    { q: PUNCT, options: ['Because it was raining, we played a board game.', 'Because, it was raining we played a board game.', 'Because it was, raining we played a board game.', 'Because it was raining we played, a board game.'], hint: 'Put the comma at the end of the opening part, right before the main idea.' },
    { sentence: 'Finally the puppy fell asleep.', q: COMMA, options: ['after “Finally”', 'after “the”', 'after “puppy”', 'after “fell”'], hint: 'An opening word that tells when gets a comma right after it.' },
    { q: PUNCT, options: ['In the morning, Mom made pancakes.', 'In, the morning Mom made pancakes.', 'In the morning Mom, made pancakes.', 'In the morning Mom made, pancakes.'], hint: 'Put the comma where the opening phrase ends and the main sentence begins.' },
    { sentence: 'Although she was tired Nora kept reading.', q: COMMA, options: ['after “tired”', 'after “Although”', 'after “she”', 'after “Nora”'], hint: 'Find the end of the opening part. The main sentence starts with who did the action.' },
    { q: PUNCT, options: ['Oh, I forgot my lunch!', 'Oh I, forgot my lunch!', 'Oh I forgot, my lunch!'], hint: 'An opening word like wow or well is followed by a comma.' },
  ],

  // ───────────── Grade 5 ─────────────

  /** Grade 5 perfect verb tenses. */
  'perfect-tense': [
    { sentence: 'By the time we arrived, the movie ___.', q: FITS, options: ['had started', 'has started', 'will have started'], hint: 'Two things happened in the past. The one that came first uses had.' },
    { sentence: 'So far, I ___ this book three times.', q: FITS, options: ['have read', 'had read', 'will have read'], hint: '“So far” means from the past up to now.' },
    { sentence: 'By next summer, Ava ___ to swim.', q: FITS, options: ['will have learned', 'has learned', 'had learned'], hint: '“By next summer” points to the future.' },
    { q: 'Which sentence uses the past perfect?', options: ['Mia had finished her lunch.', 'Mia has finished her lunch.', 'Mia will have finished her lunch.', 'Mia finished her lunch.'], hint: 'Past perfect uses had plus a past participle.' },
    { q: 'Which sentence uses the present perfect?', options: ['We have visited the zoo.', 'We had visited the zoo.', 'We will have visited the zoo.', 'We visited the zoo.'], hint: 'Present perfect uses has or have plus a past participle.' },
    { q: 'Which sentence uses the future perfect?', options: ['By noon, Leo will have cleaned his room.', 'By noon, Leo had cleaned his room.', 'By noon, Leo has cleaned his room.'], hint: 'Future perfect uses will have plus a past participle.' },
    { sentence: 'Lily ___ here since she was a baby, and she still loves it.', q: FITS, options: ['has lived', 'had lived', 'will have lived'], hint: 'She still lives here now. Which form connects the past to now?' },
    { sentence: 'Before the storm hit, we ___ the windows.', q: FITS, options: ['had closed', 'have closed', 'will have closed'], hint: 'Two past events: which helper shows the one that came first?' },
    { sentence: 'By this time tomorrow, the bakers ___ 200 cookies.', q: FITS, options: ['will have baked', 'had baked', 'have baked'], hint: '“This time tomorrow” is in the future.' },
    { sentence: 'The twins ___ their homework, so now they can play.', q: FITS, options: ['have finished', 'has finished', 'will have finished'], hint: 'Twins means more than one, and “now” means the present.' },
    { sentence: 'When Dad got home, the baby ___ asleep.', q: FITS, options: ['had fallen', 'has fallen', 'will have fallen'], hint: 'The baby fell asleep before Dad got home, and both are in the past.' },
    { sentence: 'Our team ___ every game this season so far!', q: FITS, options: ['has won', 'had won', 'will have won'], hint: 'The season is still going. Which form connects the past to now?' },
  ],

  /** Grade 5 correlative conjunctions. */
  correlative: [
    { sentence: '___ Leo nor Ava wanted to leave.', q: FITS, options: ['Neither', 'Either', 'Both'], hint: 'Look at the second word of the pair. Nor always teams up with one partner.' },
    { sentence: 'You can have ___ an apple or a pear.', q: FITS, options: ['either', 'neither', 'both'], hint: 'Look at the second word of the pair. Or teams up with its own partner.' },
    { sentence: '___ my mom and my dad came to the show.', q: FITS, options: ['Both', 'Either', 'Neither'], hint: 'And teams up with a word that means “the two of them.”' },
    { sentence: 'Mia is not only kind ___ funny.', q: FITS, options: ['but also', 'and also', 'or also'], hint: '“Not only” always teams up with the same partner words.' },
    { sentence: 'We will go ___ it rains or not.', q: FITS, options: ['whether', 'either', 'neither'], hint: 'Pick the word that sets up two possibilities and means “no matter if.”' },
    { sentence: 'The dog wanted ___ a bath nor a walk.', q: FITS, options: ['neither', 'either', 'both'], hint: 'Look for nor later in the sentence. Which word is its partner?' },
    { sentence: 'I will ___ call you or send a text.', q: FITS, options: ['either', 'neither', 'both'], hint: 'Look for or later in the sentence. Which word is its partner?' },
    { sentence: '___ cats and dogs can be great pets.', q: FITS, options: ['Both', 'Neither', 'Either'], hint: 'Look for and later in the sentence. Which word is its partner?' },
    { sentence: 'Sam ___ cleaned his room but also made his bed.', q: FITS, options: ['not only', 'both', 'either'], hint: 'Look for “but also” later in the sentence. Which words are its partner?' },
    { sentence: 'Ask ___ you can stay or must go home.', q: FITS, options: ['whether', 'neither', 'both'], hint: 'Pick the word that means “if” when there are two choices.' },
    { sentence: 'Neither the cookies ___ the cake was ready.', q: FITS, options: ['nor', 'or', 'and'], hint: 'The sentence starts with neither. Which word is its partner?' },
    { sentence: 'Either Grandpa ___ Aunt Rosa will pick us up.', q: FITS, options: ['or', 'nor', 'and'], hint: 'The sentence starts with either. Which partner goes with it?' },
  ],

  /** Grade 5 keeping verb tense consistent. */
  'tense-shift': [
    { q: SAME, options: ['Ben opened the box and found a puppy.', 'Ben opened the box and finds a puppy.', 'Ben opens the box and found a puppy.'], hint: 'Both verbs should tell about the same time.' },
    { sentence: 'Yesterday, Ava walked to the store and ___ some milk.', q: KEEP, options: ['bought', 'buys', 'will buy'], hint: 'Look at the first verb. Is it past, present, or future?' },
    { sentence: 'Every morning, I brush my teeth and ___ my face.', q: KEEP, options: ['wash', 'washed', 'will wash'], hint: 'The first verb tells about something that happens every day.' },
    { sentence: 'Tomorrow, we will pack a lunch and ___ to the lake.', q: KEEP, options: ['drive', 'drove', 'drives'], hint: 'The helper “will” works for both verbs in this sentence.' },
    { q: SAME, options: ['The dog barks and wags its tail.', 'The dog barked and wags its tail.', 'The dog barks and wagged its tail.'], hint: 'Both verbs should tell about the same time.' },
    { sentence: 'Last night, the wind howled, and the rain ___ hard.', q: KEEP, options: ['fell', 'falls', 'will fall'], hint: 'Look at “howled.” Is it past, present, or future?' },
    { sentence: 'Mia reads a chapter, and then she ___ to bed.', q: KEEP, options: ['goes', 'went', 'gone'], hint: 'Look at “reads.” Is it past, present, or future?' },
    { q: SAME, options: ['We swam in the lake and ate sandwiches.', 'We swim in the lake and ate sandwiches.', 'We swam in the lake and eat sandwiches.'], hint: 'Check each verb. Do they all tell about the same time?' },
    { q: SAME, options: ['Next week, Leo will visit his aunt and will help in her garden.', 'Next week, Leo will visit his aunt and helped in her garden.', 'Next week, Leo visited his aunt and will help in her garden.'], hint: '“Next week” is in the future. Check that every verb agrees.' },
    { sentence: 'The baby laughed when the puppy ___ her nose.', q: KEEP, options: ['licked', 'licks', 'will lick'], hint: 'Look at “laughed.” Is it past, present, or future?' },
    { sentence: 'On Saturdays, Grandpa makes pancakes and ___ the table.', q: KEEP, options: ['clears', 'cleared', 'will clear'], hint: 'Look at “makes.” Is it past, present, or future?' },
    { q: SAME, options: ['When the bell rang, the students ran outside.', 'When the bell rings, the students ran outside.', 'When the bell rang, the students run outside.'], hint: 'Check each verb. Do they all tell about the same time?' },
  ],

  /** Grade 5 indefinite pronouns and matching verbs. */
  'indefinite-pronouns': [
    { sentence: 'Everyone ___ ready for the trip.', q: FITS, options: ['is', 'are', 'were'], hint: 'Words ending in -one or -body take the verb for one person.' },
    { sentence: 'Several of the kids ___ new backpacks.', q: FITS, options: ['have', 'has', 'having'], hint: '“Several” always means more than one.' },
    { sentence: 'Nobody ___ the answer yet.', q: FITS, options: ['knows', 'know', 'knowing'], hint: 'Words ending in -one or -body take the verb for one person.' },
    { sentence: 'Both of my sisters ___ soccer.', q: FITS, options: ['play', 'plays', 'playing'], hint: '“Both” means two, so use the verb for more than one.' },
    { sentence: 'Each of the puppies ___ a red collar.', q: FITS, options: ['has', 'have', 'having'], hint: '“Each” points to one at a time, even with “of the puppies” after it.' },
    { sentence: 'Many of the cookies ___ chocolate chips.', q: FITS, options: ['have', 'has', 'having'], hint: '“Many” always means more than one.' },
    { sentence: 'Someone ___ knocking at the door.', q: FITS, options: ['is', 'are', 'were'], hint: 'Words ending in -one or -body take the verb for one person.' },
    { sentence: 'Few of the students ___ late today.', q: FITS, options: ['were', 'was', 'is'], hint: '“Few” means a small number, but still more than one.' },
    { sentence: 'All of the pencils ___ sharp.', q: FITS, options: ['are', 'is', 'was'], hint: 'With “all,” look at the noun after “of.” Is it one thing or many?' },
    { sentence: '___ in my class likes pizza.', q: FITS, options: ['Everybody', 'Several', 'Both'], hint: '“Likes” is a verb for one. Which word goes with it?' },
    { sentence: '___ of the twins wants the top bunk.', q: FITS, options: ['Each', 'Both', 'Many'], hint: '“Wants” is a verb for one. Which word means one at a time?' },
    { sentence: 'Does ___ have a spare pencil?', q: FITS, options: ['anyone', 'several', 'both'], hint: '“Does” goes with a word for one person.' },
  ],

  /** Grade 5 subordinating conjunctions. */
  subordinating: [
    { sentence: '___ it was sunny, Leo took an umbrella.', q: SENSE, options: ['Although', 'Because', 'Since'], hint: 'An umbrella on a sunny day is a surprise. Pick the word that shows a contrast.' },
    { sentence: 'We stayed home ___ the roads were icy.', q: SENSE, options: ['because', 'although', 'unless'], hint: 'The second part gives a reason. Pick the word that shows cause.' },
    { sentence: 'You can’t play outside ___ you finish your chores.', q: SENSE, options: ['until', 'although', 'because'], hint: 'Pick the word that means waiting up to the time something is done.' },
    { sentence: 'Turn off the lights ___ you leave the room.', q: SENSE, options: ['whenever', 'although', 'unless'], hint: 'Pick the word that means “every time.”' },
    { sentence: 'Mia hummed a song ___ she painted.', q: SENSE, options: ['while', 'unless', 'although'], hint: 'Both things happened at the same time. Pick the word that shows that.' },
    { sentence: 'We will have a picnic ___ it rains.', q: SENSE, options: ['unless', 'because', 'since'], hint: 'Rain would stop the picnic. Pick the word that means “except if.”' },
    { sentence: '___ you water the plant, it will grow.', q: SENSE, options: ['If', 'Although', 'Until'], hint: 'Pick the word that sets up a condition, something that has to happen first.' },
    { sentence: 'Brush your teeth ___ you go to bed.', q: SENSE, options: ['before', 'although', 'unless'], hint: 'Which word shows what comes first in time?' },
    { sentence: 'Ava has loved horses ___ she was four.', q: SENSE, options: ['since', 'unless', 'while'], hint: 'Pick the word that tells when something started and has kept going.' },
    { sentence: '___ the movie ended, we walked home.', q: SENSE, options: ['After', 'Unless', 'Although'], hint: 'One thing happened, and then the next. Pick the word that shows that order.' },
    { sentence: 'The grass is wet ___ it rained last night.', q: SENSE, options: ['because', 'although', 'unless'], hint: 'The second part tells why the grass is wet. Pick the word that shows cause.' },
    { sentence: '___ Sam was the tallest, he reached the top shelf.', q: SENSE, options: ['Since', 'Unless', 'Although'], hint: 'The first part gives a reason. Pick a word that can mean “because.”' },
  ],
};
