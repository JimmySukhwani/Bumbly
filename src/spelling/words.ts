// Spelling words, level by level. Each word is split into its sound chunks: "sh i p", "r ai n", "d u ck".
// Words with a second spelling that sounds the same (tail/tale, road/rode) are left out on purpose.

export interface SpellWord {
  w: string;
  /** Sound chunks: ['sh', 'i', 'p'] */
  parts: string[];
  emoji?: string;
  /** Tricky words: the chunk to learn by heart (marked * in the list) */
  star?: number;
  /** Tricky words: wrong ways to spell that chunk (after = in the list) */
  alts?: string[];
  /** Words with an ending: the word before the ending (hop for hopping) */
  base?: string;
  /** Words with -ing or -ed: which rule makes them */
  kind?: EndingKind;
}

/**
 * Reads a word list: "sh i p|🚢" is a word in chunks with a picture.
 * Tricky words: "s *ai d=e/ay" marks the tricky chunk and its wrong spellings.
 */
function list(text: string): SpellWord[] {
  return text
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      const [spec, emoji] = item.split('|');
      const [chunks, alts] = spec.trim().split('=');
      const raw = chunks.trim().split(' ');
      const star = raw.findIndex((c) => c.startsWith('*'));
      const parts = raw.map((c) => c.replace('*', ''));
      return {
        w: parts.join(''),
        parts,
        emoji: emoji?.trim() || undefined,
        ...(star >= 0 && { star }),
        ...(alts && { alts: alts.split('/') }),
      };
    });
}

/** Level 2: short-vowel words. */
export const CVC = list(`
  c a t|🐱, h a t|🎩, b a t|🦇, m a p|🗺️, b a g|👜, v a n|🚐, p a n|🍳, r a t|🐀, c a b|🚕, j a m, f a n, n a p,
  b e d|🛏️, h e n|🐔, p e n|🖊️, w e b|🕸️, j e t|✈️, l e g|🦵, t e n|🔟, r e d|🔴, n e t, w e t,
  p i g|🐷, p i n|📌, l i p|👄, s i x|6️⃣, k i d|🧒, z i p, b i b, d i g, s i t,
  d o g|🐶, f o x|🦊, b o x|📦, m o p|🧹, l o g|🪵, p o t, t o p, h o p,
  s u n|☀️, b u s|🚌, c u p|☕, b u g|🐛, n u t|🥜, h u g|🤗, t u b|🛁, r u n|🏃, m u d, m u g
`);

/** Level 3: two letters, one sound (sh, ch, th), and blends. */
export const DIGRAPH = list(`
  sh i p|🚢, sh o p|🛒, f i sh|🐟, d i sh|🍽️, sh e d, w i sh,
  ch i p|🍟, ch i n, ch o p, m u ch, r i ch, l u n ch|🥪,
  th i n, b a th|🛁, m a th|➕, w i th, p a th, th a t
`);
export const BLEND = list(`
  f r o g|🐸, f l a g|🚩, c r a b|🦀, d r u m|🥁, s t o p|🛑, s w i m|🏊, c l a p|👏, s l e d|🛷, p l u m,
  s n a p, s p i n, t r i p, s t e p, f l a t, g l a d, s l i p, t w i n,
  n e s t|🪺, m i l k|🥛, h a n d|✋, t e n t|⛺, g i f t|🎁, c a m p|🏕️, j u m p, l a m p, p o n d, b e l t, d e s k,
  l i s t, b e s t, f a s t, h e l p, l e f t, s o f t
`);

/** Level 4: double letters at the end (ll, ss, ff, zz) and ck. */
export const DOUBLE = list(`
  h i ll|⛰️, b e ll|🔔, d o ll|🪆, sh e ll|🐚, s m e ll|👃, w e ll, s e ll, t e ll, f i ll, s p i ll,
  k i ss|💋, g r a ss|🌱, d r e ss|👗, g l a ss|🥛, m i ss, m e ss, b o ss, p a ss,
  p u ff, c u ff, c l i ff, s t u ff,
  b u zz|🐝, j a zz|🎷, f i zz
`);
export const CK = list(`
  d u ck|🦆, s o ck|🧦, r o ck|🪨, l o ck|🔒, c l o ck|🕐, t r u ck|🚚, ch i ck|🐥, b r i ck|🧱, b l a ck|⚫, s n a ck|🍿,
  k i ck, b a ck, p a ck, n e ck, p i ck, l u ck|🍀, s t i ck
`);

/** Level 5: magic e. The parts end "vowel, consonant, e". */
export const MAGIC_E = list(`
  c a k e|🎂, s n a k e|🐍, g r a p e|🍇, w a v e|🌊, g a m e|🎮, l a k e, n a m e, c a v e, t a p e, c a p e,
  b i k e|🚲, k i t e|🪁, f i v e|5️⃣, n i n e|9️⃣, t i m e|⏰, s m i l e|😊, s l i d e|🛝, r i d e, h i d e,
  b o n e|🦴, h o m e|🏠, n o s e|👃, n o t e|📝, g l o b e|🌍, r o p e, h o p e, s t o n e, s m o k e,
  c u b e|🧊, t u n e|🎵, r u l e|📏, c u t e, m u l e, f l u t e
`);

/** Level 6: vowel teams. */
export const TEAM_A = list(`
  r ai n|🌧️, t r ai n|🚂, s n ai l|🐌, p ai n t|🎨, ch ai n|⛓️, n ai l|💅, b r ai n|🧠, w ai t, p ai d,
  p l ay, d ay, s t ay, t r ay, c l ay, s p r ay, s ay, p ay, w ay
`);
export const TEAM_E = list(`
  t r ee|🌳, b ee|🐝, g r ee n|🟢, s l ee p|😴, q u ee n|👑, sh ee p|🐑, th r ee|3️⃣, s ee d|🌱, t ee th|🦷, k ee p, n ee d,
  l ea f|🍃, s ea l|🦭, p ea ch|🍑, ea t, d r ea m, c l ea n, t ea ch, b ea k
`);
export const TEAM_O = list(`
  b oa t|⛵, g oa t|🐐, c oa t|🧥, s oa p|🧼, t oa s t|🍞, l oa f, f l oa t, c oa ch,
  s n ow|❄️, y e ll ow|🟡, w i n d ow|🪟, g r ow, s l ow, b l ow, sh ow, c r ow, l ow
`);

/** Level 7: bossy r (ar, or, er, ir, ur). */
export const AR = list(`
  c ar|🚗, st ar|⭐, f ar m|🚜, p ar k|🏞️, sh ar k|🦈, j ar|🫙, ar m|💪, y ar n|🧶, c ar t|🛒, d ar k, sm ar t, h ar p, y ar d, sc ar f|🧣
`);
export const OR = list(`
  c or n|🌽, f or k|🍴, h or n|📯, st or m|⛈️, n or th|🧭, sp or t, b or n, s or t, f or t, sn or t, t or ch|🔦, th or n
`);
export const ER = list(`
  h er, f er n|🌿, b ir d|🐦, g ir l|👧, sh ir t|👕, f ir st|🥇, sk ir t, d ir t, th ir d, b ur n, h ur t, c ur l, ch ur ch|⛪, s ur f|🏄
`);

/** Level 8: oi, oy, ou, ow. */
export const OI = list(`
  c oi n|🪙, s oi l, b oi l, p oi nt|👉, oi l|🛢️, j oi n, f oi l, c oi l, sp oi l,
  b oy|👦, t oy|🧸, j oy, en j oy, s oy
`);
export const OU = list(`
  cl ou d|☁️, h ou se, m ou se|🐭, l ou d|📢, ou t, sh ou t, m ou th, r ou nd, s ou nd|🔊, c ou nt, gr ou nd,
  c ow|🐄, ow l|🦉, t ow n, cr ow n, cl ow n|🤡, br ow n|🟤, d ow n|⬇️, g ow n, h ow l
`);

/** Level 9: adding -s and -es. Chunks: the word, then the ending. */
export const PLURAL_S = list(`
  dog s|🐶, cup s, bug s|🐛, bed s, frog s|🐸, duck s|🦆, sock s|🧦, truck s|🚚, bell s|🔔, kite s|🪁, cake s|🎂, tree s|🌳, bird s|🐦, hand s|👐
`);
export const PLURAL_ES = list(`
  box es|📦, fox es|🦊, bus es|🚌, dish es|🍽️, wish es, bench es, lunch es, glass es|👓, dress es|👗, kiss es, beach es|🏖️, peach es|🍑, brush es|🪥, inch es
`);

/**
 * Level 10: adding -ing and -ed. Each word is made from a base word and an ending by the rules:
 * double the last letter (hop → hopping), drop the e (bake → baking), y to i (cry → cried), or just add it.
 */
export type EndingKind = 'add' | 'double' | 'drop-e' | 'y-i';

export function addEnding(base: string, ending: 'ing' | 'ed'): { w: string; stem: string; kind: EndingKind } {
  const v = (c: string) => 'aeiou'.includes(c);
  const n = base.length;
  if (ending === 'ed' && base.endsWith('y') && !v(base[n - 2])) return { w: `${base.slice(0, -1)}ied`, stem: `${base.slice(0, -1)}i`, kind: 'y-i' };
  if (base.endsWith('e')) return { w: base.slice(0, -1) + ending, stem: base.slice(0, -1), kind: 'drop-e' };
  if (n >= 3 && !v(base[n - 1]) && !'wxy'.includes(base[n - 1]) && v(base[n - 2]) && !v(base[n - 3])) return { w: base + base[n - 1] + ending, stem: base + base[n - 1], kind: 'double' };
  return { w: base + ending, stem: base, kind: 'add' };
}

function endings(text: string): SpellWord[] {
  return text
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)
    .map((item) => {
      const [base, ending] = item.split(' ') as [string, 'ing' | 'ed'];
      const e = addEnding(base, ending);
      return { w: e.w, parts: [e.stem, ending], base, kind: e.kind };
    });
}

export const ENDING_ADD = endings('play ed, play ing, jump ed, jump ing, help ed, kick ed, rain ed, fish ing, sing ing, look ed');
export const ENDING_DOUBLE = endings('hop ing, stop ing, run ing, swim ing, sit ing, clap ed, hug ed, stop ed, hop ed, skip ing, drum ing, plan ed');
export const ENDING_DROP = endings('bake ing, ride ing, make ing, hike ing, smile ing, skate ing, bake ed, smile ed, like ed, race ed');
export const ENDING_YI = endings('cry ed, try ed, dry ed, fry ed, spy ed');

/** Level 11: prefixes and suffixes. Chunks: prefix and word, or word and suffix. */
export const PREFIX = list(`
  un happy|🙁, un lock|🔓, un do, un pack, un tie, un zip, un fair, un kind,
  re fill, re play, re do, re tell, re heat, re paint, re write
`);
export const SUFFIX = list(`
  care ful, help ful, play ful, thank ful, hope ful, joy ful, use ful,
  hope less, help less, care less, sleep less, end less, use less,
  quick ly, slow ly, sad ly, soft ly, kind ly, loud ly
`);

/** Level 12: tricky words. The * chunk is the part to learn by heart; after = are ways children often spell it. */
export const TRICKY_WORDS = list(`
  s *ai d=e/ay/ae, w *as=uz/os/us, w *ere=ur/er/ir, th *ey=ay/a/ai, th *ere=air/ear/are, wh *ere=air/ear/are, wh *a t=u/o,
  wh *o=oo/u/ew, bec *au se=u/o/aw, fr *ie nd=e/ei/ea, p *eo ple=e/ee/ea, c *oul d=u/oo/ul, w *oul d=u/ul/oo, sh *oul d=u/oo/ul,
  d *oes=us/uz/os, ag *ai n=e/i/ay, m *a ny=e/ee/en, *a ny=e/i/en, *o nce=wu/wo/wun, t *wo=u/ew/oo, l *augh=af/aff/arf, *one=wun/wone/wan
`);

/** Level 13: -tion and -sion. The * chunk is the ending; after = are ways children often spell it. */
export const TION = list(`
  na *tion=shun/sion/tian, ac *tion=shun/sion/tian, sta *tion=shun/sion/tian, mo *tion=shun/sion/tian, lo *tion=shun/sion/tian,
  frac *tion=shun/sion/tian, men *tion=shun/sion/tian, vaca *tion=shun/sion/tian, direc *tion=shun/sion/tian, collec *tion=shun/sion/tian,
  inven *tion=shun/sion/tian, addi *tion=shun/sion/tian, elec *tion=shun/sion/tian, por *tion=shun/sion/tian
`);
export const SION = list(`
  vi *sion=zhun/tion/shun, televi *sion=zhun/tion/shun, deci *sion=zhun/tion/shun, divi *sion=zhun/tion/shun, explo *sion=zhun/tion/shun,
  confu *sion=zhun/tion/shun, man *sion=shun/tion/zhun, ten *sion=shun/tion/zhun, ver *sion=zhun/tion/shun, revi *sion=zhun/tion/shun
`);

/** Level 14: -le, -el, -al endings. */
export const LE = list(`
  ta *ble=bel/bal/bul, ap *ple=pel/pal/pul, pur *ple=pel/pal/pul, can *dle=del/dal/dul, tur *tle=tel/tal/tul, lit *tle=tel/tal/tul,
  puz *zle=zel/zal/zul, bub *ble=bel/bal/bul, mid *dle=del/dal/dul, pick *le=el/al/ul, gig *gle=gel/gal/gul, peb *ble=bel/bal/bul
`);
export const EL_AL = list(`
  cam *el=le/al/ul, tun *nel=nle/nal/nul, trav *el=le/al/ul, lab *el=le/al/ul, tow *el=le/al/ul, nick *el=le/al/ul,
  anim *al=le/el/ul, sign *al=le/el/ul, met *al=le/el/ul, ped *al=le/el/ul, fin *al=le/el/ul, tot *al=le/el/ul
`);

/** Level 15: Greek and Latin roots. The * chunk is the root. */
export const ROOTS = list(`
  *tele phone=tel/tella/telly, *tele scope=tel/tella/telly, photo *graph=graf/graff/grafe, auto *graph=graf/graff/grafe,
  trans *port=pourt/porte/purt, ex *port=pourt/porte/purt, inter *rupt=rup/rupped/rubt, e *rupt=rup/rubt/rupe,
  con *struct=strukt/struck/strucked, in *spect=spekt/speck/spected, *aud ience=od/awd/aw, *vis ible=viz/vizz/vez,
  micro *scope=skope/scop/skop, *bio logy=byo/bi/bie, *geo graphy=jeo/gio/jio, *therm ometer=thurm/therum/thrum
`);

/** Level 16: harder endings: y to i with -er and -est, and f to v with -es. */
export const Y_IER = list(`
  happ *ier=yer/yier/eir, happ *iest=yest/yiest/eist, eas *iest=yest/yiest/eist, funn *ier=yer/yier/eir, bus *iest=yest/yiest/eist,
  tin *iest=yest/yiest/eist, heav *ier=yer/yier/eir, earl *ier=yer/yier/eir, prett *iest=yest/yiest/eist, sill *ier=yer/yier/eir
`);
export const F_VES = list(`
  lea *ves=fs/fes/vs, wol *ves=fs/fes/vs, kni *ves=fes/fs/vs, hal *ves=fs/fes/vs, shel *ves=fs/fes/vs, loa *ves=fs/fes/vs,
  cal *ves=fs/fes/vs, li *ves=fes/fs/vs, wi *ves=fes/fs/vs, thie *ves=fs/fes/vs, scar *ves=fs/fes/vs, el *ves=fs/fes/vs
`);

/**
 * Real words (or other right spellings) that a made-up misspelling could land on.
 * A wrong spelling to pick from is never one of these.
 */
export const BLOCK = new Set(
  `rein vein trey hey they lief sloe shoe feat fete teem been cote bole quean gait plait lien hied of file dole bey be tele noes toon coot chic lo
   toe doe hoe foe roe woe floe lea tea pea sea see flea plea tie pie lie vie
   shin mush fin bash mash wit tat fat tin din frag slim slap sin tip frat grad gist lap pod bet lit lift let lest sot
   sip sop sap fog had tap can kit not cub cut rid rod bent mink snip pat mat cop cap belle passe tun gad vat
   weight weigh whey pray prey may lay ray bay
   grate great plane plain male mail tale tail sale sail made maid pane pain mane main hole whole rode road rose rows
   week weak meet meat read reed led lead steel steal heel heal peek peak
   form pork herd pert port dart bard tern tarn hart serf parch burr fur fir scar spar spur blur cur purr
   coo caw toon croon brawn dawn goon awl moose shoot shut ruse lout rot loot
   belles buss cud wood to too bye buy by doze dose wan won muse hawse plant ridding scurf torn tern
   unde rede`
    .split(/\s+/)
    .filter(Boolean),
);

/** Never shown to a child, even as a wrong answer. */
export const BAD = new Set(
  `sex sux fux fuk fuc fuck fag crap shat shit shite piss pis dick dik dic tit tits ass arse hell damn poo pee bum butt cum cok cock kok suck slut
   nig turd boob homo spic spaz nob knob bich bitch sod puss die dead kill gun hate rum gin beer wine weed bong drug cunt twat wank lust sexy nude
   stab slag slit gash hump porn jizz jiz wop kike gyp jap dago fart pimp hore whore rape grope coke flog git shart dork twit tard ho hoes`
    .split(/\s+/)
    .filter(Boolean),
);
