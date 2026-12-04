// The sounds of English that the app plays on their own ("/m/", "/sh/").
// Each has a short clip in public/sounds/<id>.wav (made by scripts/make-sounds.ps1).
// If a clip is missing, the app falls back to the browser voice saying `say`.

export interface Phoneme {
  id: string;
  /** What a child sees between slashes: /m/, /ā/, /sh/ */
  label: string;
  /** IPA used to make the clip */
  ipa: string;
  /** Fallback spoken text when the clip can't play */
  say: string;
}

const list: Phoneme[] = [
  // Consonants
  { id: 'b', label: 'b', ipa: 'b', say: 'buh' },
  { id: 'd', label: 'd', ipa: 'd', say: 'duh' },
  { id: 'f', label: 'f', ipa: 'fːː', say: 'fff' },
  { id: 'g', label: 'g', ipa: 'g', say: 'guh' },
  { id: 'h', label: 'h', ipa: 'h', say: 'huh' },
  { id: 'j', label: 'j', ipa: 'dʒ', say: 'juh' },
  { id: 'k', label: 'k', ipa: 'k', say: 'kuh' },
  { id: 'l', label: 'l', ipa: 'lːː', say: 'lll' },
  { id: 'm', label: 'm', ipa: 'mːː', say: 'mmm' },
  { id: 'n', label: 'n', ipa: 'nːː', say: 'nnn' },
  { id: 'p', label: 'p', ipa: 'p', say: 'puh' },
  { id: 'r', label: 'r', ipa: 'ɹːː', say: 'rrr' },
  { id: 's', label: 's', ipa: 'sːː', say: 'sss' },
  { id: 't', label: 't', ipa: 't', say: 'tuh' },
  { id: 'v', label: 'v', ipa: 'vːː', say: 'vvv' },
  { id: 'w', label: 'w', ipa: 'w', say: 'wuh' },
  { id: 'y', label: 'y', ipa: 'j', say: 'yuh' },
  { id: 'z', label: 'z', ipa: 'zːː', say: 'zzz' },
  { id: 'ks', label: 'ks', ipa: 'ks', say: 'ks' },
  { id: 'kw', label: 'kw', ipa: 'kw', say: 'kwuh' },
  { id: 'ch', label: 'ch', ipa: 'tʃ', say: 'chuh' },
  { id: 'sh', label: 'sh', ipa: 'ʃːː', say: 'shh' },
  { id: 'th', label: 'th', ipa: 'θːː', say: 'th' },
  { id: 'ng', label: 'ng', ipa: 'ŋːː', say: 'ng' },
  // Short vowels
  { id: 'a', label: 'a', ipa: 'æː', say: 'aah' },
  { id: 'e', label: 'e', ipa: 'ɛː', say: 'eh' },
  { id: 'i', label: 'i', ipa: 'ɪː', say: 'ih' },
  { id: 'o', label: 'o', ipa: 'ɑː', say: 'ah' },
  { id: 'u', label: 'u', ipa: 'ʌː', say: 'uh' },
  // Long vowels (they say their name)
  { id: 'long-a', label: 'ā', ipa: 'eɪ', say: 'ay' },
  { id: 'long-e', label: 'ē', ipa: 'iː', say: 'ee' },
  { id: 'long-i', label: 'ī', ipa: 'aɪ', say: 'eye' },
  { id: 'long-o', label: 'ō', ipa: 'oʊ', say: 'oh' },
  { id: 'long-u', label: 'ū', ipa: 'juː', say: 'you' },
  // Other vowel sounds
  { id: 'ar', label: 'ar', ipa: 'ɑɹ', say: 'ar' },
  { id: 'or', label: 'or', ipa: 'ɔɹ', say: 'or' },
  { id: 'er', label: 'er', ipa: 'ɝː', say: 'er' },
  { id: 'oi', label: 'oi', ipa: 'ɔɪ', say: 'oy' },
  { id: 'ow', label: 'ow', ipa: 'aʊ', say: 'ow' },
  { id: 'oo', label: 'oo', ipa: 'uː', say: 'oo' },
  { id: 'uu', label: 'oo', ipa: 'ʊ', say: 'uh' },
  { id: 'aw', label: 'aw', ipa: 'ɔː', say: 'aw' },
];

export const PHONEMES: Record<string, Phoneme> = Object.fromEntries(list.map((p) => [p.id, p]));
export const PHONEME_LIST = list;

export function phoneme(id: string): Phoneme {
  const p = PHONEMES[id];
  if (!p) throw new Error(`Unknown sound: ${id}`);
  return p;
}

/** "/m/" */
export const slashed = (id: string) => `/${phoneme(id).label}/`;
