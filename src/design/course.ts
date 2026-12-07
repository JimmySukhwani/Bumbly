// How Apps Work: levels 1 to 6 (PLAN.md section 7c). Levels 7 to 11 come in part C.
// Each level opens with an app a child knows, teaches a part, then practices.
// Real apps are described as "the simple picture": the real ones have many more parts.

import { buildFrom, makePath, pathInfo, type Lesson as PathLesson, type PathNode as CoursePathNode, type Unit as PathUnit } from '../coding/path';
import { randInt, shuffle, type Rng } from '../math/random';
import {
  PARTS,
  diagram,
  hide,
  match,
  matchParts,
  order,
  pick,
  pickOne,
  pickPart,
  pickSome,
  teach,
  type Diagram,
  type Exercise,
  type Maker,
  type PartId,
  type Table,
} from './exercises';

export type Lesson = PathLesson<Exercise>;
export type Unit = PathUnit<Exercise>;
export type PathNode = CoursePathNode<Exercise>;

// ---------- apps to talk about ----------

interface App {
  /** "a video app" */
  app: string;
  /** "play a show" */
  ask: string;
  /** "the show" */
  get: string;
}

const APPS: App[] = [
  { app: 'a video app', ask: 'play a show', get: 'the show' },
  { app: 'a music app', ask: 'play a song', get: 'the song' },
  { app: 'a game', ask: 'see the high scores', get: 'the high scores' },
  { app: 'a weather app', ask: "see today's weather", get: 'the weather' },
  { app: 'a map app', ask: 'find the park', get: 'the map' },
  { app: 'a library app', ask: 'find a book', get: 'the list of books' },
];

const KIDS = ['Ava', 'Leo', 'Mia', 'Sam', 'Zoe', 'Max', 'Ivy', 'Ben'];
const SITES = ['beetube.example', 'petpics.example', 'mathgame.example', 'storytime.example', 'snackshop.example', 'kidsmaps.example'];

/** A number question: the right number and some near misses. */
const number = (rng: Rng, prompt: string, right: number, wrong: number[], extra: { why?: string; table?: Table; diagram?: Diagram } = {}) =>
  pick(rng, prompt, String(right), wrong.filter((n) => n >= 0).map(String), extra);

// ---------- diagrams ----------

const TRIP = (a: App) =>
  diagram(
    [
      ['d', 'device', 14, 50, 'Your device'],
      ['s', 'server', 86, 50],
    ],
    ['d-s'],
    [
      ['d', 's', `Your device sends a request: please send ${a.get}.`],
      ['s', 'd', `The server sends a reply: here is ${a.get}.`],
    ],
  );

const MANY = diagram(
  [
    ['d1', 'device', 14, 18, 'Your tablet'],
    ['d2', 'device', 14, 50, "A friend's phone"],
    ['d3', 'device', 14, 82, "Grandma's TV"],
    ['s', 'server', 86, 50],
  ],
  ['d1-s', 'd2-s', 'd3-s'],
  [
    ['d1', 's', 'Your tablet asks for a show.'],
    ['s', 'd2', "The same server also answers your friend's phone."],
    ['d2', 's', 'One server can answer many devices.'],
    ['s', 'd3', "And Grandma's TV too."],
  ],
);

const NET = diagram(
  [
    ['d', 'device', 12, 50, 'Your device'],
    ['n', 'internet', 50, 50],
    ['s', 'server', 88, 50],
  ],
  ['d-n', 'n-s'],
  [
    ['d', 'n', 'The request leaves your home on a wire or on Wi-Fi.'],
    ['n', 's', 'The internet carries it to the server, even across the sea.'],
    ['s', 'n', 'The reply comes back the same way.'],
    ['n', 'd', 'All of that takes less than a second!'],
  ],
);

const DNS_TRIP = diagram(
  [
    ['d', 'device', 12, 66, 'Your device'],
    ['n', 'dns', 50, 20],
    ['s', 'server', 88, 66],
  ],
  ['d-n', 'd-s'],
  [
    ['d', 'n', 'Your device asks DNS: what is the number for this name?'],
    ['n', 'd', 'DNS answers with the number.'],
    ['d', 's', 'Now your device sends the request to that number.'],
    ['s', 'd', 'The server sends the page back.'],
  ],
);

const DB_NODES: Parameters<typeof diagram>[0] = [
  ['d', 'device', 12, 50, 'Your device'],
  ['s', 'server', 50, 50],
  ['b', 'database', 88, 50],
];
const DB_SAVE = diagram(DB_NODES, ['d-s', 's-b'], [
  ['d', 's', 'Your device sends your new score to the server.'],
  ['s', 'b', 'The server asks the database to save it.'],
  ['b', 's', 'The database writes it down and says: saved!'],
  ['s', 'd', 'The server replies: your score is safe.'],
]);
const DB_READ = diagram(DB_NODES, ['d-s', 's-b'], [
  ['d', 's', 'The next day, your device asks: what is my score?'],
  ['s', 'b', 'The server asks the database to look it up.'],
  ['b', 's', 'The database finds it and hands it back.'],
  ['s', 'd', 'The server replies with your score.'],
]);

const FILE_NODES: Parameters<typeof diagram>[0] = [
  ['d', 'device', 10, 50, 'Your device'],
  ['s', 'server', 46, 50],
  ['b', 'database', 86, 22],
  ['f', 'storage', 86, 78],
];
const FILES = diagram(FILE_NODES, ['d-s', 's-b', 's-f']);
const UPLOAD = diagram(FILE_NODES, ['d-s', 's-b', 's-f'], [
  ['d', 's', 'Your device sends the photo to the server.'],
  ['s', 'f', 'The server puts the big photo in file storage.'],
  ['f', 's', 'File storage says where it put the photo.'],
  ['s', 'b', 'The server saves a small note in the database: whose photo it is and where the file is.'],
  ['b', 's', 'The database says: saved!'],
  ['s', 'd', 'The server replies: your photo is shared.'],
]);
const WATCH = diagram(FILE_NODES, ['d-s', 's-b', 's-f'], [
  ['d', 's', 'You tap a show. Your device sends a request.'],
  ['s', 'b', 'The server asks the database: where is the file for this show?'],
  ['b', 's', 'The database answers with the place.'],
  ['s', 'f', 'The server gets the video from file storage.'],
  ['f', 's', 'File storage hands over the video.'],
  ['s', 'd', 'The video goes to your device and the show plays.'],
]);

const BUSY = diagram(
  [
    ['d1', 'device', 12, 14, ''],
    ['d2', 'device', 12, 38, ''],
    ['d3', 'device', 12, 62, ''],
    ['d4', 'device', 12, 86, ''],
    ['s', 'server', 86, 50, 'One server'],
  ],
  ['d1-s', 'd2-s', 'd3-s', 'd4-s'],
  [
    ['d1', 's', 'A new show comes out. Everyone taps play at once.'],
    ['s', 'd2', 'One server can only answer so many requests at a time.'],
    ['d2', 's', 'The rest have to wait… and wait.'],
  ],
);

const LB_NODES: Parameters<typeof diagram>[0] = [
  ['d1', 'device', 10, 18, ''],
  ['d2', 'device', 10, 50, ''],
  ['d3', 'device', 10, 82, ''],
  ['l', 'balancer', 46, 50],
  ['s1', 'server', 86, 18, 'Server 1'],
  ['s2', 'server', 86, 50, 'Server 2'],
  ['s3', 'server', 86, 82, 'Server 3'],
];
const LB_LINKS = ['d1-l', 'd2-l', 'd3-l', 'l-s1', 'l-s2', 'l-s3'];
const LB = diagram(LB_NODES, LB_LINKS, [
  ['d1', 'l', 'Every request goes to the load balancer first.'],
  ['l', 's1', 'It sends this one to server 1.'],
  ['s1', 'l', 'Server 1 makes the reply.'],
  ['l', 'd2', 'Now the next request comes in…'],
  ['d2', 'l', '…and the load balancer picks a server that is free.'],
  ['l', 's2', 'Server 2 gets this one. Nobody waits long.'],
]);
const LB_BROKEN = diagram(
  LB_NODES.map((n): (typeof LB_NODES)[number] => (n[0] === 's2' ? ['s2', 'server', 86, 50, 'Server 2 is broken'] : n)),
  LB_LINKS,
  [
    ['d1', 'l', 'Server 2 has stopped working.'],
    ['l', 's1', 'The load balancer notices, and sends requests only to servers 1 and 3.'],
    ['s1', 'l', 'The app keeps working.'],
    ['l', 's3', 'Server 3 helps too, until server 2 is fixed.'],
  ],
);

const CACHE_NODES: Parameters<typeof diagram>[0] = [
  ['d', 'device', 10, 50, 'Your device'],
  ['s', 'server', 44, 50],
  ['c', 'cache', 84, 20],
  ['b', 'database', 84, 80],
];
const CACHE_MISS = diagram(CACHE_NODES, ['d-s', 's-c', 's-b'], [
  ['d', 's', 'You ask for the top ten shows.'],
  ['s', 'c', 'The server looks in the cache first. It is not there yet.'],
  ['c', 's', 'So the server has to ask the database.'],
  ['s', 'b', 'The database works out the top ten. That takes a while.'],
  ['b', 's', 'The database hands back the list.'],
  ['s', 'c', 'The server keeps a copy in the cache for next time.'],
  ['c', 's', 'Now the cache has it.'],
  ['s', 'd', 'You get your list.'],
]);
const CACHE_HIT = diagram(CACHE_NODES, ['d-s', 's-c', 's-b'], [
  ['d', 's', 'A second later, a friend asks for the same top ten.'],
  ['s', 'c', 'The server looks in the cache. It is there!'],
  ['c', 's', 'The cache hands it over right away.'],
  ['s', 'd', 'A fast reply, and the database did no work at all.'],
]);

const CDN_NODES: Parameters<typeof diagram>[0] = [
  ['d', 'device', 12, 50, 'You'],
  ['c', 'cdn', 46, 50, 'A copy near you'],
  ['f', 'storage', 88, 50, 'Far-away storage'],
];
const CDN = diagram(CDN_NODES, ['d-c', 'c-f'], [
  ['f', 'c', 'Before you ask, the video is copied to places all around the world.'],
  ['c', 'd', 'When you tap play, the video comes from the copy closest to you.'],
  ['d', 'c', 'A short trip means the show starts fast.'],
]);

// ---------- Level 1: Press play ----------

const whereFrom: Maker = (rng) => {
  const a = pickOne(rng, APPS);
  return pick(rng, `You tap to ${a.ask} in ${a.app}. Where does ${a.get} come from?`, 'From a server: a computer far away', ['It was always inside your tablet', 'From the screen', 'From the battery', 'From the camera'], {
    diagram: TRIP(a),
    why: `Your device asks a server, and the server sends ${a.get}.`,
  });
};

const whichIsDevice: Maker = (rng) =>
  pick(rng, 'Which one is a device, a thing you hold or use?', pickOne(rng, ['📱 A phone', '💻 A laptop', '🎮 A game console', '📺 A smart TV', '⌚ A smart watch']), ['🖥️ A server in a building far away', '🗄️ A database', '📦 File storage', '🌍 A CDN'], {
    why: 'A device is the thing in your hands or in your room.',
  });

const kitchen: Maker = (rng) => {
  const [q, right] = pickOne(rng, [
    ['In a restaurant, the kitchen is like the…', 'Server'],
    ['In a restaurant, you (the person ordering) are like the…', 'Device'],
    ['In a restaurant, the order slip is like the…', 'Request'],
    ['In a restaurant, the plate of food coming back is like the…', 'Reply'],
  ] as const);
  return pick(rng, q, right, ['Server', 'Device', 'Request', 'Reply']);
};

const TALK: [string, string][] = [
  ['📱 Device', 'You, ordering food'],
  ['🖥️ Server', 'The kitchen'],
  ['✉️ Request', 'The order slip'],
  ['📬 Reply', 'The plate coming back'],
];
const TALK_JOBS: [string, string][] = [
  ['📱 Device', 'Shows the app and lets you tap'],
  ['🖥️ Server', 'Waits for requests and answers them'],
  ['✉️ Request', 'A message that asks for something'],
  ['📬 Reply', 'A message that answers'],
];
const restaurantMatch: Maker = (rng) => match('Match each part to the restaurant', pickSome(rng, TALK, 3));
const talkJobs: Maker = (rng) => match('Match each one to what it does', pickSome(rng, TALK_JOBS, 3));

const requestOrReply: Maker = (rng) => {
  const a = pickOne(rng, APPS);
  return rng() < 0.5
    ? pick(rng, `Your device asks the server for ${a.get}. What is that message called?`, 'A request', ['A reply', 'A server', 'A screen', 'A battery'], { why: 'A request asks for something.' })
    : pick(rng, `The server sends ${a.get} back to your device. What is that message called?`, 'A reply', ['A request', 'A device', 'A tap', 'A wire'], { why: 'A reply is the answer to a request.' });
};

const whoSends: Maker = (rng) => {
  const a = pickOne(rng, APPS);
  return rng() < 0.5
    ? pick(rng, 'Who sends the request?', 'Your device', ['The server', 'The kitchen', 'Nobody'], { diagram: TRIP(a), why: 'You tap, and your device sends the request.' })
    : pick(rng, 'Who sends the reply?', 'The server', ['Your device', 'Your finger', 'Nobody'], { diagram: TRIP(a), why: 'The server answers with a reply.' });
};

const tripOrder: Maker = (rng) => {
  const a = pickOne(rng, APPS);
  return order(rng, `You use ${a.app}. Put the steps in order.`, [`You tap to ${a.ask}`, 'Your device sends a request', `The server finds ${a.get}`, 'The server sends a reply', `You see ${a.get} on your screen`]);
};

const howManyRequests: Maker = (rng) => {
  const n = randInt(rng, 3, 9);
  return number(rng, `${n} kids tap play at the same time. How many requests reach the server?`, n, [n - 1, n + 1, 1, n * 2], { why: 'Each device sends its own request.' });
};

const serverOff: Maker = (rng) => {
  const a = pickOne(rng, APPS);
  return pick(rng, `The server for ${a.app} is turned off. You tap to ${a.ask}. What happens?`, 'No reply comes back, so it does not work', ['It works the same as always', `Your device makes ${a.get} by itself`, 'The screen gets brighter'], {
    why: 'With no server, nothing answers the request.',
  });
};

const serverJob: Maker = (rng) =>
  pick(rng, 'What does a server do all day?', 'Waits for requests and answers them', ['Sleeps until you shake it', 'Taps on screens', 'Charges your tablet', 'Takes photos'], { diagram: MANY });

const pressPlay: Unit = {
  id: 'play',
  emoji: '▶️',
  title: 'Press play',
  about: 'What happens when you tap a show?',
  color: '#C92F6E',
  lessons: [
    {
      id: 'play-1',
      title: 'Your device and the server',
      teach: [
        () =>
          teach('Where does the show come from?', 'When you tap a show on Netflix, the show is not inside your tablet. Your tablet asks a big computer far away, called a server. Tap Send and watch the bee carry the message.', {
            diagram: TRIP(APPS[0]),
          }),
        () =>
          teach('Like a restaurant', 'Think of a restaurant. You are the device: you ask for what you want. The kitchen is the server: it makes it and sends it out.', {
            table: { head: ['In an app', 'In a restaurant'], rows: TALK.map(([a, b]) => [a, b]) },
          }),
      ],
      makers: [whereFrom, whichIsDevice, kitchen, restaurantMatch],
    },
    {
      id: 'play-2',
      title: 'Request and reply',
      teach: [
        (rng) =>
          teach('Ask and answer', 'The message your device sends is called a request. It asks for something. The message the server sends back is called a reply. Apps do this again and again, all day long.', {
            diagram: TRIP(pickOne(rng, APPS)),
          }),
      ],
      makers: [requestOrReply, whoSends, tripOrder, talkJobs],
    },
    {
      id: 'play-3',
      title: 'One server, many devices',
      teach: [() => teach('Everybody asks the same server', 'A server does not belong to you. Your tablet, a friend’s phone and Grandma’s TV can all ask the same server, and it answers each one.', { diagram: MANY })],
      makers: [howManyRequests, serverOff, serverJob, tripOrder],
    },
  ],
};

// ---------- Level 2: Finding the way ----------

const whatIsInternet: Maker = (rng) =>
  pick(rng, 'What is the internet?', 'Wires and radio waves that join computers together', ['One giant computer', 'A cloud in the sky', 'An app on your phone', 'A very big screen'], { diagram: NET, why: 'The internet is the roads that messages travel on.' });

const noWifi: Maker = (rng) => {
  const a = pickOne(rng, APPS);
  return pick(rng, `The Wi-Fi is off and there is no cable. You tap to ${a.ask}. What happens?`, 'The request cannot leave your device', ['The server gets the request anyway', 'The request walks to the server', `${a.get[0].toUpperCase()}${a.get.slice(1)} arrives faster`], {
    why: 'With no internet, there is no road for the message.',
  });
};

const howTravel: Maker = (rng) =>
  pick(rng, 'How does a request get from your home to a server far away?', 'It travels over the internet', ['A person carries it', 'It stays inside your device', 'The server comes to your house'], { diagram: NET });

const roadsMatch: Maker = (rng) =>
  match(
    'Match each part to what it is like',
    pickSome(
      rng,
      [
        ['🌐 Internet', 'Roads between towns'],
        ['📱 Device', 'Your house'],
        ['🖥️ Server', 'The shop you are visiting'],
        ['✉️ Request', 'A letter you send'],
      ],
      3,
    ),
  );

/** A little phone book: three names and their numbers. */
function phoneBook(rng: Rng): Table {
  const names = pickSome(rng, SITES, 3);
  const nums = new Set<string>();
  while (nums.size < 3) nums.add(`${randInt(rng, 11, 99)}.${randInt(rng, 1, 9)}.${randInt(rng, 1, 9)}.${randInt(rng, 11, 99)}`);
  return { head: ['Name', 'Number'], rows: names.map((n, i) => [n, [...nums][i]]) };
}

const lookUp: Maker = (rng) => {
  const book = phoneBook(rng);
  const i = randInt(rng, 0, 2);
  const [name, num] = book.rows[i];
  return rng() < 0.6
    ? pick(rng, `Your device asks DNS for ${name}. Which number comes back?`, num, book.rows.map((r) => r[1]), { table: book, why: 'DNS looks up the name and gives back its number.' })
    : pick(rng, `Which name has the number ${num}?`, name, book.rows.map((r) => r[0]), { table: book });
};

const whatDns: Maker = (rng) =>
  pick(rng, 'What does DNS do?', "Turns a name into the server's number", ['Makes the screen brighter', 'Keeps your photos', 'Plays the video', 'Charges the server'], { why: 'DNS is the phone book of the internet.' });

const dnsLike: Maker = (rng) =>
  pick(rng, 'DNS is most like…', 'A phone book: look up a name, get a number', ['A kitchen that cooks food', 'A warehouse for big boxes', 'A road between towns', 'A greeter at the door']);

const whyNames: Maker = (rng) =>
  pick(rng, 'Servers have number addresses. Why do we type names?', 'Names are easier for people to remember', ['Numbers are against the rules', 'Names make videos play faster', 'Servers cannot read numbers']);

const dnsOrder: Maker = (rng) => {
  const site = pickOne(rng, SITES);
  return order(rng, `You open ${site}. Put the steps in order.`, [`You type ${site}`, 'Your device asks DNS for the number', 'DNS answers with the number', 'Your device sends a request to that number', 'The server sends the page back'], { diagram: DNS_TRIP });
};

const dnsMissing: Maker = (rng) =>
  pickPart(rng, 'People must type a long number to open this app. Which part is missing?', 'dns', ['database', 'storage', 'cache', 'balancer'], { diagram: hide(DNS_TRIP, 'n'), why: 'DNS lets people use a name.' });

const dnsFirst: Maker = (rng) =>
  pick(rng, 'You type a name. What happens first?', 'Your device asks DNS for the number', ['The server sends the page back', 'Your device sends the request to the server', 'The page shows on your screen'], { diagram: DNS_TRIP });

const dnsBroken: Maker = (rng) =>
  pick(rng, 'DNS is broken, but the servers are fine. You type a name. What happens?', 'Your device cannot find the number, so it cannot reach the server', ['Everything works the same', 'The server finds you by itself', 'The page loads twice'], {
    why: 'Without the number, your device does not know where to send the request.',
  });

const findingTheWay: Unit = {
  id: 'way',
  emoji: '🧭',
  title: 'Finding the way',
  about: 'How a message finds the right server.',
  color: '#0E7C86',
  lessons: [
    {
      id: 'way-1',
      title: 'The internet',
      teach: [() => teach('Roads for messages', 'The internet is not a cloud. It is wires under the ground and under the sea, and radio waves in the air, like Wi-Fi. They join computers all over the world, like roads join towns.', { diagram: NET })],
      makers: [whatIsInternet, noWifi, howTravel, roadsMatch],
    },
    {
      id: 'way-2',
      title: 'Names and numbers',
      teach: [
        (rng) => teach('Every server has a number', 'Every server has a number address. Numbers are hard to remember, so we use names. A name like beetube.example stands for a number.', { table: phoneBook(rng) }),
        () => teach('DNS is the phone book', 'DNS is the phone book of the internet. Your device gives it a name, and it gives back the number.', { diagram: diagram(DNS_TRIP.nodes.map((n) => [n.id, n.part, n.x, n.y, n.label]), ['d-n', 'd-s'], DNS_TRIP.hops.slice(0, 2).map((h) => [h.from, h.to, h.note])) }),
      ],
      makers: [lookUp, whatDns, dnsLike, whyNames],
    },
    {
      id: 'way-3',
      title: 'The whole trip',
      teach: [() => teach('Name, number, request, reply', 'Now put it together. First the phone book, then the trip to the server.', { diagram: DNS_TRIP })],
      makers: [dnsOrder, dnsMissing, dnsFirst, dnsBroken, lookUp],
    },
  ],
};

// ---------- Level 3: Remembering ----------

const whereKeep: Maker = (rng) =>
  pickPart(rng, 'Where does an app keep things it must remember?', 'database', ['internet', 'dns', 'device'], { diagram: DB_SAVE, why: 'A database remembers, even when the power goes off.' });

const whatToSave: Maker = (rng) =>
  pick(rng, 'Which of these should a game save in its database?', pickOne(rng, ['Your high score', 'Your player name', 'Your list of friends', 'The levels you have finished']), ['Where your finger is right now', 'The sound coming out of the speaker', 'A request while it is still travelling'], {
    why: 'A database keeps what you want back tomorrow.',
  });

const dbLike: Maker = (rng) =>
  pick(rng, 'A database is most like…', 'A filing cabinet that keeps things safe', ['A road between towns', 'A doorbell', 'A greeter at the door', 'A window']);

const jobsSoFar = (ids: PartId[], by: 'job' | 'like'): Maker => (rng) => matchParts(rng, ids, by);

const saveOrder: Maker = (rng) => {
  const n = randInt(rng, 2, 9) * 10;
  return order(rng, 'You finish a level. Put the steps in order.', [`You finish with ${n} points`, 'Your device sends the score to the server', 'The server asks the database to save it', 'The database writes it down', 'The server replies: saved!'], { diagram: DB_SAVE });
};

const readOrder: Maker = (rng) =>
  order(rng, 'The next day you open the game. Put the steps in order.', ['You open the game', 'Your device asks the server for your score', 'The server asks the database', 'The database hands back your score', 'You see your score on the screen'], { diagram: DB_READ });

const whoRemembers: Maker = (rng) =>
  pickPart(rng, 'Tomorrow you open the game again. Which part gives the server your old score?', 'database', ['dns', 'internet', 'device'], { diagram: DB_READ });

const whoTalksToDb: Maker = (rng) =>
  pick(rng, 'In this picture, who talks to the database?', 'The server', ['Your device, straight to it', 'DNS', 'Nobody'], { diagram: DB_READ, why: 'Your device asks the server, and the server asks the database.' });

const highScore: Maker = (rng) => {
  const a = randInt(rng, 20, 90);
  let b = randInt(rng, 20, 90);
  if (b === a) b += 5;
  return number(rng, `Your saved high score is ${a}. You play again and get ${b}. The game saves a score only when it is higher. What is in the database now?`, Math.max(a, b), [Math.min(a, b), a + b, 0], {
    why: b > a ? `${b} is higher, so it replaces ${a}.` : `${b} is not higher, so ${a} stays.`,
  });
};

/** A score table for a few players. */
function scoreTable(rng: Rng): Table {
  const kids = pickSome(rng, KIDS, 3);
  const scores = shuffle(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).map((n) => n * 10 + randInt(rng, 0, 9));
  return { head: ['Player', 'Score'], rows: kids.map((k, i) => [k, String(scores[i])]) };
}

const tableLookUp: Maker = (rng) => {
  const t = scoreTable(rng);
  const [kid, score] = t.rows[randInt(rng, 0, 2)];
  return pick(rng, `${kid} opens the game. Which score does the database hand to the server?`, score, t.rows.map((r) => r[1]), { table: t, why: `The database finds the row for ${kid}.` });
};

const afterRestart: Maker = (rng) =>
  pick(rng, 'The server is turned off and on again. What is still there?', 'Everything saved in the database', ['Nothing at all', 'Only the last request', 'Only half of the scores'], { why: 'That is the job of a database: it does not forget.' });

const dbMissing: Maker = (rng) =>
  pickPart(rng, 'This game forgets every score when you close it. Which part is missing?', 'database', ['dns', 'cdn', 'balancer', 'cache'], { diagram: hide(DB_SAVE, 'b'), why: 'A database remembers the scores.' });

const remembering: Unit = {
  id: 'db',
  emoji: '🗄️',
  title: 'Remembering',
  about: 'How does a game know your score tomorrow?',
  color: '#C46A1B',
  lessons: [
    {
      id: 'db-1',
      title: 'The database',
      teach: [() => teach('A place that remembers', 'How does a game know your score tomorrow? The server writes it in a database. A database is like a giant filing cabinet. It keeps things safe, even when the power goes off.', { diagram: DB_SAVE })],
      makers: [whereKeep, whatToSave, dbLike, jobsSoFar(['server', 'internet', 'dns', 'database'], 'job')],
    },
    {
      id: 'db-2',
      title: 'Save it, look it up',
      teach: [
        () => teach('Save', 'When you do something worth keeping, the server asks the database to save it.', { diagram: DB_SAVE }),
        () => teach('Look it up', 'Later, the server asks the database to look it up. Your device never talks to the database. It always asks the server.', { diagram: DB_READ }),
      ],
      makers: [saveOrder, whoRemembers, whoTalksToDb, readOrder, highScore],
    },
    {
      id: 'db-3',
      title: 'Rows and columns',
      teach: [
        (rng) =>
          teach('Tables', 'A database keeps its facts in tables, with rows and columns, like this one. Each player has a row. Later, the Data course shows you how to ask a table questions.', { table: scoreTable(rng) }),
      ],
      makers: [tableLookUp, afterRestart, dbMissing, highScore, jobsSoFar(['server', 'internet', 'dns', 'database'], 'like')],
    },
  ],
};

// ---------- Level 4: Photos and videos ----------

const SMALL = ['your player name', 'your high score', 'the title of a show', 'who your friends are', 'the date you joined', 'how many likes a photo has'];
const BIG = ['a photo of your dog', 'a ten-minute video', 'a whole movie', 'a song', 'a picture you drew', 'a video of your school play'];

const whereGoes: Maker = (rng) => {
  const big = rng() < 0.5;
  const item = pickOne(rng, big ? BIG : SMALL);
  return pickPart(rng, `Where does the app keep ${item}?`, big ? 'storage' : 'database', [big ? 'database' : 'storage', 'dns', 'internet'], {
    diagram: FILES,
    why: big ? 'Big files go to file storage.' : 'Small facts go in the database.',
  });
};

const storageLike: Maker = (rng) =>
  pick(rng, 'File storage is most like…', 'A warehouse for big boxes', ['A phone book', 'A greeter at the door', 'A road between towns', 'An order slip']);

const whyNotDb: Maker = (rng) =>
  pick(rng, 'Why do apps keep videos in file storage, not in the database?', 'Videos are huge. The database is for small facts it can find fast.', ['Videos are secret', 'The database does not like videos', 'File storage is closer to the screen'], { diagram: FILES });

const uploadOrder: Maker = (rng) =>
  order(rng, 'You share a photo. Put the steps in order.', ['You pick a photo and tap Share', 'Your device sends the photo to the server', 'The server puts the photo in file storage', 'The server saves a note in the database: where the photo is', 'The server replies: shared!'], {
    diagram: UPLOAD,
  });

const whatNote: Maker = (rng) =>
  pick(rng, 'You share a photo. What does the database keep about it?', 'A small note: whose photo it is and where the file is', ['The whole photo, twice', 'Nothing at all', 'Only the colors in the photo'], {
    diagram: FILES,
    why: 'The photo itself is in file storage. The database keeps the note.',
  });

const pictureFrom: Maker = (rng) =>
  pickPart(rng, 'A friend opens your photo. Which part does the picture itself come from?', 'storage', ['database', 'dns', 'internet'], { diagram: FILES });

const watchOrder: Maker = (rng) =>
  order(rng, 'You tap a show. Put the steps in order.', ['You tap a show', 'Your device sends a request to the server', 'The server asks the database where the video file is', 'The video comes out of file storage', 'The show plays on your screen'], { diagram: WATCH });

const storageMissing: Maker = (rng) =>
  pickPart(rng, 'This app can save names and scores, but it has nowhere to keep videos. Which part is missing?', 'storage', ['dns', 'database', 'internet', 'balancer'], { diagram: hide(FILES, 'f'), why: 'File storage keeps big files.' });

const howManyFiles: Maker = (rng) => {
  const kids = randInt(rng, 3, 6);
  const each = randInt(rng, 2, 4);
  return number(rng, `${kids} kids each share ${each} photos. How many photo files are in file storage?`, kids * each, [kids + each, kids, kids * each + each, each], { why: `${kids} groups of ${each} is ${kids * each}.` });
};

const photosAndVideos: Unit = {
  id: 'files',
  emoji: '📦',
  title: 'Photos and videos',
  about: 'Big files need their own home.',
  color: '#2457D6',
  lessons: [
    {
      id: 'files-1',
      title: 'Big things',
      teach: [
        () =>
          teach('A warehouse for big files', 'A name is tiny. A photo is big. A video is huge! Apps keep big files in file storage, which is like a warehouse. The database keeps only a small note that says where each file is.', {
            diagram: FILES,
          }),
      ],
      makers: [whereGoes, storageLike, whereGoes, whyNotDb],
    },
    {
      id: 'files-2',
      title: 'Share a photo',
      teach: [() => teach('Two homes for one photo', 'When you share a photo, the picture goes to file storage, and a note about it goes in the database.', { diagram: UPLOAD })],
      makers: [uploadOrder, whatNote, pictureFrom, whereGoes, howManyFiles],
    },
    {
      id: 'files-3',
      title: 'Watch a video',
      teach: [() => teach('Press play, again', 'Now you know more of what Netflix does when you tap a show. This is the simple picture. The real one has many more parts.', { diagram: WATCH })],
      makers: [watchOrder, storageMissing, whereGoes, jobsSoFar(['server', 'dns', 'database', 'storage'], 'like')],
    },
  ],
};

// ---------- Level 5: Too many visitors ----------

const mustWait: Maker = (rng) => {
  const can = randInt(rng, 2, 5) * 10;
  const come = can + randInt(rng, 1, 5) * 10;
  return number(rng, `One server can answer ${can} requests each second. ${come} requests arrive in one second. How many have to wait?`, come - can, [come + can, can, come, come - can + 10], { diagram: BUSY, why: `${come} take away ${can} is ${come - can}.` });
};

const tooMany: Maker = (rng) =>
  pick(rng, 'What happens when one server gets far too many requests?', 'It gets slow, and some people wait or see an error', ['It gets faster', 'It sends everyone two replies', 'Nothing changes'], { diagram: BUSY });

const howManyServers: Maker = (rng) => {
  const can = randInt(rng, 2, 5) * 10;
  const k = randInt(rng, 2, 5);
  return number(rng, `One server can answer ${can} requests each second. ${can * k} requests arrive each second. How many servers are needed?`, k, [k - 1, k + 1, k + 2, 1], { why: `${k} servers × ${can} = ${can * k}.` });
};

const theFix: Maker = (rng) =>
  pick(rng, 'A new show comes out and one server cannot keep up. What is the fix?', 'Add more servers to share the work', ['Make the screen bigger', 'Turn the server off', 'Ask people to tap harder'], { diagram: BUSY });

const whatBalancer: Maker = (rng) =>
  pick(rng, 'What does a load balancer do?', 'Shares the requests between the servers', ['Remembers your score', 'Keeps the videos', 'Turns names into numbers', 'Draws the screen'], { diagram: LB });

const balancerLike: Maker = (rng) =>
  pick(rng, 'A load balancer is most like…', 'A greeter who sends each family to a free table', ['A filing cabinet', 'A phone book', 'A warehouse', 'A plate of food']);

const takeTurns: Maker = (rng) => {
  const k = 3;
  const n = randInt(rng, 4, 11);
  const right = ((n - 1) % k) + 1;
  return pick(rng, `The load balancer takes turns: server 1, server 2, server 3, then server 1 again. Which server gets request number ${n}?`, `Server ${right}`, ['Server 1', 'Server 2', 'Server 3'], {
    diagram: LB,
    why: 'Count around the servers: 1, 2, 3, 1, 2, 3…',
  });
};

const leastBusy: Maker = (rng) => {
  const loads = shuffle(rng, [2, 4, 5, 7, 8, 9]).slice(0, 3);
  const names = ['Server 1', 'Server 2', 'Server 3'];
  const least = loads.indexOf(Math.min(...loads));
  return pick(rng, 'This load balancer picks the server with the fewest requests. Which server gets the next one?', names[least], names, {
    table: { head: ['Server', 'Requests now'], rows: names.map((n, i) => [n, String(loads[i])]) },
    why: `${names[least]} is the least busy.`,
  });
};

const balancerMissing: Maker = (rng) =>
  pickPart(rng, 'There are three servers, but nothing decides which one gets each request. Which part is missing?', 'balancer', ['database', 'dns', 'storage', 'cache'], { diagram: hide(LB, 'l'), why: 'The load balancer shares out the requests.' });

const oneBreaks: Maker = (rng) =>
  pick(rng, 'Server 2 breaks. What does the load balancer do?', 'Sends requests only to the servers that still work', ['Keeps sending requests to server 2', 'Stops the whole app', 'Sends every request twice'], { diagram: LB_BROKEN });

const shareEvenly: Maker = (rng) => {
  const k = randInt(rng, 2, 5);
  const each = randInt(rng, 2, 9) * 10;
  return number(rng, `${k} servers share ${k * each} requests evenly. How many does each server get?`, each, [each + 10, each - 10, k * each, k], { why: `${k * each} shared between ${k} is ${each}.` });
};

const afterBreak: Maker = (rng) => {
  const each = randInt(rng, 2, 6) * 10;
  return number(rng, `3 servers share ${each * 2} requests. One server breaks, and the other 2 share them evenly. How many does each get now?`, each, [each * 2, Math.round((each * 2) / 3 / 10) * 10 + 5, each + 10, each - 10], {
    diagram: LB_BROKEN,
    why: `${each * 2} shared between 2 is ${each}.`,
  });
};

const balancerOrder: Maker = (rng) =>
  order(rng, 'Lots of people open the app. Put the steps in order.', ['Many devices send requests', 'The load balancer gets each request first', 'It picks a server that is free', 'That server makes the reply', 'The reply goes back to the device'], { diagram: LB });

const whereBalancer: Maker = (rng) =>
  pick(rng, 'Where does the load balancer sit?', 'Between the devices and the servers', ['Inside your tablet', 'Behind the database', 'Inside the video file'], { diagram: LB });

const tooManyVisitors: Unit = {
  id: 'many',
  emoji: '🚦',
  title: 'Too many visitors',
  about: 'What if everyone taps play at once?',
  color: '#11643A',
  lessons: [
    {
      id: 'many-1',
      title: 'A busy server',
      teach: [() => teach('One server is not enough', 'A new show comes out and everyone taps play at once. One server can only answer so many requests at a time. The fix is simple: add more servers.', { diagram: BUSY })],
      makers: [mustWait, tooMany, howManyServers, theFix],
    },
    {
      id: 'many-2',
      title: 'The load balancer',
      teach: [
        () =>
          teach('The greeter', 'With many servers, something has to decide which server gets each request. That is the load balancer. It is like a greeter at a restaurant who sends each family to a free table.', { diagram: LB }),
      ],
      makers: [whatBalancer, takeTurns, balancerLike, leastBusy, balancerMissing],
    },
    {
      id: 'many-3',
      title: 'When one breaks',
      teach: [() => teach('The app keeps going', 'More servers help in another way. If one breaks, the load balancer stops sending it requests, and the others carry on.', { diagram: LB_BROKEN })],
      makers: [oneBreaks, shareEvenly, balancerOrder, afterBreak, whereBalancer],
    },
  ],
};

// ---------- Level 6: Faster! ----------

const cacheLike: Maker = (rng) =>
  pick(rng, 'A cache is most like…', 'Snacks kept on your desk, so you skip the trip to the kitchen', ['A road between towns', 'A greeter at the door', 'A phone book', 'An order slip']);

const askOnce: Maker = (rng) => {
  const n = randInt(rng, 3, 9);
  return number(rng, `The same question is asked ${n} times in a row. With a cache, how many times does the server have to ask the database?`, 1, [n, n - 1, 0, n + 1], {
    diagram: CACHE_HIT,
    why: 'Only the first time. After that, the answer comes from the cache.',
  });
};

const lookFirst: Maker = (rng) =>
  pickPart(rng, 'The top ten list was asked for one second ago. Where does the server look first?', 'cache', ['database', 'storage', 'dns'], { diagram: CACHE_HIT });

const whatInCache: Maker = (rng) =>
  pick(rng, 'What is good to keep in a cache?', pickOne(rng, ['Answers many people ask for again and again', "Today's top ten shows", 'The front page that everyone sees']), ['Things nobody ever asks for', 'Things that change every second', 'Brand new things nobody has asked for yet'], {
    why: 'A cache helps most with popular answers that stay the same for a while.',
  });

const hitOrMiss: Maker = (rng) => {
  const all = ['Top ten shows', 'New this week', 'Funny cat videos', 'Space shows', 'Cooking shows', 'Shows about bees'];
  const inCache = pickSome(rng, all, 3);
  const hit = rng() < 0.5;
  const ask = hit ? pickOne(rng, inCache) : pickOne(rng, all.filter((x) => !inCache.includes(x)));
  return pick(rng, `Someone asks for “${ask}”. What does the server do?`, hit ? 'Takes it from the cache: fast!' : 'Asks the database, then keeps a copy in the cache', [hit ? 'Asks the database, then keeps a copy in the cache' : 'Takes it from the cache: fast!', 'Asks DNS for it', 'Gives up'], {
    table: { head: ['In the cache now', ''], rows: inCache.map((x) => [x, '⚡']) },
    why: hit ? 'It is in the cache already.' : 'It is not in the cache yet.',
  });
};

const cdnLike: Maker = (rng) =>
  pick(rng, 'A CDN is most like…', 'A library in every town with the same book', ['One library, very far away', 'A filing cabinet', 'A greeter at the door', 'An order slip']);

const nearest: Maker = (rng) => {
  const cities = pickSome(rng, ['Atlanta', 'Dallas', 'Seattle', 'New York', 'Chicago', 'Denver'], 3);
  const miles = shuffle(rng, [20, 150, 400, 700, 900, 1200]).slice(0, 3);
  const best = miles.indexOf(Math.min(...miles));
  return pick(rng, 'A CDN has a copy of your show in three cities. Which copy does it send you?', cities[best], cities, {
    table: { head: ['Copy in', 'Miles from you'], rows: cities.map((c, i) => [c, String(miles[i])]) },
    why: `${cities[best]} is the closest, so the trip is the shortest.`,
  });
};

const whyFast: Maker = (rng) =>
  pick(rng, 'A show was made far away. Why does it still start fast?', 'A copy is kept close to you', ['Your tablet guesses the show', 'Videos travel faster than light', 'The show is very short'], { diagram: CDN });

const whatInCdn: Maker = (rng) =>
  pick(rng, 'What does a CDN keep copies of?', 'Big files many people want, like videos and pictures', ['Your password', 'Your own high score', 'The request you just sent'], { diagram: CDN });

const cdnMissing: Maker = (rng) =>
  pickPart(rng, 'Kids far away say videos start very slowly. Which part is missing?', 'cdn', ['dns', 'database', 'balancer', 'device'], { diagram: hide(CDN, 'c'), why: 'A CDN keeps copies close to everyone.' });

/** A problem, and the part that fixes it. */
const FIXES: [problem: string, fix: PartId][] = [
  ['The game forgets every score.', 'database'],
  ['There is nowhere to keep the videos.', 'storage'],
  ['Three servers, but nothing shares out the requests.', 'balancer'],
  ['The database is asked the same question again and again.', 'cache'],
  ['Videos start slowly for kids who live far away.', 'cdn'],
  ['People have to type a long number to open the app.', 'dns'],
];
const FIX_PARTS: PartId[] = ['database', 'storage', 'balancer', 'cache', 'cdn', 'dns'];

const whichFixes: Maker = (rng) => {
  const [problem, fix] = pickOne(rng, FIXES);
  return pickPart(rng, `${problem} Which part fixes it?`, fix, FIX_PARTS, { why: `${PARTS[fix].name}: ${PARTS[fix].job.toLowerCase()}.` });
};

const whatFor: Maker = (rng) => {
  const id = pickOne(rng, FIX_PARTS);
  return pick(rng, `What is the ${PARTS[id].name === 'DNS' || PARTS[id].name === 'CDN' ? PARTS[id].name : PARTS[id].name.toLowerCase()} for?`, PARTS[id].job, FIX_PARTS.map((p) => PARTS[p].job));
};

const bigTrip: Maker = (rng) =>
  order(rng, 'You tap a show. Put the whole trip in order.', ['You tap a show', 'DNS gives your device the number', 'The load balancer picks a free server', 'The server looks up the show in the database', 'The video comes from a CDN copy near you']);

const faster: Unit = {
  id: 'fast',
  emoji: '⚡',
  title: 'Faster!',
  about: 'Keep popular things close by.',
  color: '#7A3DD1',
  lessons: [
    {
      id: 'fast-1',
      title: 'The cache',
      teach: [
        () =>
          teach('Snacks on your desk', 'Asking the database every time is slow. A cache keeps the answers people ask for most, close by. It is like keeping snacks on your desk, so you skip the trip to the kitchen. The first time, the cache is empty.', {
            diagram: CACHE_MISS,
          }),
        () => teach('The second time is fast', 'Now the answer is in the cache. Watch how short the trip is.', { diagram: CACHE_HIT }),
      ],
      makers: [cacheLike, askOnce, lookFirst, hitOrMiss, whatInCache],
    },
    {
      id: 'fast-2',
      title: 'Copies near you',
      teach: [
        () =>
          teach('A library in every town', 'A video kept far away has a long trip to reach you. So apps like Netflix keep copies in many places around the world. That is a CDN. Your video comes from the copy closest to you.', { diagram: CDN }),
      ],
      makers: [cdnLike, nearest, whyFast, whatInCdn, cdnMissing],
    },
    {
      id: 'fast-3',
      title: 'Which part fixes it?',
      teach: [
        () =>
          teach('You know nine parts!', 'Each part has one job. When an app has a problem, ask: which part does that job?', {
            table: { head: ['Part', 'Its job'], rows: FIX_PARTS.map((id) => [`${PARTS[id].emoji} ${PARTS[id].name}`, PARTS[id].job]) },
          }),
      ],
      makers: [whichFixes, whatFor, jobsSoFar(FIX_PARTS, 'job'), whichFixes, bigTrip, jobsSoFar(FIX_PARTS, 'like')],
    },
  ],
};

export const COURSE: Unit[] = [pressPlay, findingTheWay, remembering, photosAndVideos, tooManyVisitors, faster];

// ---------- the path ----------

export const PATH: PathNode[] = makePath(COURSE);
export const nodeById = (id: string) => PATH.find((n) => n.id === id);
export const buildLesson = (nodeId: string, rng: Rng, opts: { withTeach?: boolean } = {}): Exercise[] => buildFrom(PATH, nodeId, rng, opts);

export const DESIGN_KEY = 'bumbly:design:v1';
export const DESIGN_PATH = pathInfo(DESIGN_KEY, PATH);
