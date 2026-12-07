// Spelling words, level by level. Each word is split into its sound chunks: "sh i p", "r ai n", "d u ck".
// Words with a second spelling that sounds the same (tail/tale, road/rode) are left out on purpose.

export interface SpellWord {
  w: string;
  /** Sound chunks: ['sh', 'i', 'p'] */
  parts: string[];
  emoji?: string;
}

function list(text: string): SpellWord[] {
  return text
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      const [spec, emoji] = item.split('|');
      const parts = spec.trim().split(' ');
      return { w: parts.join(''), parts, emoji: emoji?.trim() || undefined };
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
   week weak meet meat read reed led lead steel steal heel heal peek peak`
    .split(/\s+/)
    .filter(Boolean),
);

/** Never shown to a child, even as a wrong answer. */
export const BAD = new Set(
  `sex sux fux fuk fuc fuck fag crap shat shit shite piss pis dick dik dic tit tits ass arse hell damn poo pee bum butt cum cok cock kok suck slut
   nig turd boob homo spic spaz nob knob bich bitch sod puss die dead kill gun hate rum gin beer wine weed bong drug cunt twat wank lust sexy nude
   stab slag slit gash hump porn jizz jiz wop kike gyp jap dago fart pimp hore whore rape grope coke flog git`
    .split(/\s+/)
    .filter(Boolean),
);
