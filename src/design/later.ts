// How Apps Work: levels 7 to 11 (PLAN.md section 7c).
// Wait in line, Keep it safe, When things break, Famous setups, You design it.

import { randInt, type Rng } from '../math/random';
import { KIDS, SITES, number, type Unit } from './bits';
import { BEETUBE, CHAT, HOMEWORK, JOKES, LEMONADE, LIBRARY, PETS, QUIZ, SNOW, SPELLING, designOf } from './designs';
import { PARTS, diagram, hide, match, matchParts, order, pick, pickOne, pickPart, pickSome, teach, type Maker, type NodeSpec, type PartId, type Table } from './exercises';

const jobs = (ids: PartId[], by: 'job' | 'like'): Maker => (rng) => matchParts(rng, ids, by);

// ---------- Level 7: Wait in line ----------

const Q_NODES: NodeSpec[] = [
  ['d', 'device', 10, 50, 'Your device'],
  ['s', 'server', 36, 50],
  ['q', 'queue', 62, 50],
  ['w1', 'worker', 88, 24, 'Worker 1'],
  ['w2', 'worker', 88, 76, 'Worker 2'],
];
const Q_LINKS = ['d-s', 's-q', 'q-w1', 'q-w2'];
const Q_PUT = diagram(Q_NODES, Q_LINKS, [
  ['d', 's', 'You upload a video. Making it ready to watch is a slow job.'],
  ['s', 'q', 'The server writes a ticket and puts it in the queue.'],
  ['q', 's', 'The queue holds the ticket safely.'],
  ['s', 'd', 'The server replies right away: got it! Processing…'],
]);
const Q_WORK = diagram(Q_NODES, Q_LINKS, [
  ['q', 'w1', 'Worker 1 is free. It takes the ticket at the front of the line.'],
  ['w1', 'q', 'When the job is done, it comes back for the next ticket.'],
  ['q', 'w2', 'Worker 2 takes tickets too.'],
  ['w2', 'q', 'More workers, shorter wait.'],
]);
const Q_BREAK = diagram(Q_NODES, Q_LINKS, [
  ['q', 'w1', 'Worker 1 takes a ticket… and breaks in the middle!'],
  ['w1', 'q', 'The ticket goes back in the queue.'],
  ['q', 'w2', 'Worker 2 takes it and finishes the job. Nothing is lost.'],
]);

const SLOW_JOBS = ['making a long video ready to watch', 'sending an email to 500 families', 'making small copies of 100 photos', 'turning a whole book into a sound file'];
const FAST_JOBS = ['showing your name', 'looking up one score', 'saying which level you are on', 'checking one password'];

const slowJob: Maker = (rng) =>
  pick(rng, 'Which job is slow enough to put in a queue?', cap(pickOne(rng, SLOW_JOBS)), FAST_JOBS.map(cap), { why: 'Slow jobs wait in the queue. Quick ones are answered right away.' });

const fastJob: Maker = (rng) =>
  pick(rng, 'Which job is quick, so it does not need a queue?', cap(pickOne(rng, FAST_JOBS)), SLOW_JOBS.map(cap), { why: 'A quick job is done before you notice.' });

const queueLike: Maker = (rng) =>
  pick(rng, 'A queue is most like…', 'Order tickets on a rail: the first one in is the first one out', ['A phone book', 'A warehouse for big boxes', 'A sealed envelope', 'A road between towns']);

const whyFastReply: Maker = (rng) =>
  pick(rng, 'You upload a video and the app says “processing…” right away. How did the server reply so fast?', 'It put the slow job in a queue to do later', ['It finished the whole job in one second', 'It threw the video away', 'It asked DNS to do the job'], {
    diagram: Q_PUT,
  });

const processing: Maker = (rng) =>
  pick(rng, 'The app says “processing…”. What is happening?', 'A slow job is waiting in the queue, or a worker is doing it', ['The app is broken', 'Your tablet is doing all the work', 'Nothing at all'], { diagram: Q_PUT });

const noQueue: Maker = (rng) =>
  pick(rng, `An app has no queue. You start a slow job: ${pickOne(rng, SLOW_JOBS)}. What happens?`, 'You wait and wait until the whole job is done', ['It is done at once', 'The job does itself', 'You get two replies'], {
    why: 'A queue lets the server reply now and do the slow job later.',
  });

/** The line of tickets, front first. */
function line(rng: Rng, n: number): Table {
  const kids = pickSome(rng, KIDS, n);
  return { head: ['Place in line', 'Ticket'], rows: kids.map((k, i) => [['1st', '2nd', '3rd', '4th'][i], `${k}'s video`]) };
}

const nextTicket: Maker = (rng) => {
  const t = line(rng, 4);
  const taken = randInt(rng, 0, 2);
  const prompt = taken === 0 ? 'A worker is free. Which ticket does it take?' : `Workers have taken ${taken === 1 ? 'the first ticket' : 'the first two tickets'}. Which ticket is next?`;
  return pick(rng, prompt, t.rows[taken][1], t.rows.map((r) => r[1]), { table: t, why: 'Tickets are taken in order, from the front of the line.' });
};

const howLong: Maker = (rng) => {
  const k = randInt(rng, 1, 3);
  const m = randInt(rng, 2, 5);
  return number(rng, `${k * m} tickets wait in the queue. ${k === 1 ? 'One worker does' : `${k} workers each do`} 1 ticket a minute. How many minutes until the queue is empty?`, m, [k * m + (k === 1 ? 2 : 0), m + 1, m - 1, k * m + 1], {
    why: k === 1 ? 'One ticket a minute.' : `${k} workers finish ${k} tickets every minute.`,
  });
};

const whatWorker: Maker = (rng) =>
  pick(rng, 'What does a worker do?', 'Takes the next ticket from the queue and does the job', ['Shares requests between servers', 'Turns names into numbers', 'Keeps copies of videos near you', 'Checks your password'], { diagram: Q_WORK });

const moreWorkers: Maker = (rng) =>
  pick(rng, 'The line of tickets keeps getting longer. What is the fix?', 'Add more workers', ['Add a bigger screen', 'Throw the tickets away', 'Turn the queue off'], { why: 'More workers finish more tickets each minute.' });

const queueOrder: Maker = (rng) =>
  order(rng, 'You upload a video. Put the steps in order.', ['You upload a video', 'The server puts a ticket in the queue', 'The server replies: processing…', 'A worker takes the ticket and makes the video ready', 'The app says: your video is ready!'], {
    diagram: Q_WORK,
  });

const workerBreaks: Maker = (rng) =>
  pick(rng, 'A worker breaks in the middle of a job. What happens to the ticket?', 'It goes back in the queue, and another worker takes it', ['It is lost for ever', 'The whole app stops', 'You have to upload again, every time'], { diagram: Q_BREAK });

const rush: Maker = (rng) => {
  const a = randInt(rng, 3, 9);
  const b = randInt(rng, 2, 6);
  const c = randInt(rng, 1, a);
  return number(rng, `A queue has ${a} tickets. ${b} more arrive, and the workers finish ${c}. How many tickets are waiting now?`, a + b - c, [a + b, a - c, a + b + c, a + b - c + 1], { why: `${a} + ${b} − ${c} = ${a + b - c}.` });
};

const queueMissing: Maker = (rng) =>
  pickPart(rng, 'Slow jobs make everyone wait for a reply. Which part is missing?', 'queue', ['cache', 'dns', 'cdn', 'balancer'], { diagram: hide(Q_WORK, 'q'), why: 'A queue holds slow jobs for later.' });

const nowOrLater: Maker = (rng) =>
  rng() < 0.5
    ? pickPart(rng, 'Which part holds jobs to do later?', 'queue', ['balancer', 'cache', 'dns'], { why: 'A load balancer shares requests right now. A queue keeps jobs for later.' })
    : pickPart(rng, 'Which part shares requests between servers right now?', 'balancer', ['queue', 'worker', 'cache'], { why: 'A queue keeps jobs for later. A load balancer shares requests right now.' });

const waitInLine: Unit = {
  id: 'queue',
  emoji: '🎟️',
  title: 'Wait in line',
  about: 'What does “processing…” mean?',
  color: '#9C2FB0',
  lessons: [
    {
      id: 'queue-1',
      title: 'Slow jobs',
      teach: [
        () =>
          teach('Processing…', 'You upload a video to YouTube and it says “processing…”. Some jobs are slow. Making a video ready to watch can take minutes. The server does not make you wait. It writes a ticket, puts it in a queue, and replies right away.', {
            diagram: Q_PUT,
          }),
      ],
      makers: [slowJob, queueLike, whyFastReply, fastJob, processing, noQueue],
    },
    {
      id: 'queue-2',
      title: 'Workers',
      teach: [
        () =>
          teach('Cooks and tickets', 'Workers are computers that do the slow jobs. A worker takes the ticket at the front of the queue, does the job, and comes back for the next one. It is like cooks taking order tickets off a rail.', {
            diagram: Q_WORK,
          }),
      ],
      makers: [nextTicket, whatWorker, howLong, moreWorkers, queueOrder, jobs(['queue', 'worker', 'balancer', 'cache'], 'like')],
    },
    {
      id: 'queue-3',
      title: 'Nothing gets lost',
      teach: [() => teach('The ticket goes back', 'A queue also keeps jobs safe. If a worker breaks in the middle, the ticket goes back in the queue and another worker takes it.', { diagram: Q_BREAK })],
      makers: [workerBreaks, rush, queueMissing, nowOrLater, jobs(['queue', 'worker', 'balancer', 'cache', 'cdn'], 'job'), nextTicket, designOf(SNOW)],
    },
  ],
};

// ---------- Level 8: Keep it safe ----------

const LOGIN = diagram(
  [
    ['d', 'device', 10, 50, 'Your device'],
    ['s', 'server', 46, 50],
    ['g', 'login', 86, 22],
    ['b', 'database', 86, 78],
  ],
  ['d-s', 's-g', 's-b'],
  [
    ['d', 's', 'You type your name and your password.'],
    ['s', 'g', 'The server asks login: is this really you?'],
    ['g', 's', 'Login checks the password and says yes.'],
    ['s', 'd', 'The server gives your device a pass. Now the app knows it is you.'],
  ],
);

const LOCK = diagram(
  [
    ['d', 'device', 12, 50, 'Your device'],
    ['k', 'lock', 50, 50, 'The lock'],
    ['s', 'server', 88, 50],
  ],
  ['d-k', 'k-s'],
  [
    ['d', 'k', 'Before your message leaves, the lock scrambles it.'],
    ['k', 's', 'On the way, anyone peeking sees only nonsense.'],
    ['s', 'k', 'The server unscrambles it, and scrambles its reply the same way.'],
    ['k', 'd', 'Only your device can read the reply.'],
  ],
);

const whyLogin: Maker = (rng) =>
  pick(rng, 'Why does an app ask you to sign in?', "So it knows who you are and shows your things, not someone else's", ['To make the screen brighter', 'To make videos start faster', 'To use up the battery'], { diagram: LOGIN });

const strongPassword: Maker = (rng) =>
  pick(rng, 'Which is the strongest password?', pickOne(rng, ['purple-tiger-bakes-42', 'Rainy7!Kite-Lamp', 'moose-91-sunny-boat', 'Tall*Frog8-Window']), ['1234', 'password', 'abc', pickOne(rng, KIDS).toLowerCase()], {
    why: 'A long password that nobody could guess is the strongest.',
  });

const whoKnows: Maker = (rng) =>
  pick(rng, 'Who should know your password?', 'Only you and a grown-up at home', ['Your whole class', 'Anyone who asks nicely', 'Someone online who says they work for the game'], {
    why: 'A real app never asks you to tell anyone your password.',
  });

const loginLike: Maker = (rng) => pick(rng, 'Login is most like…', 'A key that opens only your locker', ['A road between towns', 'A warehouse for big boxes', 'Snacks on your desk', 'A greeter at the door']);

const wrongPassword: Maker = (rng) => {
  const kid = pickOne(rng, KIDS);
  return pick(rng, `Someone types ${kid}'s name with the wrong password. What does the server do?`, `Says no, and shows nothing of ${kid}'s`, [`Shows ${kid}'s things anyway`, 'Gives three guesses, then lets them in', `Deletes everything ${kid} has`], {
    why: 'Wrong password, no pass.',
  });
};

const loginOrder: Maker = (rng) =>
  order(rng, 'You sign in. Put the steps in order.', ['You type your name and password', 'Your device sends them to the server', 'Login checks the password', 'The server gives your device a pass', 'The app shows your things'], { diagram: LOGIN });

const WORDS = ['CAT', 'DOG', 'BEE', 'SUN', 'HAT', 'PIG', 'BUS', 'MAP', 'FOX', 'JAM'];
const shift = (w: string, n: number) => [...w].map((c) => String.fromCharCode(65 + ((c.charCodeAt(0) - 65 + n + 26) % 26))).join('');
const flip = (w: string) => [...w].reverse().join('');

const scramble: Maker = (rng) => {
  const w = pickOne(rng, WORDS);
  const n = randInt(rng, 1, 2);
  return pick(rng, `This lock scrambles a message by moving every letter ${n} forward in the alphabet, so A becomes ${shift('A', n)}. What does ${w} become?`, shift(w, n), [shift(w, -n), flip(w), shift(w, n + 1), w], {
    why: 'A real lock uses much harder math, but the idea is the same.',
  });
};

const unscramble: Maker = (rng) => {
  const w = pickOne(rng, WORDS);
  const n = randInt(rng, 1, 2);
  return pick(rng, `A scrambled message arrives: ${shift(w, n)}. The lock moved every letter ${n} forward. What was the real message?`, w, [shift(w, 2 * n), flip(w), shift(w, -1), flip(shift(w, n))], {
    why: `Move every letter ${n} back.`,
  });
};

const lockLike: Maker = (rng) =>
  pick(rng, 'A message sent with the lock is like…', 'A letter in a sealed envelope', ['A postcard anyone can read', 'A poster on the wall', 'A shout across the playground'], { diagram: LOCK });

const spotLock: Maker = (rng) => {
  const site = pickOne(rng, SITES);
  return pick(rng, 'Which address uses the lock?', `https://${site}`, [`http://${site}`, `htp://${site}`, `open://${site}`], { why: 'The s in https stands for secure. Look for the little lock next to the address.' });
};

const whoCanRead: Maker = (rng) =>
  pick(rng, 'With the lock on, who can read your message?', 'Only your device and the server', ['Everyone on the same Wi-Fi', 'Every computer on the way', 'Nobody at all, not even the server'], { diagram: LOCK });

const noLock: Maker = (rng) =>
  pick(rng, 'A page has no lock. What should you never type there?', pickOne(rng, ['A password', 'Your home address', "A grown-up's card number"]), ['The word “cat”', 'A math answer', 'The name of a color'], {
    why: 'With no lock, people on the way can read what you type.',
  });

const canSee: Maker = (rng) => {
  const [a, b, c, d] = pickSome(rng, KIDS, 4);
  const t: Table = {
    head: ['Thing', 'Shared with'],
    rows: [
      [`${a}'s beach photo`, 'Everyone'],
      [`${b}'s diary`, `Only ${b}`],
      [`${c}'s party photo`, `${c} and ${d}`],
    ],
  };
  const [who, row, ok] = pickOne(rng, [
    [d, 0, true],
    [a, 1, false],
    [b, 1, true],
    [d, 2, true],
    [a, 2, false],
    [c, 1, false],
  ] as const);
  return pick(rng, `${who} is signed in and asks to see ${t.rows[row][0]}. What does the server do?`, ok ? 'Shows it' : 'Says no', [ok ? 'Says no' : 'Shows it', 'Deletes it', 'Shows it to the whole world'], {
    table: t,
    why: ok ? `It is shared with ${who}.` : `It is not shared with ${who}.`,
  });
};

const serverChecks: Maker = (rng) =>
  pick(rng, 'Who checks if you are allowed to see something?', 'The server, on every request', ['Your device, once a year', 'Nobody', 'The Wi-Fi'], { why: 'The server checks every time. It never just trusts the device.' });

const thePass: Maker = (rng) =>
  pick(rng, 'After you sign in, how does the server know the next request is from you?', 'Your device shows its pass with every request', ['You type your password before every tap', 'The server guesses', 'It remembers your face'], { diagram: LOGIN });

const SAFE_JOBS: [string, string][] = [
  ['🔑 Login', 'Checks who you are'],
  ['🔒 Lock', 'Scrambles messages on the way'],
  ['🎫 Pass', 'Shows you are already signed in'],
  ['🙋 Sharing rules', 'Say who is allowed to see a thing'],
];
const SAFE_LIKE: [string, string][] = [
  ['🔑 Login', 'A key for your locker'],
  ['🔒 Lock', 'A sealed envelope'],
  ['🎫 Pass', 'A wristband at a water park'],
  ['No lock', 'A postcard anyone can read'],
];
const safeJobs: Maker = (rng) => match('Match each one to its job', pickSome(rng, SAFE_JOBS, 3));
const safeLike: Maker = (rng) => match('Match each one to what it is like', pickSome(rng, SAFE_LIKE, 3));

const safeFix: Maker = (rng) => {
  const [problem, fix, why] = pickOne(rng, [
    ["Anyone can open anyone's diary.", 'login', 'Login checks who you are first.'],
    ['Someone on the same Wi-Fi can read messages as they travel.', 'lock', 'The lock scrambles messages on the way.'],
    ['The app cannot tell one kid from another.', 'login', 'Login checks who you are.'],
    ['Passwords travel across the internet as plain words.', 'lock', 'The lock scrambles everything on the way.'],
  ] as const);
  return pickPart(rng, `${problem} Which part fixes it?`, fix, ['login', 'lock', 'cache', 'queue', 'cdn'], { why });
};

const keepItSafe: Unit = {
  id: 'safe',
  emoji: '🔒',
  title: 'Keep it safe',
  about: 'Signing in, and keeping secrets.',
  color: '#1F6FB5',
  lessons: [
    {
      id: 'safe-1',
      title: 'Who are you?',
      teach: [
        () =>
          teach('Signing in', 'Before an app shows your things, it must know who you are. You type your name and a password. Login checks them. Then your device gets a pass, like a wristband at a water park, and shows it with every request.', {
            diagram: LOGIN,
          }),
      ],
      makers: [whyLogin, strongPassword, loginLike, whoKnows, wrongPassword, loginOrder],
    },
    {
      id: 'safe-2',
      title: 'The lock',
      teach: [
        () =>
          teach('A sealed envelope', 'A message passes through many computers on its way. Without a lock, it is like a postcard: anyone on the way can read it. The lock scrambles the message, like a sealed envelope. You can see it in a web address: https, and a little lock.', {
            diagram: LOCK,
          }),
      ],
      makers: [lockLike, scramble, spotLock, whoCanRead, unscramble, noLock],
    },
    {
      id: 'safe-3',
      title: 'Who can see what',
      teach: [
        (rng) => {
          const [a, b] = pickSome(rng, KIDS, 2);
          return teach('Yours, and only yours', 'Being signed in does not mean you can see everything. On every request the server checks: is this person allowed to see this?', {
            table: {
              head: ['Thing', 'Shared with'],
              rows: [
                [`${a}'s beach photo`, 'Everyone'],
                [`${b}'s diary`, `Only ${b}`],
              ],
            },
          });
        },
      ],
      makers: [canSee, serverChecks, thePass, safeJobs, safeFix, safeLike, designOf(CHAT)],
    },
  ],
};

// ---------- Level 9: When things break ----------

const COPY_NODES: NodeSpec[] = [
  ['d', 'device', 10, 50, 'Your device'],
  ['s', 'server', 44, 50],
  ['b1', 'database', 86, 22, 'Main database'],
  ['b2', 'database', 86, 78, 'Copy'],
];
const COPY = diagram(COPY_NODES, ['d-s', 's-b1', 's-b2', 'b1-b2'], [
  ['s', 'b1', 'The server saves your score in the main database.'],
  ['b1', 'b2', 'Right away, the same change goes to the copy.'],
  ['b2', 's', 'One day the main database breaks. The server switches to the copy.'],
  ['s', 'd', 'Your score is still there!'],
]);

const BACKUP = diagram(
  [
    ['s', 'server', 12, 50],
    ['b', 'database', 50, 50],
    ['k', 'backup', 88, 50, 'Backup, far away'],
  ],
  ['s-b', 'b-k'],
  [
    ['s', 'b', 'All day, the server saves things in the database.'],
    ['b', 'k', 'Every night, a backup is made and kept far away.'],
    ['k', 'b', 'One day the data is lost. The backup is copied back.'],
    ['b', 's', 'The app has its data again.'],
  ],
);

const weakSpot: Maker = (rng) => {
  const parts = pickSome(rng, ['server', 'database', 'balancer', 'storage', 'worker'] as PartId[], 3);
  const one = randInt(rng, 0, 2);
  const t: Table = { head: ['Part', 'How many'], rows: parts.map((p, i) => [`${PARTS[p].emoji} ${PARTS[p].name}`, String(i === one ? 1 : randInt(rng, 2, 4))]) };
  return pickPart(rng, 'If one part breaks and there is no spare, the whole app stops. Which part is the single weak spot here?', parts[one], parts, { table: t, why: 'There is only one of it, so it has no spare.' });
};

const whatIsWeakSpot: Maker = (rng) =>
  pick(rng, 'What is a single weak spot?', 'A part with no spare: if it breaks, everything stops', ['A part that is very slow', 'A part that costs a lot', 'A part nobody uses'], { why: 'Good designs have a spare for every part.' });

const copyTakesOver: Maker = (rng) =>
  pick(rng, 'The main database breaks. It has a copy. What happens?', 'The server switches to the copy, and the app keeps going', ['Every score is lost', 'The app stops until someone buys a new database', 'The devices remember everything instead'], { diagram: COPY });

const stillWork: Maker = (rng) => {
  const n = randInt(rng, 3, 8);
  const k = randInt(rng, 1, n - 2);
  return number(rng, `An app has ${n} servers. ${k === 1 ? '1 of them breaks' : `${k} of them break`}. How many still work?`, n - k, [n, k, n - k + 1, n - k - 1], {
    why: `${n} − ${k} = ${n - k}. The load balancer sends requests to those.`,
  });
};

const copyLike: Maker = (rng) =>
  pick(rng, 'A copy of the database is most like…', 'A second notebook with the same notes, always kept up to date', ['A greeter at the door', 'A road between towns', 'An order ticket', 'A wristband']);

const whenCopied: Maker = (rng) =>
  pick(rng, 'When does a change reach the copy of the database?', 'Right away, every time something is saved', ['Once a year', 'Only when the main database breaks', 'Never'], { diagram: COPY, why: 'That is how the copy is ready to take over at any moment.' });

const afterBackup: Maker = (rng) => {
  const kid = pickOne(rng, KIDS);
  const a = randInt(rng, 2, 9) * 10;
  const b = randInt(rng, 1, 9) * 5;
  return number(rng, `${kid} had ${a} points when last night's backup was made. Today ${kid} earned ${b} more. Then everything was lost, and the app went back to the backup. How many points does ${kid} have?`, a, [a + b, b, 0, a - b], {
    why: 'A backup only knows what was saved before it was made.',
  });
};

const backupLike: Maker = (rng) =>
  pick(rng, 'A backup is most like…', "A spare of your homework, kept at Grandma's house", ['A phone book', 'A sealed envelope', 'Snacks on your desk', 'A greeter at the door']);

const whereBackup: Maker = (rng) =>
  pick(rng, 'Where is the best place to keep a backup?', 'Far away from the main database', ['On the same computer as the database', 'Nowhere: backups are not needed', 'On a sticky note'], {
    diagram: BACKUP,
    why: 'If a fire or a flood hits one place, the spare is safe in another.',
  });

const howOften: Maker = (rng) =>
  pick(rng, 'App A makes a backup every night. App B makes one once a year. Both crash today. Which loses less?', 'App A: at most one day is lost', ['App B: at most one day is lost', 'They lose the same', 'Neither loses anything'], {
    why: 'The newer the backup, the less is lost.',
  });

const copyOrBackup: Maker = (rng) =>
  pickPart(rng, 'A kid deletes all their photos by mistake. The copy of the database deletes them too, right away. What can bring them back?', 'backup', ['cache', 'balancer', 'dns', 'queue'], {
    why: 'A copy follows every change, even a mistake. A backup is from before the mistake.',
  });

const backupOrder: Maker = (rng) =>
  order(rng, 'A backup saves the day. Put the steps in order.', ['Every night, a backup is made', 'The backup is kept far away', 'One day the database is lost', 'The backup is copied back', 'The app works again'], { diagram: BACKUP });

const SAVES: [string, string][] = [
  ['One server', 'The other servers'],
  ['The main database', 'Its copy'],
  ['One worker', 'The other workers, and the ticket back in the queue'],
  ['The whole building', 'The backup, far away'],
];

const whatSaves: Maker = (rng) => {
  const [broken, saver] = pickOne(rng, SAVES);
  return pick(rng, `${broken} breaks. What saves the day?`, saver, SAVES.map((s) => s[1]));
};

const breakFix: Maker = (rng) => {
  const [problem, fix] = pickOne(rng, [
    ['Everything was lost in a flood, and there was no spare anywhere.', 'backup'],
    ['A worker broke and its job was never done.', 'queue'],
    ['One server broke, and requests kept going to it.', 'balancer'],
    ['A kid deleted their story by mistake and wants it back.', 'backup'],
  ] as const);
  return pickPart(rng, `${problem} Which part would have helped?`, fix, ['backup', 'queue', 'balancer', 'cdn', 'dns'], { why: `${PARTS[fix].name}: ${PARTS[fix].job.charAt(0).toLowerCase()}${PARTS[fix].job.slice(1)}.` });
};

const whenThingsBreak: Unit = {
  id: 'break',
  emoji: '🛠️',
  title: 'When things break',
  about: 'A part stops, and the app carries on.',
  color: '#B0382B',
  lessons: [
    {
      id: 'break-1',
      title: 'Copies',
      teach: [
        () =>
          teach('A spare for the database', 'Computers break. It happens every day. You saw that with many servers, the others carry on. The database can have a spare too: a copy that gets every change right away. If the main one breaks, the copy takes over.', {
            diagram: COPY,
          }),
      ],
      makers: [copyTakesOver, weakSpot, copyLike, stillWork, whatIsWeakSpot, whenCopied],
    },
    {
      id: 'break-2',
      title: 'Backups',
      teach: [
        () =>
          teach('A spare kept far away', 'A backup is a spare of everything, made every so often and kept far away. If something is deleted by mistake, or a whole building is lost, the app gets its data back from the backup.', { diagram: BACKUP }),
      ],
      makers: [backupLike, afterBackup, whereBackup, howOften, copyOrBackup, backupOrder],
    },
    {
      id: 'break-3',
      title: 'No weak spots',
      teach: [
        () =>
          teach('A spare for everything', 'A good design has no single weak spot. For each part, ask: what if this breaks?', {
            table: { head: ['If this breaks…', 'this saves the day'], rows: SAVES },
          }),
      ],
      makers: [whatSaves, weakSpot, breakFix, afterBackup, jobs(['backup', 'balancer', 'queue', 'database', 'cache'], 'job'), jobs(['backup', 'login', 'lock', 'queue', 'worker'], 'like'), designOf(HOMEWORK)],
    },
  ],
};

// ---------- Level 10: Famous setups ----------

const VIDEO = diagram(
  [
    ['d', 'device', 10, 50, 'You'],
    ['l', 'balancer', 34, 22],
    ['s', 'server', 60, 22, 'Servers'],
    ['b', 'database', 88, 22],
    ['c', 'cdn', 34, 80, 'CDN copy near you'],
    ['f', 'storage', 88, 80],
  ],
  ['d-l', 'l-s', 's-b', 'd-c', 'c-f'],
  [
    ['d', 'l', 'You tap a show. The request goes to the load balancer.'],
    ['l', 's', 'It picks a free server.'],
    ['s', 'b', 'The server asks the database: where is this show?'],
    ['b', 's', 'The database answers.'],
    ['s', 'l', 'The server replies: get the video from the copy near you.'],
    ['l', 'd', 'Your device gets the reply.'],
    ['d', 'c', 'Your device asks the CDN, and the show plays.'],
  ],
);

const CHAT_APP = diagram(
  [
    ['d1', 'device', 10, 24, 'You'],
    ['d2', 'device', 10, 76, 'Your friend'],
    ['k', 'lock', 36, 50],
    ['s', 'server', 62, 50],
    ['g', 'login', 88, 22],
    ['b', 'database', 88, 78],
  ],
  ['d1-k', 'd2-k', 'k-s', 's-g', 's-b'],
  [
    ['d1', 'k', 'You send: hi! The lock scrambles it.'],
    ['k', 's', 'The message reaches the server.'],
    ['s', 'b', 'The server saves it, so you can read it tomorrow.'],
    ['b', 's', 'Then the server passes it on.'],
    ['s', 'k', 'It is scrambled again for the trip.'],
    ['k', 'd2', 'Your friend sees: hi!'],
  ],
);

const GAME = diagram(
  [
    ['d1', 'device', 10, 24, 'You'],
    ['d2', 'device', 10, 76, 'Other players'],
    ['s', 'server', 48, 50, 'Game server'],
    ['c', 'cache', 86, 22, 'Top ten'],
    ['b', 'database', 86, 78],
  ],
  ['d1-s', 'd2-s', 's-c', 's-b'],
  [
    ['d1', 's', 'You jump. Your device tells the game server.'],
    ['s', 'd2', 'The server tells the other players, many times each second.'],
    ['d2', 's', 'The round ends.'],
    ['s', 'b', 'The scores are saved in the database.'],
    ['b', 's', 'The top ten is worked out…'],
    ['s', 'c', '…and kept in the cache, because everyone looks at it.'],
  ],
);

const SHOP = diagram(
  [
    ['d', 'device', 8, 50, 'You'],
    ['l', 'balancer', 30, 50],
    ['s', 'server', 54, 50, 'Servers'],
    ['b', 'database', 86, 18],
    ['q', 'queue', 86, 50],
    ['w', 'worker', 86, 84, 'Workers'],
  ],
  ['d-l', 'l-s', 's-b', 's-q', 'q-w'],
  [
    ['d', 'l', 'You tap Buy.'],
    ['l', 's', 'The load balancer picks a free server.'],
    ['s', 'b', 'The server saves your order in the database. It must never be lost.'],
    ['b', 's', 'Saved!'],
    ['s', 'q', 'The server puts a ticket in the queue: send a thank-you email.'],
    ['q', 'w', 'A worker sends the email a little later.'],
  ],
);

const videoOrder: Maker = (rng) =>
  order(rng, 'You tap a show in a video app. Put the steps in order.', ['You tap a show', 'The load balancer picks a free server', 'The server asks the database where the show is', 'Your device asks the CDN copy near you', 'The show plays'], { diagram: VIDEO });

const which = (rows: readonly (readonly [string, PartId])[], all: PartId[], d?: ReturnType<typeof diagram>): Maker => (rng) => {
  const [q, part] = pickOne(rng, rows);
  return pickPart(rng, q, part, all, { diagram: d ? { ...d, hops: [] } : undefined, why: `${PARTS[part].name}: ${PARTS[part].job.charAt(0).toLowerCase()}${PARTS[part].job.slice(1)}.` });
};

const videoWhich = which(
  [
    ['In a video app, which part keeps a copy of the video close to you?', 'cdn'],
    ['In a video app, which part knows the title of every show?', 'database'],
    ['In a video app, which part holds the huge video files?', 'storage'],
    ['In a video app, which part shares millions of requests between servers?', 'balancer'],
  ],
  ['cdn', 'database', 'storage', 'balancer'],
  VIDEO,
);

const videoUpload: Maker = (rng) =>
  pick(rng, 'Someone uploads a new video. Which parts make it ready to watch, a little later?', 'A queue and workers', ['DNS and the lock', 'A cache and a CDN', 'A login and a backup'], { why: 'Making a video ready is a slow job, so it waits in a queue for a worker.' });

const videoMissing: Maker = (rng) => {
  const [id, problem, part] = pickOne(rng, [
    ['c', 'In this video app, shows start slowly for people far away.', 'cdn'],
    ['l', 'In this video app, nothing shares the requests between the servers.', 'balancer'],
    ['b', 'This video app does not know the title of any show.', 'database'],
  ] as const);
  return pickPart(rng, `${problem} Which part is missing?`, part, ['cdn', 'balancer', 'database', 'queue', 'login'], { diagram: hide(VIDEO, id) });
};

const whyCdn: Maker = (rng) =>
  pick(rng, 'Why does a video app need a CDN more than a chat app does?', 'Videos are huge, so a short trip matters a lot', ['Chat messages are secret', 'Videos are never watched twice', 'A chat app has no servers'], { diagram: { ...VIDEO, hops: [] } });

const simplePicture: Maker = (rng) =>
  pick(rng, `Is this picture the whole of a real ${pickOne(rng, ['video app', 'chat app', 'shop', 'online game'])}?`, 'No. It is the simple picture. The real one has many more parts', ['Yes, every real app has exactly these parts', 'Yes, but only on Tuesdays', 'No. Real apps have no parts at all'], {
    why: 'Real apps use the same ideas, many times over.',
  });

const chatOrder: Maker = (rng) =>
  order(rng, 'You send “hi!” in a chat app. Put the steps in order.', ['You type hi! and tap Send', 'The lock scrambles the message', 'The server saves the message', 'The server passes it on to your friend', 'Your friend sees: hi!'], { diagram: CHAT_APP });

const chatWhich = which(
  [
    ['In a chat app, which part keeps old messages so you can read them tomorrow?', 'database'],
    ['In a chat app, which part keeps your messages secret as they travel?', 'lock'],
    ['In a chat app, which part checks that it is really you?', 'login'],
    ['A friend sends a photo in a chat. Which part keeps the photo file?', 'storage'],
  ],
  ['database', 'lock', 'login', 'storage', 'cdn'],
  CHAT_APP,
);

const gameWhich = which(
  [
    ['In an online game, which part remembers the high scores?', 'database'],
    ['Everyone looks at the top-ten board again and again. Which part keeps it close by?', 'cache'],
    ['A million players join. Which part shares them between the game servers?', 'balancer'],
  ],
  ['database', 'cache', 'balancer', 'queue', 'storage'],
);

const gameFast: Maker = (rng) =>
  pick(rng, 'In an online game, what matters most?', 'Very fast replies, so the game does not lag', ['Huge video files', 'Sending thank-you emails', 'A phone book of players'], { diagram: { ...GAME, hops: [] } });

const friendOffline: Maker = (rng) =>
  pick(rng, "You send a message, but your friend's phone is off. What happens?", 'The server keeps the message and delivers it when the phone is back on', ['The message is lost', 'Your phone explodes', 'The message goes to a stranger'], {
    why: 'The message is safe in the database until it can be delivered.',
  });

const gameNear: Maker = (rng) =>
  pick(rng, 'Why do online games put servers in many parts of the world?', 'A server near you means a shorter trip and less lag', ['So players can visit them', 'Because servers get lonely', 'To make the game harder'], { why: 'It is the same idea as a CDN: keep things close.' });

const shopOrder: Maker = (rng) =>
  order(rng, 'You buy a toy in an online shop. Put the steps in order.', ['You tap Buy', 'The load balancer picks a free server', 'The server saves your order in the database', 'A ticket goes in the queue: send an email', 'A worker sends the thank-you email'], { diagram: SHOP });

const shopWhich = which(
  [
    ['In an online shop, which part must never forget an order?', 'database'],
    ['In an online shop, which part keeps the photos of the toys?', 'storage'],
    ['In an online shop, which part keeps a card number secret on the way?', 'lock'],
    ['On a big sale day the shop is packed. Which part shares the visitors between servers?', 'balancer'],
    ['Sending a thousand thank-you emails is slow. Which part holds those jobs?', 'queue'],
  ],
  ['database', 'storage', 'lock', 'balancer', 'queue'],
);

const mapWhich = which(
  [
    ['Map pictures are big, and the same for everyone nearby. Which part keeps copies close to you?', 'cdn'],
    ['Thousands of people ask a map app for the same city. Which part keeps the answer ready?', 'cache'],
    ['A map app saves your favorite places. Which part remembers them?', 'database'],
  ],
  ['cdn', 'cache', 'database', 'queue', 'lock'],
);

const APP_NEEDS: [string, string][] = [
  ['A video app', 'Huge files, with copies near everyone'],
  ['A chat app', 'Tiny messages that are secret and arrive right away'],
  ['A shop', 'Orders that must never be lost'],
  ['An online game', 'Replies many times each second'],
  ['A map app', 'The same pictures for everyone nearby'],
];

const whichApp: Maker = (rng) => {
  const [app, need] = pickOne(rng, APP_NEEDS);
  return pick(rng, `Which app cares most about this: “${need}”?`, app, APP_NEEDS.map((a) => a[0]));
};

const famousMatch: Maker = (rng) => match('Match each app to what matters most', pickSome(rng, APP_NEEDS, 3));

const famousSetups: Unit = {
  id: 'famous',
  emoji: '🌟',
  title: 'Famous setups',
  about: 'The usual picture for apps you know.',
  color: '#3D6B1F',
  lessons: [
    {
      id: 'famous-1',
      title: 'A video app',
      teach: [
        () =>
          teach('The whole video app', 'Here is an app like Netflix or YouTube, start to end. You have met every part. This is the simple picture. The real one has many more parts.', {
            diagram: VIDEO,
          }),
      ],
      makers: [videoOrder, videoWhich, videoUpload, videoMissing, whyCdn, simplePicture],
    },
    {
      id: 'famous-2',
      title: 'Chat and games',
      teach: [
        () => teach('A chat app', 'A chat app sends tiny messages. They must be secret, they must arrive right away, and they must still be there tomorrow.', { diagram: CHAT_APP }),
        () => teach('An online game', 'In an online game, speed matters most. The game server tells every player what the others are doing, many times each second.', { diagram: GAME }),
      ],
      makers: [chatOrder, chatWhich, gameWhich, gameFast, friendOffline, gameNear],
    },
    {
      id: 'famous-3',
      title: 'Shops and maps',
      teach: [
        () =>
          teach('An online shop', 'A shop must never lose an order. The order is saved first. Slow jobs, like sending a thank-you email, wait in a queue.', {
            diagram: SHOP,
          }),
        () =>
          teach('Every app is different', 'Apps use the same parts, but each one cares about something different.', {
            table: { head: ['App', 'What matters most'], rows: APP_NEEDS },
          }),
      ],
      makers: [shopOrder, shopWhich, mapWhich, whichApp, famousMatch, simplePicture],
    },
  ],
};

// ---------- Level 11: You design it ----------

const NEEDS: [need: string, part: PartId][] = [
  ['remember things for tomorrow', 'database'],
  ['keep photos or videos', 'storage'],
  ['share a huge crowd between servers', 'balancer'],
  ['answer the same question fast, again and again', 'cache'],
  ['start videos fast for people far away', 'cdn'],
  ['do slow jobs a little later', 'queue'],
  ['know who you are', 'login'],
  ['keep messages secret on the way', 'lock'],
  ['get everything back after a disaster', 'backup'],
];
const NEED_PARTS = NEEDS.map((n) => n[1]);

const needToPart: Maker = (rng) => {
  const [need, part] = pickOne(rng, NEEDS);
  return pickPart(rng, `An app has to ${need}. Which part do you add?`, part, NEED_PARTS, { why: `${PARTS[part].name}: ${PARTS[part].job.charAt(0).toLowerCase()}${PARTS[part].job.slice(1)}.` });
};

const partToNeed: Maker = (rng) => {
  const [need, part] = pickOne(rng, NEEDS);
  return pick(rng, `You add ${PARTS[part].emoji} ${PARTS[part].name} to a design. What did the app need?`, `To ${need}`, NEEDS.map((n) => `To ${n[0]}`));
};

const notNeeded: Maker = (rng) => {
  const [app, crowd] = pickOne(rng, [
    ['A lemonade stand app', '20 customers a day'],
    ['A class library app', '25 kids'],
    ['A family chore chart', '5 people'],
  ]);
  return pick(rng, `${app} has ${crowd}. Which of these does it NOT need yet?`, pickOne(rng, ['A CDN with copies in every country', 'A load balancer and ten servers', 'A hundred workers']), ['A server', 'A database', 'A device to use it on'], {
    why: 'Start small. Add a part when the app needs it.',
  });
};

const designSteps: Maker = (rng) =>
  order(rng, 'How do you design an app? Put the steps in order.', ['Read what the app needs', 'Pick a part for each need', 'Draw how the parts talk', 'Test it: follow one request around', 'Ask: what if a part breaks?']);

const firstQuestion: Maker = (rng) =>
  pick(rng, 'You are asked to design a new app. What do you do first?', 'Find out what the app needs to do', ['Add every part you know', 'Buy a hundred servers', 'Pick the colors'], { why: 'The needs tell you which parts to pick.' });

interface Trade {
  app: string;
  a: [string, string, string];
  b: [string, string, string];
  better: 'A' | 'B';
  why: string;
  /** The tempting wrong reason for the other design */
  other: string;
}

const ONE_OR_TEN: Pick<Trade, 'a' | 'b'> = { a: ['1 server', 'Costs $5 a month', 'Stops if the server breaks'], b: ['10 servers and a load balancer', 'Costs $50 a month', 'Keeps going if one breaks'] };
const CACHE_OR_NOT: Pick<Trade, 'a' | 'b'> = { a: ['No cache', 'Every look asks the database', 'Nothing extra to look after'], b: ['A cache', 'Popular things come back fast', 'One more part to look after'] };

const TRADES: Trade[] = [
  { app: 'A lemonade stand app with 20 customers a day.', ...ONE_OR_TEN, better: 'A', why: 'it is simple and cheap, and 20 customers is not many', other: 'more servers are always better' },
  { app: 'A video app that the whole country uses.', ...ONE_OR_TEN, better: 'B', why: 'a huge crowd needs many servers, and the app must not stop', other: 'it is cheaper, and cheaper is always better' },
  { app: 'A class photo app. Kids open the same class photos again and again.', ...CACHE_OR_NOT, better: 'B', why: 'the same things are asked for again and again', other: 'a cache is never worth it' },
  { app: 'A diary app. Each kid reads only their own diary, once a day.', ...CACHE_OR_NOT, better: 'A', why: 'almost nothing is asked for twice, so a cache would not help', other: 'a cache makes every app faster' },
  {
    app: "A doctor's app that must never lose anything.",
    a: ['No backup', 'Costs a little less', 'If the data is lost, it is gone for good'],
    b: ['A backup every night', 'Costs a little more', 'Lost data can be brought back'],
    better: 'B',
    why: 'losing the data would be terrible, so the backup is worth it',
    other: 'backups cost money, so skip them',
  },
  {
    app: 'A bedtime story app for one small town.',
    a: ['Stories kept in one place', 'Cheap', 'Slow for people far away'],
    b: ['A CDN with copies around the world', 'Costs more', 'Fast everywhere'],
    better: 'A',
    why: 'every reader lives close by, so far-away copies would sit unused',
    other: 'copies everywhere are always better',
  },
  {
    app: 'A video upload app. Making a video ready takes 5 minutes.',
    a: ['No queue', 'You wait 5 minutes for a reply', 'Fewer parts'],
    b: ['A queue and workers', 'You get a reply right away', 'More parts to look after'],
    better: 'B',
    why: 'nobody should stare at a spinning wheel for 5 minutes',
    other: 'fewer parts always wins',
  },
];

const tradeOff: Maker = (rng) => {
  const t = pickOne(rng, TRADES);
  const worse = t.better === 'A' ? 'B' : 'A';
  return pick(rng, `${t.app} Which design is better here, and why?`, `Design ${t.better}: ${t.why}`, [`Design ${worse}: ${t.other}`, 'They are exactly the same', 'Neither one can work'], {
    table: { head: ['Design A', 'Design B'], rows: t.a.map((x, i) => [x, t.b[i]]) },
    why: 'The best design depends on what the app needs.',
  });
};

const servers = (n: number) => `${n} server${n === 1 ? '' : 's'}`;

const cheapestThatWorks: Maker = (rng) => {
  const k = randInt(rng, 2, 5);
  const visitors = k * 50 - randInt(rng, 0, 4) * 5;
  return pick(rng, `One server can handle 50 visitors at a time. An app has ${visitors} visitors at a time. Which design is the cheapest one that works?`, servers(k), [servers(k - 1), servers(k + 1), servers(k + 3)], {
    why: `${servers(k)} can handle ${k * 50}. Fewer is too few. More costs more than the app needs.`,
  });
};

const monthlyCost: Maker = (rng) => {
  const n = randInt(rng, 2, 6);
  const c = randInt(rng, 2, 9);
  const extra = randInt(rng, 1, 5) * 2;
  return pick(rng, `Each server costs $${c} a month. The database costs $${extra} a month. A design has ${n} servers and 1 database. What does it cost each month?`, `$${n * c + extra}`, [`$${n * c}`, `$${n + c + extra}`, `$${n * c + extra + c}`, `$${c + extra}`], {
    why: `${n} × $${c} = $${n * c}, and $${extra} more for the database.`,
  });
};

const simplest: Maker = (rng) =>
  pick(rng, 'Two designs both do everything the app needs. Which one should you pick?', 'The simpler one: fewer parts to pay for and to fix', ['The one with the most parts', 'The one that costs the most', 'It never matters'], {
    why: 'Every extra part costs money and is one more thing that can break.',
  });

const itDepends: Maker = (rng) =>
  pick(rng, 'Is there one design that is the best for every app?', 'No. The best design depends on what the app needs', ['Yes: always use every part', 'Yes: always use one server', 'Yes: always copy a famous app'], { why: 'A lemonade stand and a video app need very different things.' });

const youDesignIt: Unit = {
  id: 'you',
  emoji: '🏗️',
  title: 'You design it',
  about: 'Pick the parts for a brand new app.',
  color: '#5B4BD6',
  lessons: [
    {
      id: 'you-1',
      title: 'Start small',
      teach: [
        () =>
          teach('Now you are the designer', 'Choosing the parts for an app is called system design. Start with what the app needs. Then pick a part for each need. Start small: do not add a part the app does not need.', {
            table: { head: ['The app has to…', 'so add'], rows: NEEDS.slice(0, 5).map(([need, part]) => [need, `${PARTS[part].emoji} ${PARTS[part].name}`]) },
          }),
        () =>
          teach('Design it', 'In Design it, you get an app and what it needs. Tap an empty spot in the picture, then tap the part that belongs there. Then tap Test, and the bee tries your design.', {
            table: { head: ['The app has to…', 'so add'], rows: NEEDS.slice(5).map(([need, part]) => [need, `${PARTS[part].emoji} ${PARTS[part].name}`]) },
          }),
      ],
      makers: [needToPart, designOf(LEMONADE), firstQuestion, notNeeded, designOf(LIBRARY, SPELLING), partToNeed, designSteps, designOf(PETS)],
    },
    {
      id: 'you-2',
      title: 'Bigger apps',
      teach: [() => teach('More needs, more parts', 'Bigger apps have more needs: a crowd, big files, slow jobs, secrets. Read each need and ask: which part does that job?')],
      makers: [designOf(QUIZ, JOKES), needToPart, designOf(BEETUBE, SNOW), partToNeed, designOf(CHAT, HOMEWORK), notNeeded, designSteps, needToPart],
    },
    {
      id: 'you-3',
      title: 'Which is better?',
      teach: [
        () =>
          teach('It depends', 'Every part costs money, and every part is one more thing that can break. So bigger is not always better. Designers ask: which design is better for this app?', {
            table: { head: ['Design A', 'Design B'], rows: ONE_OR_TEN.a.map((x, i) => [x, ONE_OR_TEN.b[i]]) },
          }),
      ],
      makers: [tradeOff, cheapestThatWorks, simplest, monthlyCost, tradeOff, itDepends, designOf(LEMONADE, LIBRARY, SPELLING, PETS, QUIZ, JOKES, BEETUBE, SNOW, CHAT, HOMEWORK), tradeOff],
    },
  ],
};

export const LATER: Unit[] = [waitInLine, keepItSafe, whenThingsBreak, famousSetups, youDesignIt];

function cap(s: string) {
  return s[0].toUpperCase() + s.slice(1);
}
