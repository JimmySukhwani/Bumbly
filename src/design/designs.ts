// How Apps Work: the made-up apps for Design it (PLAN.md section 7c).
// Each one is a finished picture; the empty spots are the parts the child has to choose.

import { design, pickOne, type DesignSpec, type Maker } from './exercises';

export const LEMONADE: DesignSpec = {
  app: 'a lemonade stand order app',
  needs: ['Neighbors order lemonade from a phone.', 'The stand must remember every order.'],
  nodes: [
    ['d', 'device', 12, 50, 'A neighbor'],
    ['s', 'server', 50, 50],
    ['b', 'database', 88, 50],
  ],
  links: ['d-s', 's-b'],
  hops: [
    ['d', 's', 'A neighbor orders two cups of lemonade.'],
    ['s', 'b', 'The server saves the order in the database.'],
    ['b', 's', 'The database says: saved!'],
    ['s', 'd', 'The server replies: your lemonade is coming!'],
  ],
  slots: { s: 'With no server, nothing answers the order.', b: 'With no database, every order is forgotten.' },
  decoys: ['cdn', 'balancer', 'queue'],
};

export const LIBRARY: DesignSpec = {
  app: 'a class library app',
  needs: ['Kids open it by typing a name, not a long number.', 'It remembers who borrowed each book.'],
  nodes: [
    ['d', 'device', 12, 68, 'A kid'],
    ['n', 'dns', 34, 22],
    ['s', 'server', 54, 68],
    ['b', 'database', 88, 68],
  ],
  links: ['d-n', 'd-s', 's-b'],
  hops: [
    ['d', 'n', 'A kid types the name of the app. The device asks DNS for the number.'],
    ['n', 'd', 'DNS answers with the number.'],
    ['d', 's', 'Now the device asks the server: who has the dinosaur book?'],
    ['s', 'b', 'The server looks it up in the database.'],
  ],
  slots: { n: 'With no DNS, kids have to type a long number to open the app.', b: 'With no database, nobody knows who borrowed which book.' },
  decoys: ['cdn', 'queue', 'balancer'],
};

export const SPELLING: DesignSpec = {
  app: 'a spelling game with a top-ten board',
  needs: ['It remembers every score.', 'The top-ten board is opened again and again, so it must be fast.'],
  nodes: [
    ['d', 'device', 10, 50, 'A player'],
    ['s', 'server', 46, 50],
    ['b', 'database', 86, 22],
    ['c', 'cache', 86, 78],
  ],
  links: ['d-s', 's-b', 's-c'],
  hops: [
    ['d', 's', 'A player finishes a round with a new score.'],
    ['s', 'b', 'The server saves the score in the database.'],
    ['b', 's', 'Later, lots of players open the top-ten board.'],
    ['s', 'c', 'The server takes the board from the cache: fast!'],
  ],
  slots: { b: 'With no database, the scores are gone tomorrow.', c: 'With no cache, the top-ten board is worked out again and again, and that is slow.' },
  decoys: ['cdn', 'queue', 'dns'],
};

export const PETS: DesignSpec = {
  app: 'a pet photo sharing app',
  needs: ['Kids share photos of their pets.', 'It remembers whose pet is whose.'],
  nodes: [
    ['d', 'device', 10, 50, 'A kid'],
    ['s', 'server', 46, 50],
    ['b', 'database', 86, 22],
    ['f', 'storage', 86, 78],
  ],
  links: ['d-s', 's-b', 's-f'],
  hops: [
    ['d', 's', 'A kid shares a photo of a puppy.'],
    ['s', 'f', 'The server puts the photo in file storage.'],
    ['f', 's', 'File storage says where the photo is.'],
    ['s', 'b', 'The server saves a note in the database: whose puppy it is, and where the photo is.'],
  ],
  slots: { b: 'With no database, nobody knows whose pet is whose.', f: 'With no file storage, there is nowhere to keep the photos.' },
  decoys: ['cache', 'queue', 'dns'],
};

export const QUIZ: DesignSpec = {
  app: 'a quiz game for the whole school',
  needs: ['The whole school plays at the same time.', 'If one server breaks, the game goes on.'],
  nodes: [
    ['d1', 'device', 10, 18, ''],
    ['d2', 'device', 10, 50, ''],
    ['d3', 'device', 10, 82, ''],
    ['l', 'balancer', 46, 50],
    ['s1', 'server', 86, 18, 'Server 1'],
    ['s2', 'server', 86, 50, 'Server 2'],
    ['s3', 'server', 86, 82],
  ],
  links: ['d1-l', 'd2-l', 'd3-l', 'l-s1', 'l-s2', 'l-s3'],
  hops: [
    ['d1', 'l', 'The whole school plays at once. Every request goes to the load balancer.'],
    ['l', 's1', 'It sends this one to server 1.'],
    ['s1', 'l', 'Then server 1 breaks! The load balancer notices.'],
    ['l', 's3', 'It sends the next request to another server. The game goes on.'],
  ],
  slots: { l: 'With no load balancer, nothing shares out the requests.', s3: 'With too few servers, the game is slow when the whole school plays.' },
  decoys: ['database', 'dns', 'storage'],
};

export const JOKES: DesignSpec = {
  app: 'a joke of the day app',
  needs: ['Everyone asks for the same joke, all day long.', 'The funny videos must start fast in every town.'],
  nodes: [
    ['d', 'device', 10, 50, 'A kid'],
    ['s', 'server', 44, 22],
    ['c', 'cache', 86, 18],
    ['b', 'database', 86, 50],
    ['n', 'cdn', 44, 80],
    ['f', 'storage', 86, 82],
  ],
  links: ['d-s', 's-c', 's-b', 'd-n', 'n-f'],
  hops: [
    ['d', 's', 'A kid asks for the joke of the day.'],
    ['s', 'c', 'The server takes it from the cache: fast!'],
    ['c', 's', 'The database did no work at all.'],
    ['s', 'd', 'Now the kid taps the funny video.'],
    ['d', 'n', 'It comes from a CDN copy close by.'],
  ],
  slots: { c: 'With no cache, the database is asked for the same joke all day.', n: 'With no CDN, the funny videos start slowly in far-away towns.' },
  decoys: ['balancer', 'dns'],
};

export const BEETUBE: DesignSpec = {
  app: 'BeeTube, for school videos',
  needs: ['Teachers upload videos.', 'Videos must start fast at every school in the country.'],
  nodes: [
    ['d', 'device', 10, 50, 'A student'],
    ['s', 'server', 44, 22],
    ['b', 'database', 86, 18],
    ['f', 'storage', 86, 62],
    ['c', 'cdn', 44, 80],
  ],
  links: ['d-s', 's-b', 's-f', 'd-c', 'c-f'],
  hops: [
    ['s', 'f', 'A teacher uploads a video. The server puts it in file storage.'],
    ['f', 'c', 'The video is copied to places near every school.'],
    ['c', 'd', 'A student taps play. The video comes from the copy close by.'],
  ],
  slots: { f: 'With no file storage, there is nowhere to keep the videos.', c: 'With no CDN, videos start slowly at schools far away.' },
  decoys: ['queue', 'balancer', 'dns'],
};

export const SNOW: DesignSpec = {
  app: 'a snow-day alert',
  needs: ['The school office taps once: no school today!', 'A message goes to 800 families. That is a slow job.', 'No message may be lost.'],
  nodes: [
    ['d', 'device', 12, 26, 'School office'],
    ['s', 'server', 42, 26],
    ['q', 'queue', 78, 26],
    ['w', 'worker', 78, 76],
    ['p', 'device', 26, 76, 'Every family'],
  ],
  links: ['d-s', 's-q', 'q-w', 'w-p'],
  hops: [
    ['d', 's', 'The office taps once: no school today!'],
    ['s', 'q', 'The server puts 800 tickets in the queue, one for each family.'],
    ['q', 'w', 'Workers take the tickets, one after another.'],
    ['w', 'p', 'Every family gets the message. None is lost.'],
  ],
  slots: { q: 'With no queue, the office waits and waits, and messages can be lost.', w: 'With no workers, the tickets sit in the queue and nobody sends them.' },
  decoys: ['cache', 'cdn', 'dns'],
};

export const CHAT: DesignSpec = {
  app: 'a class chat',
  needs: ['Only kids in the class can get in.', 'Nobody on the way can read the messages.', 'Messages are still there tomorrow.'],
  nodes: [
    ['d1', 'device', 10, 24, 'You'],
    ['d2', 'device', 10, 76, 'A classmate'],
    ['k', 'lock', 36, 50],
    ['s', 'server', 62, 50],
    ['g', 'login', 88, 22],
    ['b', 'database', 88, 78],
  ],
  links: ['d1-k', 'd2-k', 'k-s', 's-g', 's-b'],
  hops: [
    ['d1', 'k', 'You send: hi! The lock scrambles the message.'],
    ['k', 's', 'Nobody on the way can read it.'],
    ['s', 'g', 'The server asks login: is this kid in the class?'],
    ['g', 's', 'Login says yes.'],
    ['s', 'b', 'The server saves the message for tomorrow.'],
  ],
  slots: { k: 'With no lock, anyone on the way can read the messages.', g: 'With no login, anyone at all can get into the class chat.' },
  decoys: ['cdn', 'cache', 'queue'],
};

export const HOMEWORK: DesignSpec = {
  app: 'a homework saver',
  needs: ['If the main database breaks, the app keeps going.', 'If homework is deleted by mistake, it can be brought back.'],
  nodes: [
    ['d', 'device', 10, 50, 'A student'],
    ['s', 'server', 36, 50],
    ['b1', 'database', 62, 50, 'Main database'],
    ['b2', 'database', 90, 22],
    ['k', 'backup', 90, 78],
  ],
  links: ['d-s', 's-b1', 'b1-b2', 'b1-k'],
  hops: [
    ['d', 's', 'A student saves their homework.'],
    ['s', 'b1', 'The server writes it in the main database.'],
    ['b1', 'b2', 'A second database gets the same change right away. It is the copy.'],
    ['b2', 'b1', 'Every night, a backup is made too.'],
    ['b1', 'k', 'It is kept far away, just in case.'],
  ],
  slots: { b2: 'With no second database, the app stops when the main database breaks.', k: 'With no backup, homework deleted by mistake is gone for good.' },
  decoys: ['cache', 'cdn', 'queue'],
};

export const DESIGNS = { LEMONADE, LIBRARY, SPELLING, PETS, QUIZ, JOKES, BEETUBE, SNOW, CHAT, HOMEWORK };

/** A Design it exercise for one of these apps. */
export const designOf = (...specs: DesignSpec[]): Maker => (rng) => design(rng, pickOne(rng, specs));
