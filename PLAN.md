# Bumbly: Plan (v2 draft for review)

A web app for practicing **Math and English** at home, from Pre-K through 3rd grade.
It works on a computer, a phone and an iPad.
v1 follows the curriculum of **Johns Creek Elementary (Forsyth County Schools, Georgia)**.
Other US states come later (section 12e).
**Sharing, hosting, sync, app stores and marketing: section 12 (approved 2026-12-07).**

Mockups: https://claude.ai/artifact/AK9HwBp9y7L7TgZKNqm6nU (two pages: Math and English)

---

## 1. What the curriculum is (what we're matching)

| | Standards (what kids must learn) | What Forsyth County teaches with (K–5) |
|---|---|---|
| Pre-K | Georgia Early Learning and Development Standards (GELDS) | Georgia Pre-K |
| Math, K–3 | Georgia's K-12 Mathematics Standards (in classrooms since 2023-24) | Eureka Math² (Great Minds); Beast Academy for advanced math, grades 3–5 |
| ELA, K–3 | Georgia's K-12 ELA Standards (fully in place since 2025-26). Four parts: Foundations, Language, Texts, Practices | Heggerty (sounds in words), UFLI Foundations (phonics), Benchmark Reader's Workshop and Writer's Workshop, i-Ready |

The app uses Georgia's own words in hints. For example: "make a ten" and "break apart a ten", not "carry" and "borrow".
All questions, stories and pictures are written fresh for the app. Nothing is copied from Eureka, UFLI, Heggerty or Benchmark.

---

## 2. App structure

1. Pick a **kid**. Each child has a profile with her grade and saved settings.
2. Pick a **subject**: Math or English.
3. Pick the settings for that subject (sections 3 and 4).
4. Pick **how many questions**: 10, 20, 30 or 40.
5. Then **Practice on screen** or **Make worksheet (PDF)**.

Shared across both subjects:
- "Read to me" on every question, so pre-readers can play alone.
- Stars, a progress bar, and "Practice the ones I missed" at the end.
- Worksheets with Name / Date / Score and an answer key on page 2.
- A **Scratch pad** for working things out (section 2a).

### 2a. Scratch pad

A place to scribble while solving, with a finger, an Apple Pencil, a stylus or a mouse.

| Device | Where it goes |
|---|---|
| iPad, touch-screen laptop, computer | Next to the question, always open |
| iPhone | A "Scratch" button opens it as a sheet from the bottom |

- **Two modes:** "Blank paper" (an empty area) and "Draw on the question" (a see-through layer over the problem, so a child can write the made ten above a column, like on paper).
- **Tools:** pen, eraser, undo, clear. Three colors at most.
- It clears on the next question. It is not graded or saved. Answers are still entered with the number pad or answer buttons; handwriting is never read.
- **Apple Pencil:** while a pen is drawing, finger and palm touches on the pad are ignored, so a resting hand leaves no marks. Pressure makes the line a little thicker.
- Printed worksheets already leave blank space for working.

---

## 3. Math

### 3a. Addition and subtraction (v1)

| Level | Numbers | Georgia grade | Fluency target |
|---|---|---|---|
| Starter | 1-digit, within 5 | Pre-K to K | Pre-K; K fluency target |
| Easy | 1-digit, within 10 or 20 | Pre-K to 1st | K: within 5. 1st: within 10 |
| Medium | 2-digit, within 100 | 1st to 2nd | 2nd: within 20 and within 100 |
| Hard | 3-digit, within 1,000 | 2nd to 3rd | 3rd: within 1,000 |
| Impossible | 4-digit, to 10,000 | 3rd | This is real 3rd-grade work in Georgia |

- **Make or break a ten** (carrying or borrowing): Off / On / Mixed.
- **Strategies:** Ten frames, Number bonds, Number line, Number blocks, Stacking, Word problems, Tape diagram, Mix.
  - **Tape diagram** (✅ done 2026-12-06, grades 1–5, from Easy): the Eureka Math² bar model. Adding shows two parts and a "?" whole; taking away shows the whole and one part, with a "?" part. On screen and on the worksheet.
  - **Pick one or more** (✅ done): tap several strategies (for example Number bonds + Stacking + Word problems) and the questions are shared evenly among them, on screen and on the worksheet. "Mixed (all)" uses every strategy that fits the level. Strategies that do not fit a new level are dropped.
  - Ten frames and number bonds are added because Georgia K–1 teaches "making 10".
  - Georgia does not require the standard column method (Stacking) in K–3. The app keeps it, as one strategy among several.

### 3b. More math, by grade (Phase 8)

Checked 2026-12-04 against Georgia's K-12 Mathematics Standards (K–3) and GELDS (Pre-K; only the topic headings could be read, not the 4-year-old details). Today Bumbly has only add and subtract; everything else here is new.

| Topic | Pre-K (GELDS) | K | 1st | 2nd | 3rd |
|---|---|---|---|---|---|
| Counting & numbers | Count, how many | To 100; numbers 0–20; teen numbers as 10 and some more (K.NR) | To 120; tens and ones (1.NR.1) | Place value to 1,000; skip count by 5, 10, 25, 100 (2.NR.1) | To 10,000; round to 10 and 100 (3.NR.1) |
| Compare | More / fewer | Groups up to 10 (K.NR.4.2) | < = > to 100 (1.NR.1.3) | < = > to 1,000 (2.NR.1.3) | To 10,000 |
| Time | Words: before, after, morning, night | Event words (K.PAR.6.2) | Hour and half hour (1.MDR.6.2) | Nearest 5 minutes; elapsed to the half hour (2.MDR.6.1) | Nearest minute; elapsed time (3.MDR.5.2–5.3) |
| Money | – | Penny, nickel, dime (K.NR.1.4) | + Quarter; compare coins (1.MDR.6.3) | Coins under $1; $ and ¢; bills (2.MDR.6.2) | – |
| Fractions | – | – | Halves and fourths of circles and rectangles (1.GSR.4.3) | Halves, thirds, fourths of shapes (2.GSR.7.3) | Fractions with 2, 3, 4, 6, 8; number line; compare; equivalent (3.NR.4) |
| Multiply & divide | – | – | – | Odd and even; arrays up to 5×5 (2.NR.3) | Facts within 100; properties; word problems (3.PAR.3) |
| Measurement | Longer, taller, heavier | Compare length, height, weight (K.MDR.7.1) | Measure with non-standard units (1.MDR.6.1) | Inches, feet, yards; how much longer (2.MDR.5) | Rulers to ½ and ¼ inch; liquid volume and mass (3.MDR.5.4–5.5) |
| Graphs & data | Sort and group | Sort up to 10; count each group (K.MDR.7.2–7.3) | Picture graphs (1.MDR.6.4) | Picture and bar graphs (2.MDR.5.4) | Scaled graphs (3.MDR.5.1) |
| Shapes | Shapes; positions (above, next to) | 2-D and 3-D; positions; put shapes together (K.GSR.8) | Build new shapes (1.GSR.4) | Sort shapes; symmetry (2.GSR.7) | Right angles; quadrilaterals; **area and perimeter** (3.GSR.6–8) |
| Patterns | Repeating | Repeating, up to 4 parts (K.PAR.6.1) | Growing and shrinking (1.PAR.3) | Number patterns from adding (2.PAR.4) | Multiplication patterns (3.PAR.3.1) |

### 3c. Settings fit the grade (before Phase 8)

Only choices that fit the kid's grade are shown; the rest are hidden, not greyed out. Applies to every grade.

- **Math, Pre-K:** Starter (numbers to 5) and Easy (numbers to 10) only; no "Make or break a ten"; strategies Ten frames and Blocks only.
- **Math, K:** Starter, Easy, Medium; no "Make or break a ten" (that starts in 1st grade, 1.NR.2); no Stacking.
- **Math, 1st:** Easy, Medium, Hard. **2nd and 3rd:** every level from Easy up.
- **Math, K–3:** levels and strategies far outside the grade are hidden (for example, no Impossible in K). The level a grade normally uses stays the default.
- **English:** skills not taught in a grade are hidden (Pre-K: no Phonics & spelling or Grammar; 1st and up: no Letters & sounds; 2nd and up: no Sound play).
- A saved setting that no longer fits (for example, a Pre-K kid saved on Hard) moves to the grade's default.
- About 1 hour.

### 3d. Eureka Math² alignment (grades 1–3, checked 2026-12-06)

Forsyth County teaches math with **Eureka Math²**. Bumbly follows Georgia's standards, which Eureka also has to cover, so the topics match grade for grade. Great Minds' "Georgia's K–12 Mathematics Standards Correlation to Eureka Math² (2027)" guides for grades 1–3 were compared with Bumbly, standard by standard. Gaps found and closed (Part 0 of the grade 4–5 plan):

| Gap | Grade | Now in Bumbly |
|---|---|---|
| Only "a + b = ?"; never the missing part or start | 1–3 | **Number sentences**: Find the missing number (8 + ? = 13, ? − 4 = 9, ? + 100 = 523); a letter for the unknown in grade 3 (345 + n = 812, 24 ÷ n = 6) |
| True or false, the meaning of = | 1–3 | True or false? (7 + 2 = 10 − 1; 3 × 4 = 6 + 6; (2 × 3) × 4 = 2 × (3 × 4)) |
| Three addends, related facts, fact families | 1, 3 | Add three numbers (make ten first); Related facts; Fact families |
| Break apart and distribute | 3 | 7 × 6 = 5 × 6 + 2 × 6 |
| Adding tens, up to four 2-digit numbers | 1–2 | Add and take away tens; Add up to four numbers |
| Story types: change, start, part unknown; compare (difference, bigger, smaller); two-step | 1–3 | **Story problems**, each with a tape diagram; two-step (grade 3 with all four operations) |
| Count across a hundred, order 3 numbers, unit form, word form | 2–3 | Count across a hundred; Order three numbers; Unit form; Standard, expanded, unit and word form |
| Centimeters and meters, feet and yards, lengths on a measuring tape | 2 | Centimeters, meters, feet and yards |
| Customary relative size | 3 | Cups, quarts, feet and pounds |
| Elapsed hours on a time line; start time unknown | 1, 3 | How many hours?; When did it start? |
| Tally charts; line plots with halves and quarters | 1, 3 | Tally charts; Line plots |
| Solid shapes, putting shapes together | 1 | Solid shapes; Put shapes together |
| Right angles and parallel sides; equal shares that look different | 2 | Right angles and parallel sides; Equal shares |
| Perpendicular, faces of solids, L-shape area, same perimeter with different area | 3 | Parallel, perpendicular and faces; Area of L shapes; Same perimeter, different area |
| Fractions of a group, wholes as fractions | 3 | Fractions of a group; Wholes as fractions |
| Fewest coins | 2 | Fewest coins |
| Repeating (core of 3) and shrinking patterns | 1 | Repeating patterns; Shrinking patterns |

- Counting back to 120 (1.NR.1.1) was already in "Count to 120" (40% of its questions count back).
- **Eureka's words in hints**, next to Georgia's: take from ten, make the next ten, compensation, compose and decompose a ten, Read–Draw–Write, tape diagram, break apart and distribute.
- Not added: timed fact sprints (2.NR.2.1 fluency) and a digital clock face. Bubble Pop and Bee Beats already practice quick facts.
- No Eureka lessons, problems or pictures were copied; every question and picture is made fresh.

---

## 4. English (ELA)

English settings: **Grade** (Pre-K, K, 1st, 2nd, 3rd), then **Skill**, then **Focus**.
Focus lists follow Georgia's standards for that grade. Skills that a grade doesn't cover are greyed out.

| Skill | Pre-K | K | 1st | 2nd | 3rd |
|---|---|---|---|---|---|
| Letters & sounds | Letter names, letter sounds | All letters, upper and lower; long and short vowels | – | – | – |
| Sound play (Heggerty style, all by listening) | Rhyme, clap syllables, first sound | Rhyme, syllables, blend and split 3 sounds, first/middle/last sound | Blend up to 5 sounds; add, take away, swap a sound | – (ends in 1st) | – |
| Phonics & spelling (UFLI style) | – | CVC words, short vowels | Blends, digraphs (sh, ch, th), silent e, vowel teams, two-syllable words | R-controlled vowels (ar, or, er, ir, ur), diphthongs, syllable types | Prefixes and suffixes, long words |
| Sight words | Own name, first words | K words | Grade 1 words | Grade 2 words | Tricky spellings |
| Reading | Listen and answer | Characters, setting, retell, main topic | Problem and solution, main topic and details | Main idea, sequence, text features | Main idea and details, character traits, cause and effect |
| Grammar | – | Capital letters, end marks . ! ? | Sentence types, plurals -s/-es, endings -ed/-ing | Adjectives and adverbs, commas in a list, compound sentences | there/their/they're, verb tense, complex sentences |
| Vocabulary | Sort into groups | Sort, words with two meanings | Synonyms and antonyms, shades of meaning | Prefixes and suffixes, context clues | Homophones, shades of meaning, context clues |

**English question types** (each in the mockups):
- **Picture choice by sound** (Pre-K/K): "Which one starts with /b/?" The app speaks it. No reading needed.
- **Build the word** (K–3): sound boxes and letter tiles, one box per sound (b + ir + d).
- **Read and answer** (K–3): a short story written for the app, then a multiple-choice question.
- **Pick the word** (1–3): fill the blank (their / there / they're), fix the capital letter or end mark.
- **Worksheets:** fill in the missing letters, circle the right spelling, read the story and answer.

Note: Georgia's ELA standards name no specific sight-word list. The app uses Fry or Dolch lists by grade until the school's list is known.

### 4a. Grades 4 and 5 (added 2026-12-06)

Checked against Georgia's K-12 ELA Standards for grades 4 and 5 (Common Planner copies). Every question and story is written fresh.

| Skill | 4th | 5th |
|---|---|---|
| Word study (Phonics & spelling) | Greek and Latin roots; prefixes and suffixes; long words (4.F.P.4, 4.L.V.2) | Greek and Latin roots; suffixes that change the part of speech; long words (5.F.P.4, 5.L.V.2) |
| Commonly confused words (instead of sight words) | their/there/they’re, its/it’s, then/than, affect/effect… | same |
| Reading (10 new passages a grade) | theme and message, summarize, point of view, text structure, infer from clues (4.T, 4.P.EICC.3) | theme, summarize, firsthand and secondhand accounts, infer from clues, quote the evidence (5.T, 5.P.EICC.3) |
| Grammar | who/whose/which/that, progressive verbs, prepositional phrases, comparing words, punctuating dialogue, commas after an opener (4.L.GC) | perfect tenses, either/or and neither/nor, keeping the same tense, everyone/someone/each, because/although/unless (5.L.GC) |
| Vocabulary | context clues, homographs, hyperbole and personification (4.L.V.3, 4.T.SS.2) | similes, metaphors and idioms, analogies, shades of meaning (5.L.V.3, 5.T.SS.2) |

Grammar, vocabulary and word study come from question banks (`src/english/data/upperGrammar.ts`, `upperWords.ts`, 12 questions per focus); reading from `src/english/data/reading45.ts`.

### 4b. Tracing (Pre-K and K, approved and ✅ built 2026-12-07)

The child traces letters, numbers and short words with a finger, an Apple Pencil or a mouse, following dotted guide lines.

| Where | Focus | What is traced |
|---|---|---|
| English → Letters & sounds | **Trace letters** | A–Z and a–z |
| English → Letters & sounds | **Trace words** | About 15 short words, each with a picture (cat 🐱, dog 🐶, sun ☀️, mom, dad, hat, pig, bed, bus, red, big, up, me…). If the profile has a real name, the child's name is one of them |
| Math → Counting | **Trace numbers** | 0 to 10 |

- **Pre-K and K only.** "How many questions" sets how many things are traced.
- **What the child sees:** a big letter in gray dots on writing lines. Stroke 1 has a green start dot with a "1" and an arrow showing the way. A finished stroke fills in with color, and the next start dot ("2") lights up.
- **How a trace is checked** (pure code in `src/trace/`, with tests): each stroke must start near its start dot, stay near the dotted line (wider margin in Pre-K than in K), cover most of it, and go the right way, in stroke order. A stroke that fails fades away and that stroke is tried again; finished strokes stay.
- **Help:** after 2 misses on one letter, a bee traces the next stroke slowly to show how. After 4 misses on the same stroke, the bee fills it in, so no child gets stuck.
- **On success:** the letter glows, the app says it ("B!", "cat"), a star, then the next one. The end screen and "Practice the ones I missed" work as in other sets (a miss is any failed stroke).
- **iPad:** once an Apple Pencil touches the screen, finger and palm touches are ignored (same as the scratch pad).
- **Worksheet:** "Make worksheet" prints each item on writing lines: one dark model, then dotted copies with start dots and arrows to trace. No answer key.
- **Stroke data:** written for Bumbly in a simple school print style (ball-and-stick), in `src/trace/glyphs.ts`. Not copied from any handwriting program.
- **Built:** `src/trace/` (strokes, checker, set and session, all with tests in `trace.test.ts`; screen, worksheet and the "Your set" example in `src/trace/ui/`). Checked in headless Edge: a Pre-K test kid traced a letter with a mouse, her name and a number with touch, got the bee after 2 misses, and printed a word sheet.

---

## 5. Worksheet and PDF export

- The browser's print window with "Save as PDF". It works on Windows, Mac, iPhone and iPad with nothing to install.
- Layouts are made for each question type. Stacking fits about 20 problems on a page. Pictures and stories fit fewer.
- An answer key on page 2 (can be turned off).
- A "New set" button makes fresh questions with the same settings.

---

## 6. Tech (recommended)

**Vite + React + TypeScript, set up as an installable web app (PWA), hosted free.** (Decided 2026-12-07: Cloudflare Pages instead of Netlify, section 12b.)

- No accounts in v1. Settings and scores are saved on each device. (Decided 2026-12-07: sync with a family code comes in Stage 3, section 12c.)
- Question generators are plain functions with unit tests.
- "Read to me" uses the browser's built-in speech. Letter sounds (/b/) use short recorded clips, because built-in speech says letter names, not sounds.
- Curriculum is stored as data files (`curriculum/georgia-forsyth/*.json`): grades → skills → focus lists → question generators. A new state or school becomes a new data folder, not new code.

---

## 7. Build phases

| Phase | What works at the end | Time (approx.) |
|---|---|---|
| 1. Setup + profiles + Math/English switch ✅ done | Pick a kid, subject and settings on any device | 1 session |
| 2. Math generator + tests ✅ done | All 4 levels, make or break a ten, no negatives, no repeats | 1 session |
| 3. Math strategies + Scratch pad ✅ done | Ten frames, number bonds, number line, blocks, stacking, word problems; scratch pad with pen and Apple Pencil | 2.5 sessions |
| 4. English: sound play + letters + phonics ✅ done | Pre-K to 1st grade practice, with read aloud and letter-sound clips | 2 sessions |
| 5. English: sight words, reading, grammar, vocabulary ✅ done | Every English focus, Pre-K to 3rd grade: stories and articles, grammar, vocabulary, sight words, 2nd–3rd phonics | 2 sessions |
| 5b. Parent progress page ✅ done | Progress button: streak, questions and minutes per week, questions per day, skills with "how it's going", missed most often, recent sets; each set is saved on the device (`bumbly:history:v1`) | 1 session |
| 5c. Feedback ✅ done | Feedback button: kids or a grown-up type or speak a note (I like it / Idea / Something's wrong / Other); one-tap faces at the end of every set (Loved it / OK / Too easy / Too hard); "Copy for review" makes a summary to paste into Claude; saved on the device (`bumbly:feedback:v1`) | 1 session |
| 6. Worksheets + PDF + answer keys ✅ done | "Make worksheet" prints any set, math or English, through the browser's print window (Save as PDF works too). Math: stacking, ten frames, number bonds, number line, blocks, word problems; English: circle-the-answer, write-the-word boxes, stories printed once with their questions, a "Grown-up reads" line for spoken questions. Answer key on its own page (can be turned off); "New set" makes fresh questions | 1 session |
| 6b. Settings fit the grade (section 3c) ✅ done | Each kid sees only the levels, strategies and skills for their grade (rules in math.json `fit`). New Starter level (within 5) for Pre-K and K. Pre-K math: Starter or Easy, ten frames or blocks, no make a ten | 1 hour |
| 8a. Math topics, batch 1: both kids now ✅ done | Time (clock), Money (coins), Counting and compare, Odd/even and skip counting, Place value. "What to practice" is now a topic picker listing only the kid's grade topics (section 3b); each topic has focus pills in class order. Each topic: practice screen (tap a choice or type a number, read aloud for Pre-K and K), worksheet with answer key, tests | 1 session |
| 8b. Math topics, batch 2 ✅ done | Shapes (flat, solid, sides, symmetry), fractions of shapes, measuring (compare, units, inch ruler), picture and bar graphs, patterns | 1 session |
| 8c. Math topics, batch 3: 3rd grade ✅ done | Multiply and divide (arrays, equal groups, facts), fractions on a number line, area and perimeter, rounding. 15 topics, 85 focus types in all; every question type is checked for variety and for the answer not always sitting in the same spot | 1 session |
| 9a. Games: Bubble Pop ✅ done | "Play Bubble Pop" on the Math set panel. Bubbles float up; pop the ones that fit the rule. 3 rounds of about a minute, rules by grade: Pre-K "Pop the number 4" and dot counting (within 5); K within 10 and make 5; 1st make 10, tens; 2nd even/odd, make 100, skip count, hundreds, equal 15; 3rd times facts, multiples, rounding. Pre-K bubbles are slower and bigger, and the voice reads every pop. No timer pressure, no losing; a wrong bubble wobbles away. Each game shows on the Progress page | 1 session |
| 9b. More games (ideas, not started) | Math: Sibling Race, Hive Builder (make 10/100). English: Rhyme Catch, Sound Hunt, Word Honeycomb, Story Steps. Pre-K and K: Feed the Bee (one-to-one counting), Shape Garden, Pattern Train, Peek-a-Bee (quick dots) | About 1 session each |
| 9c. Games: Bee Shop ✅ done | "Play a game" on the Math set panel now opens a game picker (Bubble Pop, Bee Shop, Clock Catch). Bug customers come to Bumbly's shop: 6 a game, no timer, no losing. Pre-K: "Can I have 3 apples, please?" Tap fruit into the basket (within 5), tap Done, and the voice counts it out loud; K: within 10, sometimes two kinds; 1st: pay up to 50¢ with dimes and pennies (and nickels), with a running total; 2nd: an exact price up to 99¢ with all four coins, sometimes a $1 bill (up to $2), total hidden until Pay ("You gave 40¢. It costs 35¢. Take some back!"); 3rd: pay up to $5 with bills and coins, or pick the change from 3 handfuls. Each game shows on the Progress page (one item per customer) | 1 session |
| 9d. Games: Clock Catch ✅ done | Cards fall slowly; catch the one that matches the target, which changes after each catch. 3 rounds of 5 catches (or about 75 seconds). Pre-K: morning or night pictures (at most 3 cards, slowest); K adds afternoon; the voice reads the target, names each catch and explains a wrong tap ("That's breakfast — that's in the morning."). 1st: a digital time, clock cards to the hour and half hour; 2nd: a clock to 5 minutes, digital cards with near misses (hands swapped, 5 or 10 minutes off) and one round of a.m./p.m.; 3rd: to the minute, and elapsed time ("School starts at 8:00. Catch the time 30 minutes later."). A wrong card wobbles away, no penalty | 1 session |
| 9e. Games: Letter Bubbles (English) ✅ done | "Play a game" now shows on the English set panel too. Bubble Pop with letters and words, same play. Pre-K: "Pop the letter B" (capitals), "Pop pictures that start with M" (pictures only); K: small letters with b/d/p look-alikes, first sounds, rhymes (pictures), Pre-K sight words; 1st: K sight words, rhymes, short vowels; 2nd: 1st-grade sight words, long and short vowels, plurals; 3rd: 2nd-grade sight words, prefixes and suffixes, plurals, long vowels. Words come from Bumbly's English word bank | Half a session |
| 9f. Games: Bee Beats (Math and English) ✅ done | A tap-the-tiles music game (the kids love this kind of game). Rows of honey tiles come down the lanes; one tile in each row is the next item in a sequence, and tapping it plays the next note of a public-domain nursery tune (Twinkle, Mary Had a Little Lamb, Row Your Boat, London Bridge, Old MacDonald, Ode to Joy, Hot Cross Buns), made by the app, no audio files. 3 songs a game, no game over. Pre-K and K: the row waits at the line and the right tile glows after 4 seconds; 1st and up: rows keep moving, a missed row is counted and the song goes on, a little faster with each streak. Math: Pre-K count to 10, dots to 5, count down from 5; K count to 20, by 10s, count on, count down from 10; 1st by 2s, 5s, 10s to 120, count on to 120; 2nd by 5s, 10s and 100s within 1000, even numbers; 3rd counts by 3s–9s (times tables). English: Pre-K the ABC song (A–M, N–Z, A–Z); K small-letter ABCs, spelling picture words and Pre-K sight words (letters shown faintly to copy); 1st spells K sight words and short vowel words, builds sentences; 2nd spells silent-e, vowel team and 1st-grade sight words, builds sentences; 3rd spells 2nd-grade sight words, words with prefixes and suffixes, and vowel teams | 1 session |
| 9g. Python path (a third subject) ✅ done | A **Python** tab next to Math and English, taught the way Duolingo teaches languages. A **map** of 36 lesson buttons in 9 coloured **levels**; each button opens when the one before is done, and each level ends with a 🏆 review. Levels: 1 Bee Moves (`bee.forward()`, `bee.left()`, `bee.right()` steer a bee to a flower on a 5×5 grid, with arrows so a Pre-K child can play by pictures), 2 Say hello (`print`, quotes), 3 Number magic (+ − ×, math vs. text), 4 Word play (join, repeat, `len`, `.upper()`), 5 Boxes (variables, `+=`), 6 Repeat (`for` loops, also moving the bee), 7 Yes or no (comparisons, `if`/`else`), 8 Lists, 9 My own commands (`def`, inputs, `return`). A lesson is a new-idea card with a ▶ Run button, then 8 quick exercises (a review: 10) made fresh each time: what does it print, which code works, put tiles in order, fill the gap, match pairs. No typing, everything read aloud (automatically for Pre-K and K). Check → a green "Great job!" or soft orange "Not quite" with the answer; missed exercises come back at the end (up to 3 tries). XP (10 a lesson, 20 a review, half for practicing again), a 🔥 daily streak, stars, and a Progress record per lesson. Code runs in a small Python written for Bumbly (`src/python/interp/`), no download; every right answer is worked out by running the code, and tests check every lesson over many seeds. Progress is kept per kid in `bumbly:python:v1` | 1 session |
| 9h. Games: Science Bubbles ✅ done | "Play a game" now shows on the Science set panel too. Bubble Pop with pictures and names ("🔑 metal key"), same play. The things come from the Science sorting bins, where each thing sits in one bin only, and wrong bubbles come from the other bins of the same set. Pre-K: living or not, sink or float, day or night, plant or animal; K: those plus what it's made of, hard or soft, fast or slow, how animals move; 1st: magnets, light, loud or soft; 2nd: solids, liquids and gases, bends or stiff, born alive or hatched; 3rd: gives off heat, plus review; 4th: transparent, translucent, opaque, producers and consumers, loud or soft; 5th: conductors and insulators, vertebrates, animal groups, physical or chemical change. Only names that fit in a bubble (18 letters or fewer) | Half a session |
| 9h. Spelling Bee path ✅ done | A **Spelling** tab: a map of 12 spelling-rule levels where each level moves from recognising words to spelling them from memory. About 420 words, the honeycomb of mastered words, bee ranks (Egg to Queen Bee), missed words coming back, a skip-ahead quiz on every level ahead, and an A–Z keyboard from level 5. Full plan in section 7a | 2 sessions |
| 10. Grades 4 and 5, part 0 (grades 1–3 gaps vs Eureka Math²) ✅ done | Number sentences and Story problems topics, and 20 more question types for grades 1–3; Eureka's words in hints. See section 3d | 2 sessions |
| 10A. Grades 4 and 5, part A: the grades themselves ✅ done | Grades 4 and 5 in every list and table. A new Add & subtract level **Super** (5–6 digits, to 1,000,000). Games: Bubble Pop factors, primes, rounding to 100 and decimals; Bee Shop with more change orders; Clock Catch elapsed time first; Bee Beats ×6–×12 (4th) and ×12, ×15, ×25 and 1,000s (5th). English uses the grade 3 lists (and grade 3 stories) until part C | 1 session |
| 10B. Grades 4 and 5, part B: math topics ✅ done | New topics: Factors & multiples, Decimals, Expressions & patterns (in-out tables, expressions with ( ), two patterns, coordinate grid), Angles (acute/right/obtuse, protractor, adding angles), Volume (unit cubes, l × w × h). Extended: place value to the hundred thousands with a place value chart, powers of 10, compare and round big numbers, multiply with the area model (4×1, 2×2, 3×2), divide with remainders and by 2-digit numbers, fractions (equivalent, compare, add and subtract like and unlike, mixed numbers, fraction × whole, fractions and division), metric and customary conversions, elapsed time, dot plots, lines and rays, classify shapes, area and perimeter. New pictures: place value chart, area model, protractor, coordinate grid, box of unit cubes | 2 sessions |
| 10C. Grades 4 and 5, part C: English ✅ done | Own grade 4 and 5 focus lists (section 4a): Greek and Latin roots, affixes, commonly confused words, 20 new reading passages (theme, summarize, point of view, text structure, inference; firsthand and secondhand accounts, quote the evidence), 11 grammar focuses, 6 vocabulary focuses; 264 fresh bank questions | 2 sessions |
| 10D. Grades 4 and 5, part D: Spelling 13–16 and Python 10–12 ✅ done | Spelling levels 13 -tion and -sion, 14 -le/-el/-al, 15 Greek and Latin roots, 16 y to i and f to ves (about 110 more words). Python levels 10 Keep going (while loops), 11 Talking text (f-strings), 12 Dictionaries; the Python runner learned f-strings and dictionaries. Homophones in context were left out of Spelling: the path shows no sentence, so they belong in English (Commonly confused words) | 1 session |
| 11A. Science, part 1: the subject, Pre-K to 2nd ✅ done | A **Science** tab (section 7b): topics and focuses by Georgia science standard, picture and word questions, sorting, true or false, labelled diagrams; practice, worksheets and Progress | 1 session |
| 11B. Science, part 2: 3rd to 5th ✅ done | The rest of section 7b, with water cycle, circuit, cell, food web and simple machine diagrams | 1 session |
| 13. Smart & Safe: AI and staying safe online (approved 2026-12-07) | A sixth tab (section 7d) with First steps and three courses: AI Smarts, Safe Online, Game Safe. Parts A and B ✅ built (the tab, First steps, all 12 AI Smarts levels); parts C to F to go. **Hidden for now** (2026-12-09) | 6 sessions |
| 7. Install on iPad + deploy (approved 2026-12-07, next to build) | A link to share, and Bumbly on the iPad home screen. Now Stage 1 of the sharing roadmap; the later stages (sync, other states, app stores) are in section 12 | About 1.5 sessions |

### 7a. Spelling Bee path ✅ built

Agreed with the parent on 2026-12-06. **Both parts are built** (the Spelling tab, levels 1–12).

**The idea:** a fourth tab, **Spelling Bee**, with a map like the Python path. Each level teaches one spelling rule. Inside every level the child moves from recognising words to spelling them from memory.

**The four steps inside every level:**

| Step | What the child does | Help given |
|---|---|---|
| 1. Meet the rule | A "New idea" card, such as magic e turning *cap* into *cape*, read aloud | Everything |
| 2. Spot it | Pick the right spelling (*rain / rane / rayn*), or sort words by pattern (*ai* or *ay*) | Choices shown |
| 3. Finish it | Fill the gap (*r _ _ n*), or fix a misspelled word | Most letters shown |
| 4. Spell it | Hear the word and build it from letter tiles; from level 5, on an A–Z keyboard with no hints | None |

Each level ends with a 🏆 **Spelling Bee round**: 10 spoken words, spelled with no help.

**Added 2026-12-06 (✅ done):**
- **Rule intro on every button.** A button with a new rule opens with its "New rule" cards. Every other button, the Bee round included, opens with one "Remember the rule" card (the level's rule in a sentence or two, with example words). A **Skip intro** button jumps straight to the questions.
- **Challenge words.** Each Spelling Bee round ends with 3 harder words that use the level's rule (6 per level, such as *cupcake* for magic e and *celebration* for -tion). Level 1's challenge is the last sound instead. A challenge is tried once, is never counted as a miss, and earns +5 XP if right.

**The levels:**

| Level | Rule | Example |
|---|---|---|
| 1 | First sounds | 🐱 starts with **c** |
| 2 | Short-vowel words | cat, sun, pig |
| 3 | sh, ch, th and blends | ship, frog |
| 4 | Double letters and ck | hill, duck |
| 5 | Magic e | cape, bike |
| 6 | Vowel teams | rain / play, boat / snow |
| 7 | Bossy r | car, bird, corn |
| 8 | oi / oy, ou / ow | coin, toy, cloud |
| 9 | Adding -s and -es | cats, boxes |
| 10 | Adding -ing and -ed | hopping, baking, cried |
| 11 | Prefixes and suffixes | unhappy, careful |
| 12 | Tricky words | said, because, friend |

**Levelling up:**
- XP and a 🔥 streak, the same as Python.
- A **honeycomb of mastered words**: a word fills a cell once it has been spelled right 3 times on different days.
- Missed words come back in later lessons until they stick.
- **Bee ranks** as the honeycomb fills: Egg → Worker Bee → Queen Bee.

**Decisions:**
- It gets its own tab, not a place inside English, because it has a map.
- Letter tiles first; the A–Z keyboard starts at level 5, so early levels stay tap-only.
- No timer and no lives.
- A short **"skip ahead" quiz** lets an older child start past the easy levels. The Pre-K child plays levels 1–2 by picture and sound.
- No "this week's words" lesson: school does not send a weekly spelling list.

**What it would take:**
- Reused: the Python map and lesson screens (`src/python/ui/`), the 42 letter-sound clips, read-aloud, and the word lists already tagged by pattern (`WORDS`, `SIGHT`, `TRICKY`, `PICTURE_WORDS` in `src/english/`).
- New: about 300 more words (20–30 per rule, written fresh), the keyboard, and the mastered-words tracking.

**Build in two parts:**

| Part | What's in it | Size |
|---|---|---|
| 1 | Map, lesson screens, levels 1–6, honeycomb, skip-ahead quiz | 1 session |
| 2 | Levels 7–12, the keyboard, bee ranks | 1 session |

Part 1 alone is playable for both kids.

**How part 1 was built (2026-12-06):**
- Code in `src/spelling/`: `words.ts` (about 230 words split into sound chunks, plus a list of real words a wrong spelling must never be, and a list of words never shown), `course.ts` (levels, rule cards, exercise makers, skip-ahead quiz), `progress.ts` (per kid in `bumbly:spelling:v1`), `ui/` (map, lesson, honeycomb). The map is shared with Python (`src/path/PathMap.tsx`).
- Levels 1–6 have 3–4 lessons each plus a Spelling Bee round. Level 1 is letters and pictures only.
- Exercises: pick the letter a picture starts with, pick the picture for a letter, pick the right spelling of the word you hear, fill the gap, build the word from tiles (the level's pattern as one tile, or single letters), fix a wrong spelling. Each word in a lesson appears once.
- Honeycomb: a word gets a third of a cell each day it is spelled from single letters, right on the first try; full after 3 days. A word spelled wrong is due, and up to 2 due words come back at the end of the next lesson.
- Skip ahead: "Skip to here" on every level ahead; 10 words from the levels before; 8 right opens every button before that level.
- Wrong spellings are made by rules (another vowel team, a missing double letter, c for k), and a wrong choice is never another real word (except "cap" for "cape" in magic e, on purpose).

**How part 2 was built (2026-12-06):**
- Levels 7–12 in `src/spelling/words.ts` and `course.ts`: bossy r (ar, or, er/ir/ur), oi/oy and ou/ow, -s and -es, -ing and -ed (made from base words by the rules: double it, drop the e, y to i, or just add it), prefixes and suffixes (un, re, ful, less, ly), and 22 tricky words with the tricky part marked. About 190 more words.
- The "the mistake to learn from" spellings that happen to be real words are allowed on purpose: "cap" for "cape", "hoping" for "hopping".
- The A–Z keyboard (letters in ABC order, Delete, and a computer keyboard also works) replaces tiles for spelling with no help from level 5 on; this includes the Spelling Bee rounds and missed words coming back.
- Bee ranks by full honeycomb cells: 🥚 Egg 0, 🐛 Larva 3, 🐝 Busy Bee 10, 🌼 Worker Bee 25, 🍯 Honey Maker 50, 👑 Queen Bee 100. The rank shows on the map (tap it for the honeycomb and the rank ladder) and a lesson's end card says when a new rank is reached.


### 7b. Science (a fifth subject)

Agreed with the parent on 2026-12-07.

**The idea:** a **Science** tab next to Math, English, Python and Spelling, for every grade from Pre-K to 5th. It works like the Math topics, not like a map: pick a topic, then a focus, then 10, 20, 30 or 40 questions, then **Practice on screen** or **Make worksheet (PDF)**. Science topics stand on their own (magnets do not need weather first), so a map would only get in the way. It uses the Math topic practice screen, worksheet, answer key, read-aloud and Progress page.

**Standards:** Georgia Standards of Excellence for Science (2016, still current in 2026; checked against Common Planner copies of the K–5 standards) and GELDS for Pre-K (CD-SC2 earth and sky, CD-SC3 living things, CD-SC4 physical science, CD-SC5 caring for the environment). Forsyth County's science page points to the same standards; nothing from STEMscopes, Kide Science or any other program is used.

**Question types (all tap, no typing):**

| Type | Example | Grades |
|---|---|---|
| Pick the picture | "Which one is living?" 🐶 🪨 🚗 | Pre-K up |
| Sort into one of two or three bins | "A paper clip: magnetic or not magnetic?" | Pre-K up |
| True or false (Yes / No for Pre-K and K) | "The sun is a star." | K up |
| Pick the word | "Ice melting turns a solid into a …" | 1st up |
| Label a diagram (original SVG, one part marked) | Plant parts, moon shapes, shadows, magnets, life cycles; later the water cycle, circuits and cells | 1st up |
| What comes next | Life cycles, seasons, moon shapes | 1st up |

Pre-K and K hear every question read aloud and answer with pictures. Every question has a hint after two misses and the answer after three, like Math.

**Topics and focuses by grade (standard in brackets):**

| Grade | Focuses |
|---|---|
| Pre-K | My five senses · Living or not living · Day or night · What to wear for the weather · Sink or float · Caring for Earth |
| K | Day sky and night sky (SKE1) · Rocks, soil, water and air (SKE2) · What it's made of: clay, cloth, plastic, wood, paper, metal (SKP1) · How it looks and feels (SKP1) · Sink or float (SKP1) · Push or pull, how it moves: straight, round and round, back and forth, fast or slow (SKP2) · Living or not living (SKL1) · Plant or animal, how animals move, babies and parents (SKL2) |
| 1st | Weather tools: thermometer, wind vane, rain gauge · Rain, snow, sleet, hail · Seasons (S1E1) · Light sources · Light and shadows · Sound and vibration (S1P1) · Magnetic or not · Pull together or push apart (S1P2) · What plants and animals need · Parts of a plant (S1L1) |
| 2nd | Stars and the sun (S2E1) · Shadows through the day · Moon shapes (S2E2) · What changes the land: weather, plants, animals, people (S2E3) · Sort by properties · Solid, liquid or gas · Heating and cooling, can it change back? (S2P1) · Speed and direction (S2P2) · Life cycles: butterfly, frog, chicken, cat, dog, plants · Seeds and pollination (S2L1) |
| 3rd | Testing rocks: color, texture, luster, hardness · Sand, clay and loam (S3E1) · Fossils (S3E2) · Heat and sunlight (S3P1) · Georgia's regions: Blue Ridge, Valley and Ridge, Appalachian Plateau, Piedmont, Coastal Plain · Adaptations: camouflage, hibernation, migration, mimicry (S3L1) · Pollution · Conservation and recycling (S3L2) |
| 4th | Stars and planets (S4E1) · Day, year and seasons · Moon phases (S4E2) · Water cycle (S4E3) · Weather tools · Fronts and clouds (S4E4) · Transparent, translucent, opaque · Reflection and refraction (S4P1) · Pitch and vibration (S4P2) · Forces and gravity · Simple machines (S4P3) · Producers, consumers, decomposers · Food chains and webs (S4L1) |
| 5th | Landforms · Weathering, erosion, deposition (S5E1) · Physical or chemical change (S5P1) · Circuits · Conductors and insulators · Static electricity (S5P2) · Magnets and electromagnets (S5P3) · Vertebrates and invertebrates · Animal and plant groups (S5L1) · Inherited or learned (S5L2) · Plant and animal cells (S5L3) · Helpful and harmful microbes (S5L4) |

**Pictures:** everyday things are emoji with a caption ("metal spoon", "wooden block"), the same as English, so a picture never has two right answers. Diagrams are drawn for Bumbly as SVG. Nothing is copied.

**Decisions:**
- Practice sets and worksheets, not a map.
- One Science game: **Science Bubbles** (row 9h), Bubble Pop with the Science sorting bins (`src/games/bubbles/science.ts`).
- Kids keep their Science choices in their profile (topic, focus, how many); old saved kids load with Science at its first topic.
- Every fact has one right answer. Items that could go either way (a duck flies and swims; the moon is seen by day too; stainless steel may not stick to a magnet) are left out of sorting questions.

**Build in two parts:**

| Part | What's in it | Size |
|---|---|---|
| 1 | The Science tab, setup, set panel, practice, worksheet, Progress labels; Pre-K, K, 1st and 2nd | 1 session |
| 2 | 3rd, 4th and 5th (water cycle, circuits, cells, food webs and simple machines diagrams) | 1 session |

**How part 1 was built (2026-12-07):**
- Topics and focuses (with each one's Georgia standard) are in `src/curriculum/georgia-forsyth/science.json`, for all seven grades. A focus shows up only once it has a maker, so 3rd to 5th stay hidden until part 2.
- Code in `src/science/`: `kit.ts` (the question shapes: sort into bins, which one, true or false / yes or no, word questions, picture questions), `makers/early.ts` (Pre-K and K, 16 focuses), `makers/primary.ts` (1st and 2nd, 20 focuses), `registry.ts`, `ui/SciView.tsx` (the drawings: plant with an arrow on a part, moon shapes, a stick's shadow at morning, noon and afternoon, two bar magnets, a thermometer, weather tools, a light and a shadow, life-cycle stages and cycles with a "?" box, rocks by size, colour and texture).
- Science questions are Math topic questions (`TopicQuestion`), so Science reuses the topic practice screen, worksheet and answer key unchanged; the green theme repaints that screen.
- Each kid keeps `science: { topic, focus, count }`; kids saved before Science load with its first topic. A new **Science** tab sits after English; on a phone the five tabs share one row.
- One right answer: a thing can sit in only one bin (checked when the app loads), and tests check every focus over 400 seeds (well-formed, pure, the same question always has the same answer, at least 10 different questions, the answer not always in one spot).

**How part 2 was built (2026-12-07):**
- `makers/g3.ts` (3rd, 8 focuses) and `makers/g45.ts` (4th and 5th, 25 focuses), added to `registry.ts`. Every focus in `science.json` now has a maker, so all seven grades show Science.
- New drawings in `ui/SciView.tsx`: the water cycle (sun, ocean, cloud, rain, mountain river; one step shown as "?"), a circuit (battery, bulb, switch; closed and lit, switch open, or a loose wire; an arrow can point at a part), plant and animal cells (an arrow on the cell wall, membrane, nucleus, cytoplasm or chloroplast), a food chain from the sun with a "?" box, six simple machines (lever, pulley, wedge, ramp, wheel and axle, screw), three kinds of cloud, and cold, warm and stationary front symbols.
- Questions say "a" or "an" correctly ("Is an eagle…") through `art()` in `kit.ts`.
- The same tests now run over all seven grades. Checked in headless Edge: a test kid at every grade opens every focus and plays a 10-question set to the end with no errors.


### 7c. Coding: Python, Web pages (HTML), Data (SQL) and How Apps Work

Approved by the parent on 2026-12-07, with the four defaults at the end. Parts A to D are built; parts E to G are next.

**The idea:** the **Python** tab becomes **Coding**. The tabs are then Math, English, Science, Coding, Spelling. Tapping Coding shows four course cards. Each card opens its own map, the same kind of map Python has now (levels, 3 short lessons and a trophy review per level, new idea cards first, then about 8 exercises made fresh each time).

| Course | Card | What the child learns | Status |
|---|---|---|---|
| Python | 🐍 Python | Giving a computer steps | Built (12 levels), moves in unchanged |
| HTML | 🌐 Web pages | Building a page with tags | New, 12 levels |
| SQL | 🗃️ Data | Asking a table questions | New, 12 levels |
| System design | 🏗️ How Apps Work | The parts of an app and how they talk | New, 11 levels |

**Name for the system design course:** "How Apps Work" is my pick. A child knows what an app is; "system design" means nothing to them yet. The words "system design" appear inside the course once the child has seen a few. Other options: "App Builder", "Big Systems", "Behind the Screen".

**Rules that stay the same as Python:**
- All tap, no typing. Read-aloud on every card and question.
- Every right answer is worked out by running the code, never typed by hand. HTML and SQL each get their own small runner, written for Bumbly like the Python one (nothing to install; see the npm note in section 6).
- XP and the 🔥 streak. One Coding streak and one XP total across the four courses; each course keeps its own finished lessons.
- No locks between courses and no grade locks. Each card shows a hint: Python and Web pages "good from 2nd grade", Data and How Apps Work "good from 3rd grade". Inside a course, lessons open in order, as now.

#### Web pages (HTML)

The screen shows the code on one side and a **live page preview** on the other. The preview is drawn by Bumbly's own small HTML reader (a fixed list of tags, no scripts, no web addresses loaded), so nothing a child builds can reach the internet. Pictures come from a built-in set (`bee.png`, `cat.png`, shown as emoji art).

| Level | Title | Tags and ideas |
|---|---|---|
| 1 | Tags | `<p>`, open and close tags, text goes between |
| 2 | Big titles | `<h1>` `<h2>` `<h3>` |
| 3 | Bold and slanted | `<b>` `<i>` `<br>` |
| 4 | Lists | `<ul>` `<ol>` `<li>` |
| 5 | Pictures | `<img src alt>`, a tag with no close tag |
| 6 | Links | `<a href>` (the preview shows where it would go; it does not leave Bumbly) |
| 7 | Colors | `style="color: …"`, `background`, `font-size` |
| 8 | Boxes inside boxes | `<div>`, nesting, moved-in lines |
| 9 | Tables | `<table>` `<tr>` `<td>` `<th>` |
| 10 | Buttons and forms | `<button>` `<input>` `<label>` |
| 11 | Style sheets | a `<style>` block, tag rules and `class` |
| 12 | My page | Put it all together: an "All about me" page, a pet shop page, a menu |

Exercise kinds: "What will the page show?" (choices are small previews), put the tiles in order to match a target page, fill the `___`, match code to preview, spot the mistake (a missing close tag).

#### Data (SQL)

Small friendly tables: `pets` (name, kind, age), `snacks` (name, price, color), `hive` (bee, job, flowers), `books` and `kids` for the two-table level. The table is always on screen; rows that match light up when the query runs.

| Level | Title | Ideas |
|---|---|---|
| 1 | Tables | Rows and columns; read a table |
| 2 | Show me everything | `SELECT * FROM pets` |
| 3 | Pick columns | `SELECT name, age` |
| 4 | Only some rows | `WHERE kind = 'cat'` |
| 5 | Bigger and smaller | `WHERE age > 3`, `<`, `>=`, `!=` |
| 6 | And, or | `AND`, `OR` |
| 7 | In order | `ORDER BY`, `DESC` |
| 8 | Top three | `LIMIT` |
| 9 | Count it | `COUNT`, `SUM`, `MAX`, `MIN` |
| 10 | Groups | `GROUP BY` |
| 11 | Change the table | `INSERT`, `UPDATE`, `DELETE` (the table resets after each exercise) |
| 12 | Two tables | `JOIN`: which kid borrowed which book |

Exercise kinds: "Which rows come back?", "How many rows?", put the tiles in order to answer a question in words ("Find the cats older than 3"), fill the `___`, match query to result.

#### How Apps Work (system design)

No code. The child learns the parts as characters, each with a picture, a job and an everyday match, and watches a **message bee** fly a request from part to part on a diagram.

| Part | Everyday match |
|---|---|
| Your device (client) | You, ordering at a restaurant |
| Server | The kitchen that makes what you ask for |
| Request and reply | The order slip and the plate coming back |
| Web address and DNS | A name in a phone book that gives the number |
| Database | A filing cabinet that remembers |
| File storage | A warehouse for big things: photos and videos |
| Load balancer | The greeter who sends each family to a free table |
| Cache | Snacks kept on your desk so you skip the trip to the kitchen |
| CDN | Copies of the same book in a library near every town |
| Queue and workers | Order tickets on a rail; cooks take the next one |
| Login and the lock (https) | A key and a sealed envelope |
| Backups and copies | A spare of your homework |

Each level opens with a real app the child knows, then teaches the part, then practices.

| Level | Title | Opens with | Parts |
|---|---|---|---|
| 1 | Press play | "What happens when you tap a show on Netflix?" | Device, server, request, reply |
| 2 | Finding the way | Typing a web address | Web address, DNS, the internet |
| 3 | Remembering | "How does a game know your score tomorrow?" | Database (links to the Data course) |
| 4 | Photos and videos | A photo app | File storage vs database |
| 5 | Too many visitors | A new show comes out and everyone watches | Many servers, load balancer |
| 6 | Faster! | Why a video starts fast far from where it was made | Cache, CDN |
| 7 | Wait in line | Uploading a video: "processing…" | Queue, workers |
| 8 | Keep it safe | Signing in | Login, the lock, who can see what |
| 9 | When things break | A server goes down and the app still works | Copies, backups, no single weak spot |
| 10 | Famous setups | Video app, chat app, shop, online game, maps | The usual picture for each, start to end |
| 11 | You design it | Made-up apps (below) | All parts, and trade-offs |

Real apps (Netflix, YouTube, a chat app, a shop, a maps app) are described in simple, general terms, with a line that says "this is the simple picture; the real one has many more parts". No logos, no screenshots.

**Exercise kinds:**
- New idea card with the animated diagram (tap **Send** and watch the bee).
- Match the part to its job, or to its everyday match.
- Put the steps of a request in order.
- "What's missing?": a diagram with one empty slot and a tray of parts.
- "What goes wrong?": "The shop has one server and a million visitors. What happens?"
- "Which part fixes it?": "Videos start slowly for kids far away."
- **Design it** (level 11, and one at the end of levels 5 to 9): a made-up app, a need list and a tray of parts. The child drops parts into the slots of a diagram and taps **Test**; the bee flies the design. A part in the wrong slot shows what breaks and why, in one sentence. Slots are set so each has one right part.

Made-up apps for Design it: a lemonade stand order app, a class library app, "BeeTube" for school videos, a pet photo sharing app, a class chat, a spelling game with a high-score board, a snow-day alert that messages every family at once.

Later levels ask "which is better here, and why?" with two finished designs, so the child meets trade-offs (faster but costs more; simpler but breaks if one part stops).

#### How it gets built

- `Subject` gains `coding` in place of `python`; each kid keeps `coding: { course }`. A kid saved on the Python tab opens on Coding with Python picked. Old history rows marked Python stay and show under Coding.
- Python progress stays in `bumbly:python:v1`, untouched. New keys: `bumbly:html:v1`, `bumbly:sql:v1`, `bumbly:design:v1` (added to the sync list in 12c).
- The exercise types and lesson screen in `src/python/` are split so a course supplies its own runner and its own view: code + output (Python), code + page preview (HTML), query + table (SQL), diagram (How Apps Work). The map is already shared (`src/path/PathMap.tsx`).
- New folders: `src/coding/` (course picker, shared lesson engine), `src/html/`, `src/sql/`, `src/design/`.
- Tests, as for Python: every exercise maker over many seeds; the code runs; exactly one right answer; wrong choices all differ from the right one.

| Part | What's in it | Size |
|---|---|---|
| A | ✅ Coding tab, course cards, shared lesson engine; Python moves in with no change to its lessons | 1 session |
| B | ✅ How Apps Work levels 1–6: part cards, diagram with the message bee | 1 session |
| C | ✅ How Apps Work levels 7–11: famous setups, Design it | 1 session |
| D | ✅ Web pages levels 1–6: the HTML reader and preview | 1 session |
| E | Web pages levels 7–12 | 1 session |
| F | Data levels 1–6: the SQL runner and table view | 1 session |
| G | Data levels 7–12 | 1 session |

**Confirmed 2026-12-07:**
1. The course name is How Apps Work.
2. Build order: How Apps Work first, then Web pages, then Data.
3. Grade hints only, no locks.
4. One Coding streak and XP total across the four courses.

**How part A was built (2026-12-07):**
- The **Python** tab is now **Coding** (`Subject` has `coding` in place of `python`). Each kid keeps `coding: { course }`; an empty course shows the course cards. A kid saved on the Python tab opens on Coding with Python picked, and history sets saved as Python now show under Coding.
- `src/coding/`: `courses.ts` (the four courses; one with no path shows "Coming soon"), `progress.ts` (the lesson-path rules, shared: done buttons, XP, days, and `totals` for the one streak and XP total), `useCoding.ts` (one store per course), `ui/CodingHome.tsx` (course cards, "← All courses" above a map), `ui/LessonShell.tsx` (the lesson engine: order, score, sounds, missed exercises coming back, the answer sheet and the end card).
- Python's lesson screen now only draws a Python exercise and hands the rest to the shell. Its lessons, its map and its saved progress (`bumbly:python:v1`) are unchanged.
- A new course adds: its levels and exercise makers, a `PathInfo` in `courses.ts`, and a view for one exercise.
- Checked in the browser: an old Python kid opens on Coding, the cards show, and a Python lesson plays to the end and saves XP.

**How part B was built (2026-12-07):**
- **How Apps Work** is open on the Coding tab with 6 levels, 18 lessons and 6 trophy reviews: Press play, Finding the way, Remembering, Photos and videos, Too many visitors, Faster!
- Nine parts, each with a picture, a job and an everyday match (`src/design/exercises.ts`): device, server, internet, DNS, database, file storage, load balancer, cache, CDN. Request and reply are taught as the two messages.
- Exercise kinds: new idea card (words plus a diagram or a small table), pick one (many with a diagram, a table, or a "?" for a missing part), put the steps in order, match part to job or to its everyday match. A pick shows one sentence of "why" after the answer.
- Number questions are worked out, not typed: how many requests wait, how many servers are needed, whose turn it is, the least busy server, the nearest CDN copy, a DNS phone-book lookup, a score-table lookup.
- The diagram (`src/design/ui/Diagram.tsx`): parts placed on a card, dotted lines between them, and a message bee. On a new idea card, **Send** flies the bee hop by hop; each hop lights its line, shows a numbered note and reads it aloud. Questions show the picture still, with no bee, so it cannot give the answer away.
- The path, map and progress are the shared ones: `src/coding/path.ts` (levels, lessons, trophy reviews; Python now uses it too), `src/coding/ui/CourseMap.tsx` (one map for every course, replacing the Python-only map), progress in `bumbly:design:v1`.
- Tests: every lesson and review over 150 seeds (3 or 4 different choices, one right answer, steps never start in order, at least 8 different questions per lesson, the right answer moves around); every diagram (the bee only flies along a line, each hop starts where the last ended); every part is used.
- Checked in the browser at desktop and phone size: the map, a bee flight, and lessons played to the end with picks, tables, ordering and matching.
- Left for part C: levels 7 to 11 (queues, login and the lock, backups, famous setups, You design it) and the Design it exercise.

**How part C was built (2026-12-07):**
- **How Apps Work** is complete: 11 levels, 33 lessons and 11 trophy reviews. New levels: Wait in line, Keep it safe, When things break, Famous setups, You design it (`src/design/later.ts`).
- Five more parts, 14 in all: queue, worker, login, lock, backup.
- New worked-out questions: which ticket is next, minutes until the queue is empty, a letter-shift scramble for the lock, who is allowed to see what (from a sharing table), the single weak spot (from a count of parts), points left after going back to a backup, monthly cost, the cheapest design that works.
- **Famous setups** shows the simple picture for a video app, a chat app, an online game and a shop, each flown by the bee, and says the real one has many more parts. No logos.
- **Design it** (`src/design/designs.ts`, `src/design/ui/DesignIt.tsx`): a made-up app, a list of what it needs, a picture with two empty spots and a tray of four or five parts. The child taps a spot, then a part, then **Test**. A design that works is flown by the bee. One that does not shows what breaks in one sentence, puts the right parts in the picture, and comes back at the end of the lesson. Two spots joined to the same parts (a database and file storage behind one server) can be filled either way round.
- Ten made-up apps: lemonade stand, class library, spelling game with a top-ten board, pet photos, school quiz game, joke of the day, BeeTube, snow-day alert, class chat, homework saver. One Design it sits in the last lesson of levels 5 to 9; level 11 has them in every lesson.
- **Which is better?** (level 11, lesson 3): two designs side by side in a table (one server or ten, cache or none, backup or none, CDN or none, queue or none) and a made-up app. The answer depends on the app.
- Tests: all 44 buttons over 150 seeds; every Design it (the right parts work, each part that does not belong fails with the right sentence, swapped parts pass only when the two spots are joined to the same parts, the bee flies along the lines of the built picture); Design it appears in levels 5 to 9 and 11, and every made-up app is used.
- Checked in the browser at desktop and phone size: the map with 11 levels, a Design it that fails, one that works with the bee test, and a Which is better? question.

**How part D was built (2026-12-08):**
- **Web pages** is open on the Coding tab with 6 levels, 18 lessons and 6 trophy reviews: Tags, Big titles, Bold and slanted, Lists, Pictures, Links. Progress is kept in `bumbly:html:v1`.
- Bumbly's page reader (`src/html/reader.ts`) knows 12 tags: p, h1, h2, h3, b, i, br, ul, ol, li, img, a. It runs no scripts and loads nothing from the internet; any other tag or attribute is a mistake. It is strict on purpose, so a mistake gets one plain sentence and its line: "The <p> is never closed.", "<i> must be closed before </b>.", "Put quotes around cat.png."
- Pictures are Bumbly's own: bee, cat, dog, fish, frog, sun, tree, cake, star and flower (.png), drawn as emoji. Any other picture name shows its alt words in a dashed box, which is how the alt lesson works.
- The preview is a little browser window with a white page. A link never leaves Bumbly: tapping it says "This link goes to cats.example. You stay in Bumbly."
- Exercise kinds: new idea card (code beside its page; Run shows the page, or the mistake on the mistake cards), "What will the page show?" with little pages as choices, "Which code makes this page?", put the tiles (or whole lines) in order to make a page, fill the gap, match code to page, "Which code has a mistake?", "What is the mistake?" (the answer is the reader's own sentence), and questions about a page (how many lines, which word is bold, where a link goes).
- Every answer is worked out by reading the code: two codes are the same answer when they make the same page, so any order of tiles that makes the page is right.
- Tests: the reader (pages, spaces, every mistake sentence, nothing unknown gets through) and every lesson and review over 150 seeds (exactly one right choice, every page choice looks different, tiles never start right, at least 8 different questions per lesson).
- Also fixed on the shared map: an open lesson card was drawn under the map buttons below it (every course had this).
- Checked in the browser at desktop and phone size: a whole lesson to the end card (XP saved, a missed exercise came back), the pictures, lists and links lessons, and a link tap.
- Left for part E: levels 7 to 12 (colors, boxes inside boxes, tables, buttons and forms, style sheets, My page). The reader will need `style`, `class`, `div`, the table tags, `button`, `input`, `label` and a `<style>` block.

### 7d. Smart & Safe: AI and staying safe online (a sixth subject)

> **Hidden for now (2026-12-09, your call).** The tab, its Progress filter and its sets are hidden; a kid saved on it opens on Math. Everything built stays: the code, the lessons and each kid's saved progress. To show it again, empty `HIDDEN_SUBJECTS` in `src/profiles/model.ts`. Parts C to F wait until it comes back.

Approved by the parent on 2026-12-07.

**The idea:** a **Smart & Safe** tab after Coding. Tapping it shows three course cards, each with its own map, the same kind Coding has (levels, 3 short lessons and a trophy review, new idea cards first, then about 8 exercises made fresh each time). Grade hints, no locks. One XP total and one 🔥 streak across the three courses.

**What it follows:** Georgia has no AI standard for K-5, so this subject is "the same everywhere", like Spelling and Coding (12e). The topics and their order come from AI4K12's Five Big Ideas (K-2 and 3-5), the OECD and European Commission AI Literacy Framework (2026), Common Sense's Digital Literacy & Well-Being lessons for grades 2 to 5, Google's Be Internet Awesome, NetSmartz, NSPCC PANTS, eSafety and the National Cybersecurity Alliance. Georgia's computer science standards on digital citizenship (CSS.DC.K-2.3, CSS.DC.3-5.3) cover the same ground. Everything is written fresh for Bumbly.

**Rules:**
- **No real AI in the app** (see 12f, "Not adding"). Children under 13 cannot have their own chatbot accounts, and every framework teaches this age by sorting and judging, not by chatting. The child meets **Bolt**, a pretend robot whose answers are written for Bumbly. Bolt is friendly, is often wrong, and is always "it".
- All tap, no typing. Read-aloud on every card and question. No timers, no losing.
- No scary stories and no word "predator". Every scenario ends with what to do and who to tell. Research on safety lessons says fear does not work and short, repeated practice does.
- Games and money in the lessons are made up ("Honey Coins" in "BlockHive"). Real names (Robux, V-Bucks) appear only in a "this happens in real games too" line.
- No links leave the app.

**Starter (Pre-K to 1st), one level, pictures and voice:** Ask first before you tap; my trusted grown-ups; tell if it feels yucky.

**🤖 AI Smarts**

| Level | Title | Good from | The child can |
|---|---|---|---|
| 1 | Spot the AI | 2nd | Sort things into "uses AI" and "doesn't" |
| 2 | Senses and sensors | 2nd | Match eyes and ears to camera and microphone |
| 3 | A tool, not a friend | 2nd | Say AI is not alive and has no feelings |
| 4 | Learning from examples | 2nd | Find the rule in labeled pictures and predict a new one |
| 5 | Good examples, bad examples | 3rd | Explain why Bolt calls a green gummy bear healthy; teach Bolt, test Bolt, add examples |
| 6 | Bolt gets it wrong | 3rd | Find the wrong answer among answers that all sound sure |
| 7 | Real or made up? | 3rd–4th | Spot clues that a picture or story was changed or made by AI |
| 8 | Check it | 4th | Check an AI fact with a trusted source |
| 9 | Ask clearly | 4th | Turn a fuzzy ask into a clear one (what, for whom, how long) |
| 10 | What Bolt should never know | 4th | Take name, address, school, photos and passwords out of a message |
| 11 | Fair or not fair | 5th | See who is missing from the examples and who gets treated unfairly |
| 12 | My work, my brain | 5th | Know when AI help is OK for schoolwork, say when you used it, and why chatbots are built to keep you talking |

**🛡️ Safe Online**

| Level | Title | Good from | The child can |
|---|---|---|---|
| 1 | My grown-up team | 2nd | Name trusted adults; notice the uh-oh feeling; stop and tell |
| 2 | Private or OK to share | 2nd | Sort facts (address, school, birthday; favorite food) |
| 3 | Password keeper | 2nd–3rd | Build a long silly passphrase; share it only with a parent |
| 4 | Surprise or secret | 3rd | Tell a happy surprise from a secret someone asks you to hide |
| 5 | Pop-ups and links | 3rd | Close "You won!" pop-ups; ask before downloading |
| 6 | Kind online | 3rd | Answer meanness with mute, save, report and support |
| 7 | Spot the trick | 4th | Find the red flags in a fake message or login page |
| 8 | Second lock | 4th | Explain a code plus a password, and updates; never share a texted code |
| 9 | Footprints | 4th–5th | Know posts stay and travel; ask before sharing someone's photo |
| 10 | Tricky designs | 5th | Spot design tricks, tracking and clickbait; settings and public Wi-Fi with a grown-up |

**🎮 Game Safe**

| Level | Title | Good from | The child can |
|---|---|---|---|
| 1 | Game chat | 3rd | Keep chat about the game; mute, block, report |
| 2 | Free Honey Coins? | 3rd–4th | Know free-coin offers and fake logins are tricks |
| 3 | Ask before you buy | 4th | Explain in-game buying and mystery boxes; always ask |
| 4 | Fair play | 4th | Handle griefing and mean chat as an upstander |
| 5 | Online friend red flags | 5th | Spot gifts, flattery, "keep it between us", "let's move apps" and photo asks; stop, block, save, tell; "it is never your fault, even if you broke a rule" |
| 6 | Trades and accounts | 5th | Spot trade tricks; what to do if an account is taken |

**Exercise kinds:** new idea card (a short picture scene with Bumbly or Bolt); pick one; sort a card into two or three bins; spot it (tap every red flag in a fake message); fix the message (tap the private bits out before it goes to Bolt); chat with Bolt (pick one of three ready-made messages, then judge Bolt's answer); teach Bolt (pick examples, tap Test, see what Bolt gets wrong); put the steps in order; match pairs.

**Games and grown-ups:** Share or Keep Bubbles (a Bubble Pop mode), Trick Spotter, a For grown-ups page (one tip per level, the age rules of the main chatbots, checked on the companies' own pages when written) and a printable Family Tech Promise.

**How it gets built:** a new `src/smart/` folder on the shared lesson engine, path, map and progress from `src/coding/`. `Subject` gains `smart`; each kid keeps `smart: { course }`. New keys `bumbly:start:v1`, `bumbly:ai:v1`, `bumbly:online:v1`, `bumbly:gamesafe:v1` (added to the sync list in 12c). Tests as for Coding, plus a wording test (no banned words; every scenario has a "what to do" line).

| Part | What's in it | Size |
|---|---|---|
| A | ✅ The tab, course cards, exercise kinds, First steps (the Starter), AI Smarts levels 1–6 | 1 session |
| B | ✅ AI Smarts levels 7–12 (chat with Bolt, fix the message) | 1 session |
| C | Safe Online levels 1–5 | 1 session |
| D | Safe Online levels 6–10 | 1 session |
| E | Game Safe levels 1–6 | 1 session |
| F | Share or Keep Bubbles, Trick Spotter, For grown-ups, Family Tech Promise | 1 session |

**Confirmed 2026-12-07:**
1. Its own tab with three course cards.
2. 2nd and 3rd grade get only the uh-oh feeling, surprise or secret, and trusted adults. 4th and 5th add named red flags, gently.
3. A small Starter level for Pre-K to 1st.

**To confirm (defaults in brackets):** the tab name [Smart & Safe]; the robot's name [Bolt]; the tab color [deep pink #C2255C]; build order [AI Smarts ✅, then Safe Online, then Game Safe].

**How part A was built (2026-12-07):**
- A **Smart & Safe** tab between Coding and Spelling (`Subject` gains `smart`; each kid keeps `smart: { course }`). It shows four cards: **First steps** (the Starter, as its own small card so a Pre-K child has one thing to tap), **AI Smarts**, and Safe Online and Game Safe as "Coming soon".
- The course cards, the map, the lesson engine, XP and the streak are the Coding ones. `CodingHome` and `CourseMap` now take any tab's course list.
- `src/smart/`: `exercises.ts` (new idea card, pick one, sort into bins, tap every one that fits, put in order, match pairs; a picture row, Bolt's speech bubble and "what Bolt was shown" cards on any of them), `start.ts` (First steps: Ask first, My grown-ups, Stop and tell), `ai.ts` (AI Smarts levels 1 to 6: 18 lessons and 6 trophy reviews), `courses.ts`, `useSmart.ts`, `ui/SmartLesson.tsx`.
- A new idea card can have a button that shows what Bolt does ("Show Bolt a green gummy bear" → "Green! Healthy!").
- No question comes twice in one lesson: the lesson builder asks a maker again, then lets another maker of the lesson step in.
- Worked out, not typed: Bolt's four sums (three right, one off by 1 or 2), the yes/no example cards and the new thing Bolt must guess, the two robots with few and many examples.
- Progress in `bumbly:start:v1` and `bumbly:ai:v1`; sets show on the Progress page under Smart & Safe. The Progress page now also colors Science, which it was missing.
- On a phone the six subject buttons sit under the name in two rows of three.
- Tests: every lesson and review over 150 seeds (well formed, one right answer, at least 10 different questions, no repeat inside a lesson, the right answer moves around); Bolt's sums have exactly one wrong; no banned words and Bolt is never "he" or "she"; old kids open on the course cards; Progress keeps the sets.
- Checked in the browser: the cards, the map, lessons played to the end with every exercise kind, XP and streak saved, the Progress page, and phone width.
- Left for later parts: chat with Bolt and fix the message (part B), Safe Online, Game Safe, the games and the For grown-ups page.

**How part B was built (2026-12-08):**
- **AI Smarts** is complete: 12 levels, 36 lessons and 12 trophy reviews. New levels (`src/smart/aiLater.ts`): Real or made up?, Check it, Ask clearly, What Bolt should never know, Fair or not fair, My work, my brain.
- **Chat with Bolt** (level 9): the screen says what the child wants ("a riddle for your little brother, who is 5") and offers three ready-made messages, one clear and two fuzzy. The child picks one and taps **Send to Bolt**. The message and Bolt's written answer to it show as a chat, so a fuzzy ask visibly gets a fuzzy answer. Nine made-up chats.
- **Fix the message** (level 10): a message to Bolt in four to eight parts, every part a button. The child taps the private parts (name, address, school, password, birthday, phone number, home alone, a photo; in the last lesson a friend's or the family's too) and they are crossed out; then **Send it**. The message is put together fresh each time from an ask, one to three private parts and a few harmless ones.
- A **"You ask Bolt"** bubble can sit before Bolt's on any exercise. Level 8 uses it: the child's question, Bolt's answer, what a library book says, and "do they match?" (12 facts, Bolt right or wrong by chance).
- Level 7 says plainly that odd hands, scrambled words and wrong shadows are only a first check, and that where a picture came from is the strong one. Level 11 uses cards: Bolt's examples of "pet" are all dogs and cats, so who will Bolt get wrong?
- Level 12 ends on "chatbots are built to keep you chatting": Bolt says "Don't go yet!" and the right answer is to close the app. It says most chatbots are made for teenagers and grown-ups, and names no company.
- Tests: the new levels run through the same checks as part A (150 seeds, no repeats, no banned words); every private part of a fixed message holds a private fact and no harmless part does; a chat has three messages, the clear one is the right one and it moves around.
- Checked in the browser: a chat sent with a fuzzy message, a message fixed at desktop and phone size, and five lessons played to the end with XP saved.
- Not built: the "teach Bolt" exercise as its own screen (pick examples, tap Test). Level 5 teaches it with example cards and a "Show Bolt…" button instead.

---

## 8. Open decisions (my defaults in brackets)

1. Kid names on the profiles ["Kid 1", "Kid 2"]. A real name turns on "Find your name" in Pre-K sight words.
2. Sight-word list [Dolch grade bands (src/english/data/sight.ts), until the school’s list is known].
3. Voice for letter sounds [42 clips made with Windows speech by `node scripts/make-sounds.mjs`; swap in your own recordings by dropping <id>.wav files into public/sounds/].
4. Hosting [Netlify, free]. **Decided 2026-12-04: not yet.** Test at home on the local network first; plan hosting after that, aiming to share with a small group of families for testing. **Decided 2026-12-07: host now on Cloudflare Pages, section 12b.**
5. Progress across devices. **Decided 2026-12-04: local only for now.** Each device keeps its own history; sign-in and sync come with hosting. **Decided 2026-12-07: sync with a family code, no accounts, section 12c.**
6. Progress page is open to the kids on purpose (no grown-up lock), so they can see their own progress and keep their streak going.

---

## 9. Later

- **Curriculum picker:** choose state and school district. Common Core comes next, since most states use something close to it. Now planned in section 12e (USA only, decided 2026-12-07).
- ~~A progress view for parents~~ ✅ done (5b). Still to add: misses grouped by Georgia standard.
- Writing practice (sentences, then paragraphs) and cursive (3rd grade).
- ~~More reading stories~~ ✅ done: every reading skill now has 16 or more different questions (39 new stories and articles). Still thin: some grammar and vocabulary skills have 12–16 (list commas, context clues, r-controlled and diphthong spelling), so a 20-question set repeats a few.

### Nice to have

- **Daily ring (Apple Watch style):** a ring on each kid's card on the setup screen that fills as they practice toward a daily goal (for example 20 questions; a smaller goal for Pre-K), closes with a small celebration, and shows the streak next to it. Uses the practice history already saved. About 45 minutes.

---

## 10. Sources

- Georgia K-12 ELA Standards, K–2 and 3–5 (Cobb County copies of the state documents, approved May 2023): https://media.cobbk12.org/media/WWWCobb/medialib/k-2-ela-standards-2025-2026.a2bc94114216.pdf and https://media.cobbk12.org/media/WWWCobb/medialib/3-5-ela-standards-2025-2026.1b3c56114217.pdf
- Georgia K-12 Mathematics Standards: GaDOE grade-level overviews and curriculum maps (2023), and Cobb County grade-level math frameworks. Section 3b checked against the standards text, K–3 (Common Planner copies of "Georgia's K-12 Mathematics Standards, implementation SY2023-2024"): https://www.commonplanner.com/standards/georgia-172f1305/mathematics/grade-k-9edcb4e4 , .../grade-1-f89a81bc , .../grade-2-49cdbf62 , .../grade-3-a1fa7abe
- Great Minds, "Georgia's K–12 Mathematics Standards Correlation to Eureka Math² (2027)", grades 1–3 (section 3d): https://greatminds.org/hubfs/Alignment_Studies/EM2/2027/Georgia/EM2_2027_GA_G1_Alignment_Guide.pdf (and the same path with G2 and G3)
- Georgia Math standards, grades 4 and 5 (Common Planner copies): https://www.commonplanner.com/standards/georgia-172f1305/mathematics/grade-4-c36e34bf and .../grade-5-ef084e0b. Georgia ELA standards, grades 4 and 5: https://www.commonplanner.com/standards/georgia-172f1305/english-language-arts/grade-4-db1c87e2 and .../grade-5-fc4a7ab8
- Forsyth County Schools, Instructional Resources (ELA and Math K–5 resource lists, FY27): https://www.forsyth.k12.ga.us/district-services/teaching-learning/list-of-instructional-resources
- GELDS (Pre-K): https://gelds.decal.ga.gov/
- Georgia Science standards (GSE 2016), K–5 (Common Planner copies; georgiastandards.org now redirects to a sunset notice): https://www.commonplanner.com/standards/georgia-172f1305/science . Forsyth County Schools science page: https://www.forsyth.k12.ga.us/district-services/teaching-learning/academics/science
- Georgia Public Broadcasting, ELA standards overview: https://www.gpb.org/education/learn/lets-learn-ga/instructional-support/english-language-arts

---

## 11. Build prompt (paste this to start building)

```
Build "Bumbly", a web app for kids from Pre-K to 3rd grade to practice
Math and English, using Vite + React + TypeScript, set up as an installable PWA
that works offline. It must work well on a computer, a phone and an iPad (touch
targets at least 44px, an on-screen number pad instead of the phone keyboard).

Curriculum: Georgia (Forsyth County Schools). Store it as data in
src/curriculum/georgia-forsyth/ (grades -> skills -> focus lists -> generator ids)
so other curricula can be added later as data. Use Georgia's wording in hints
("make a ten", "break apart a ten"). Write all questions and stories fresh; do
not copy any publisher's material.

Setup: kid profile (name, grade), subject switch (Math / English), question
count (10, 20, 30, 40), then "Practice on screen" or "Make worksheet".

Math settings: operation (Addition, Subtraction, Mixed); level Easy (within
10/20), Medium (2-digit, within 100), Hard (3-digit, within 1,000), Impossible
(4-digit, to 10,000); make or break a ten (Off, On, Mixed); strategy (Ten frames,
Number bonds, Number line, Number blocks, Stacking, Word problems, Mix).
Generators in src/math/ are pure, seeded and unit-tested with Vitest: no
negative answers, no repeats, "On" guarantees at least one make/break a ten,
"Off" guarantees none, Hard and Impossible include breaking across zeros.

English settings: grade (Pre-K, K, 1, 2, 3) -> skill (Letters & sounds, Sound
play, Phonics & spelling, Sight words, Reading, Grammar, Vocabulary) -> focus,
following the table in PLAN.md section 4. Question types: picture choice by
sound (spoken prompt, no reading needed), build the word (sound boxes + letter
tiles), read and answer (short original passage + multiple choice), pick the
word (fill the blank / fix the sentence). "Read to me" via the Web Speech API;
letter sounds via short audio clips in public/sounds/.

Practice mode: one question at a time, a star when right, a hint after two
misses, an end screen with the score and "Practice the ones I missed".

Scratch pad in practice mode: a drawing area for working things out, with a
finger, Apple Pencil, stylus or mouse. Next to the question on iPad and
computer; a "Scratch" button opens it as a bottom sheet on phones. Two modes:
"Blank paper" and "Draw on the question" (a see-through layer over the
problem). Tools: pen, eraser, undo, clear, up to three colors. Use Pointer
Events on a <canvas> with touch-action: none; when pointerType is "pen", ignore
touch pointers on the pad (palm rejection) and use pressure for line width.
It clears on the next question, is never saved and never graded.
Worksheet mode: US Letter print pages with Name / Date / Score and an answer
key on page 2; export with window.print() and a print stylesheet.

Look ("Bright Primary" scheme): bright and friendly; Math in blue (#2457D6),
English in purple (#7A3DD1), orange (#FF9F43) for main actions, background
#EEF3FB, text #1B2540; green (#11643A on #E3F5EA) for right answers and soft
orange (#8A3B00 on #FFF1E3) for "not yet", never red; Fredoka for headings,
Nunito for body.
Build in this order: setup + profiles, math generator + tests, math
strategies, English Pre-K to 1st, English 1st to 3rd, worksheets, PWA + deploy.
```

---

## 12. Sharing and growth roadmap (approved 2026-12-07)

**Approved by the parent on 2026-12-07. Nothing in this section is built yet.** It replaces the old hosting and sync decisions (section 8, items 4 and 5). The confirmed choices are in 12j.

**Where Bumbly is going:** share with family and friends, then a school moms group, then put it in the app stores as a free app and market it on social media.

**Decided 2026-12-07:** USA only. No other countries, so money, units and spelling stay as they are.

### 12a. The stages

Share in growing circles, and build each piece just before the circle that needs it.

| Stage | What happens | What gets built | Size | Cost |
|---|---|---|---|---|
| 1. Get it online | Bumbly gets a link | Hosting (12b), home-screen install, kept out of Google, feedback wording, a state question at setup (12e) | About 1.5 sessions | $0 |
| 2. Family and friends | 5–10 families use it for 2–3 weeks. They copy feedback from the Feedback screen and text it to the parent, who pastes it into Claude | Fixes only. No new features during this stage | Fix rounds | $0 |
| 3. Base for a wider group | Ready for families we don't know well | Sync with a family code (12c), feedback that reaches the parent, a privacy page, visitor counts, a domain name (12d), a 30-second first-run setup, "Today's practice" and the auto level (12f) | About 5–6 sessions | About $12 a year (domain) |
| 4. School moms group | 20–50 Georgia families. Weekly fix rounds. Ask 12 or more families to join Google's required 14-day test | Georgia Milestones practice (12f), ready by February 2027 because the tests are in spring | Fix rounds, plus 1–2 sessions | $0 |
| 5. App stores | Bumbly as a free app on iPhone, iPad and Android (12g) | App wrapper, grown-up check on outside links, store listings, the Common Core map (12e) | About 3 sessions, plus review time | $99 a year (Apple) + $25 once (Google) |
| 6. Social media | Georgia parents first, then other states (12h) | A landing page, short screen recordings, one page per state | Ongoing | Only what is spent on ads |

**Three rules for every stage:**
- Free, with no ads, ever.
- Fixes before features during a feedback round.
- New questions are tagged by skill, never by a Georgia standard (12e).

### 12b. Hosting and home-screen install (Stage 1)

**Cloudflare Pages, free, connected to the GitHub repo.**

- It works with the private repo. It gives the site HTTPS, which voice feedback and "Copy for review" need.
- Cloudflare builds the app on its own servers, so the npm block on the home PC does not matter. Every push to `main` updates the site in about a minute.
- Build settings: build command `npm run build`, output folder `dist`, environment variable `NODE_VERSION` = `20`.
- The parent creates the Cloudflare account and connects the repo (about 10 minutes). Claude cannot create accounts.
- A "do not list" tag keeps the site out of Google until Stage 6.
- **Home-screen install:** an app icon and app settings file, so on an iPad "Share → Add to Home Screen" gives Bumbly its own icon and opens it full screen. It also works with no internet after the first visit.
- The Feedback screen wording changes from "paste it into your chat with Claude" to "send it to the person who shared Bumbly with you".

| Option looked at | Why not |
|---|---|
| Netlify or Vercel | Also free, but password protection costs extra. Cloudflare can limit the site to invited emails for free (up to 50 people) if that is ever wanted |
| GitHub Pages | Needs a paid plan for a private repo |
| The home PC (a tunnel) | The link dies when the PC sleeps or restarts, and it opens a path into the home network. Fine for one evening, not for weeks of testing |

### 12c. Progress on every device: sync with a family code (Stage 3)

**The idea:** Bumbly gives the family a code such as `BEE-7K4Q-92XM`. On a new device a grown-up types the code once. From then on, kids, settings and progress are the same on every device.

- **No accounts and no emails.** The only personal thing stored online is the profile names the family chooses. Nicknames are fine.
- **Where it lives:** a small sync service in the same Cloudflare project as the site (Pages Functions), with a free Cloudflare database (D1). The code itself is stored scrambled (hashed), and wrong guesses are rate-limited.
- **What syncs:** kid profiles and settings (`bumbly:v1`), practice history (`bumbly:history:v1`), Spelling and Python progress (`bumbly:spelling:v1`, `bumbly:python:v1`), Smart & Safe progress (`bumbly:start:v1`, `bumbly:ai:v1`, and later `bumbly:online:v1`, `bumbly:gamesafe:v1`), and any per-kid progress added later. **What stays on the device:** the chosen voice (`bumbly:voice:v1`), because voices differ by device.
- **Offline still works.** Progress saves on the device first and uploads when there is internet.
- **Two devices at once is fine.** History from both is combined, never overwritten. For a kid's settings, the newest change wins. For Spelling and Python lessons, the best result for each lesson is kept.
- **A family that never turns sync on** keeps working exactly as today, on one device.
- **The trade-off:** anyone with the code can see that family's progress. Treat it like a Wi-Fi password. A "Get a new code" button replaces a code that got out.
- **Setup for the parent:** create the free database in the Cloudflare dashboard and link it to the project (a few clicks, with a walk-through).
- **Testing:** it has to be tested on the hosted site, because the home PC cannot download Cloudflare's local tools.

| Option looked at | Why not now |
|---|---|
| Sign-in with email or Google (Firebase, Supabase) | More setup, and it stores parents' emails. Decide again at Stage 5 if many families are using Bumbly |
| Export and import a backup file | Manual. Worth adding later as a safety net, not as sync |

### 12d. What else a wider group needs (Stage 3)

- **Feedback that reaches the parent.** A Send button on the Feedback screen saves the note online (same database as sync). A private page, open only to the parent, lists all notes and has "Copy for review". Copy-and-text does not work for 30 or more families.
- **A privacy page** in plain words: what is stored (nicknames and scores), that nothing is sold, and that there are no ads or trackers. Have it checked before the app stores.
- **Visitor counts:** Cloudflare's free counter, which uses no cookies, to see how many families really use Bumbly. Website only, not inside the store apps.
- **A domain name,** about $12 a year, so the link looks trustworthy.
- **A 30-second first-run setup:** name, grade, state, go. A new family should not need the full settings screen to start.

### 12e. Other US states

**Two layers.** Bumbly is already built close to this.

1. **Skill library, the same everywhere.** Every question type is a skill, such as "add within 20" or "tell time to 5 minutes".
2. **Curriculum map, one small data folder per group of states.** It says which skills belong in which grade, in what order, and with which standard codes. Georgia's is `src/curriculum/georgia-forsyth/`.

| Map | Covers | When |
|---|---|---|
| Georgia | Georgia | Built |
| Common Core | About 40 states, including California | Stage 5, or sooner if a family outside Georgia needs it |
| Texas, Florida, Virginia | One each; they have their own standards | Only when families from those states show up. Until then they get the Common Core map, labelled "close match for Texas" |

- **Setup asks "Which state is your school in?"** Georgia gets the Georgia map. Other states get the Common Core map under their state's name.
- **What the map changes:** which skills show in each grade, their order, and the standard codes on the Progress page. Practice, games and worksheets stay the same.
- **State tests (grades 3–5):** one shared test-practice mode, named per state: Milestones in Georgia, CAASPP in California, STAAR in Texas.
- **Science:** one general map based on the national science standards most states follow. Georgia-only topics, such as Georgia's regions, show only in Georgia.
- **Spelling, Python and games** are the same everywhere.
- **Stage 1 does the small part:** the state question, and hiding Georgia-only items for other states. Until the Common Core map is built, other states see Georgia's skills with the label "close match".
- **Rule:** new questions are tagged by skill, never by a Georgia standard. Standard codes live only in the map files.

### 12f. What to add to the app (from the competitor check, 2026-12-07)

| App | Price | Does well | Parents complain about |
|---|---|---|---|
| Khan Academy Kids | Free, no ads | Ages 2–8, characters, books | Stops around 2nd grade |
| Zearn | Free for families | K–5 math built on Eureka Math, with lessons. **The closest rival for math** | Math only; a parent has to set up a "class" |
| IXL | About $9.95 a month per subject | Huge skill list, a diagnostic, matched to state standards | A score that drops on a miss; stressed kids |
| Prodigy | Free, or $9.95–$14.95 a month | Kids love the battle game | Constant membership offers; more game than math |
| SplashLearn | About $8–12 a month | Math and reading games, Pre-K–5 | Paywall |
| ABCmouse | $14.99 a month | A guided path, ages 2–8 | Price; little past 2nd grade |
| Duolingo ABC | Free | Short reading lessons | Reading only |

Prices come from third-party pages, not the vendors' own sites.

**Where Bumbly already wins:** free with no ads or upsells; no punishing scores; five subjects, worksheets and games in one place from Pre-K to 5th; it matches the local classroom; no account needed.

**What to add, in order:**

| # | Addition | What it is | Size | Stage |
|---|---|---|---|---|
| 1 | "Today's practice" | One tap gives about 10 minutes: one new skill plus questions the child missed lately. Today a grown-up has to pick the topic, focus and level in Math and English; the other apps pick for the child | 1–2 sessions | 3 |
| 2 | Auto level | A short "find my level" check, then the level moves up or down quietly with the child's results | 1–2 sessions | 3 |
| 3 | Georgia Milestones practice (grades 3–5) | Test-style sets. The free official practice site is clunky and the friendlier ones are paid | 1–2 sessions | 4, by February 2027 |
| 4 | "Show me how" | A short worked example before a math topic, like the rule intros in Spelling | About 1 session per batch of topics | 4 |
| 5 | Weekly summary in plain words | "Strong at telling time. Practice next: subtraction with regrouping." Misses grouped by standard (already in section 9) | 1 session | 4 |
| 6 | Daily ring and a sticker collection | The ring is already in section 9, Nice to have. Keep rewards light | About 1 session | 4 |
| 7 | 30-second first-run setup | Name, grade, state, go (12d) | Half a session | 3 |

**Not adding:** an AI chat tutor (it costs money per use and brings privacy and kids' store problems), leaderboards between families, chat, ads.

Sources for this check: Outschool, "Best educational apps for kids in 2026" (https://outschool.com/articles/best-educational-apps-for-kids); Common Sense Media parent reviews of Prodigy (https://www.commonsensemedia.org/app-reviews/prodigy-kids-math-game/user-reviews/adult) and IXL (https://commonsensemedia.org/website-reviews/ixl); Zearn family support (https://about.zearn.org/math-resources/family-support); Georgia Experience Online (https://gaexperienceonline.com/); ASCD, "9 features of great educational apps" (https://www.ascd.org/blogs/9-features-of-great-educational-apps); price pages: https://recurdash.com/subscription-pricing/ixl , https://brighterly.com/blog/ixl-vs-prodigy/ , https://brighterly.com/blog/splashlearn-cost

### 12g. App stores (Stage 5)

| | Apple App Store | Google Play |
|---|---|---|
| Developer account | $99 a year; the app is removed if the fee stops | $25 once |
| Building the app | Needs a Mac. Use a cloud build service (Codemagic has a free tier) | Works from the cloud build too |
| Before going public | Review, usually 1–3 days | A closed test with at least 12 testers for 14 days (new personal accounts) |

The parent's legal name shows as the developer on both stores, unless a business is set up.

1. Wrap the web app with Capacitor. The app's files are bundled inside, so it works offline. Apple rejects apps that only show a website.
2. Kids' app rules: a grown-up check before any link that leaves the app (such as "Open Bumbly in Edge") and before entering a family code; no ads; no outside tracking; a privacy page.
3. Check what may not work inside an app: voice typing in Feedback may need a fallback. Read-aloud should work.
4. Store listing: icon, screenshots, description, age rating.
5. Decide then whether the family code is still enough or parents need sign-in.

### 12h. Marketing (Stage 6)

- **Georgia parents first,** because the Georgia map is the finished one. Other states after the Common Core map.
- Short screen recordings of the games. Show the app, not the kids' faces or names.
- Say "follows Georgia standards". Never "Forsyth approved", and no school or district logos.
- **Search:** free printable worksheets by grade and topic, "Georgia Milestones practice", "Eureka Math practice grade 2", and one page per state ("Free 2nd grade math practice for Texas").
- Before paying for ads, check that nobody else holds the "Bumbly" trademark for apps.
- The "do not list" tag from Stage 1 comes off here.

### 12i. Costs

| When | Cost |
|---|---|
| Stages 1–2 | $0 |
| Stages 3–4 | About $12 a year (domain) |
| Stage 5 | $99 a year (Apple) + $25 once (Google) |
| Stage 6 | Only what is spent on ads |

Cloudflare's free plan is enough for thousands of families.

### 12j. Confirmed 2026-12-07 (the choice in brackets)

1. Hosting [Cloudflare Pages, connected to the GitHub repo].
2. Sync [family code, no accounts, until Stage 5].
3. Order of the stages [as in 12a: online → family and friends → base → moms group → stores → social media].
4. "Today's practice" and the auto level [build in Stage 3, before the moms group].
5. Georgia Milestones practice [yes, ready by February 2027].
6. Science parts not yet finished [carry on; other new features wait for Stage 2 feedback].
7. Limit the site to invited emails during Stages 1–2 [no; an unlisted link is enough].
8. Domain name [buy at Stage 3; name to be chosen].
