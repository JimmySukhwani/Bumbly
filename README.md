# Bumbly 🐝

Bumbly is a practice app for kids from Pre-K to 5th grade. It covers Math, English, Spelling, Science and Coding.
It runs in the browser on a computer, phone or iPad, and can be added to an iPad's home screen to work offline.

Lessons follow the **Georgia standards** as taught in **Forsyth County Schools** (Eureka Math² for math; Heggerty, UFLI and Benchmark for reading).
Hints use the same words the kids hear in class, such as "make a ten" instead of "carry".
Bumbly writes all of its own questions, stories and pictures. Nothing is copied from those programs.

> The full plan, decisions and what's next are in [PLAN.md](PLAN.md).

---

## What's in the app

Pick a **kid** (each one has a grade and saved settings), then a **tab**:

| Tab | What kids do |
|---|---|
| **Math** | Add and subtract with 6 strategies: ten frames, number bonds, number line, blocks, stacking and word problems. There are also 20+ topics by grade: time, money, place value, shapes, fractions, measuring, graphs, multiply and divide, decimals, angles, volume and more. Includes a scratch pad that works with a finger, Apple Pencil or mouse. |
| **English** | Letters and letter sounds, sound play, phonics, sight words, reading (stories and articles written for Bumbly), grammar and vocabulary. Pre-K and K can also trace letters, words and numbers. |
| **Spelling** | A Spelling Bee path with 16 rule levels and about 530 words. Kids earn bee ranks (Egg to Queen Bee), and missed words come back later. |
| **Science** | Topics from Pre-K to 5th grade: sorting, true or false, and labelled diagrams such as the water cycle, a circuit, a cell, a food web and simple machines. |
| **Coding** | A Duolingo-style map of lessons. **Python** has 12 levels and runs in a small Python written for Bumbly. **How Apps Work** teaches system design in 11 levels, plus a "Design it" exercise. **Web pages (HTML)** has 6 levels so far (tags, titles, bold and slanted, lists, pictures, links), checked by Bumbly's own strict page reader. *Data (SQL)* is on the way. |

**Smart & Safe** (AI and online safety) is built but **hidden for now**: **First steps** for the youngest kids, and **AI Smarts** (12 levels) with Bolt, a pretend robot that uses no real AI. Its code and each kid's saved progress stay. To show the tab again, empty `HIDDEN_SUBJECTS` in `src/profiles/model.ts`.

**Everywhere:**
- **Read to me** on every question, so kids who can't read yet can play alone.
- **Games**: Bubble Pop (math, letters, science), Bee Shop (coins), Clock Catch (time) and Bee Beats (a tap-the-tiles music game).
- **Worksheets**: print any set, or save it as a PDF, with an answer key on its own page.
- **Progress**: streaks, time spent, skills, the questions missed most often, and recent sets.
- **Feedback**: kids or grown-ups type or speak a note, and tap a face after each set.
- **Voice picker**: Microsoft Edge has the most natural voices. Bumbly offers to open in Edge.
- **Home screen and offline**: "Add to Home Screen" on an iPad gives Bumbly its own icon. After the first visit it opens with no internet.

Only the levels and skills that fit a kid's grade are shown.

---

## Run it

You need Node.js 20 or later.

```powershell
npm install
npm run dev
```

Then open http://localhost:5173. It is also reachable from phones and iPads on the same Wi-Fi network.

| Command | What it does |
|---|---|
| `npm run dev` | Start the app for development (on the local network too) |
| `npm test` | Run every `src/**/*.test.ts` with Node's built-in test runner |
| `npm run typecheck` | Check the TypeScript types |
| `npm run build` | Check the types, build the app into `dist/`, then make the offline service worker |
| `npm run preview` | Serve the built app |

> Installs come only from the local npm cache, so new packages need a version that is already cached. The versions in `package.json` are pinned for that reason.

---

## Where things live

| Folder | What's in it |
|---|---|
| `src/curriculum/georgia-forsyth/` | Grades, skills and focus lists as JSON. Adding another state means adding another folder like this one. |
| `src/math/`, `src/topics/` | Math question generators, the strategy pictures and the topic practice screens |
| `src/english/`, `src/trace/` | English questions, stories and word bank, and tracing |
| `src/spelling/` | Spelling Bee path and word list |
| `src/science/` | Science question makers and diagrams |
| `src/coding/`, `src/python/`, `src/design/`, `src/html/` | Coding tab: the shared lesson engine, Python (with its interpreter in `interp/`), How Apps Work, and Web pages (with its HTML reader) |
| `src/smart/` | Smart & Safe (hidden for now) |
| `src/games/` | Bubble Pop, Bee Shop, Clock Catch and Bee Beats |
| `src/practice/`, `src/worksheet/` | Practice screens, scratch pad and printable worksheets |
| `src/progress/`, `src/feedback/`, `src/profiles/` | Progress page, feedback and kid profiles |
| `public/sounds/` | Letter-sound clips, made with `scripts/make-sounds.mjs` |
| `public/` | Also the app manifest, icons, `robots.txt` and Cloudflare `_headers` |

**Saved data:** everything stays in the browser on each device (`localStorage`, under keys that start with `bumbly:`). There are no accounts and no server yet, so each device keeps its own progress.

---

## What's next

From [PLAN.md](PLAN.md):
- Finish **Coding**: Web pages levels 7 to 12, then Data (SQL).
- **Stage 1 of sharing**: put Bumbly on Cloudflare Pages so it has a link to share. The app side (home-screen install, offline, kept out of search) is done.
- **Smart & Safe**: show it again, then add Safe Online, Game Safe, games and a grown-ups page.
- Later: progress synced across devices with a family code, more US states, and the app stores.
