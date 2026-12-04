/** One piece of something the app says: words for the voice, a sound clip, or a short pause. */
export type SayPart = string | { s: string } | { gap: number };

/** What the child sees and what the app says out loud. */
export interface Prompt {
  text: string;
  say: SayPart[];
}

export interface Option {
  id: string;
  /** A word or number, shown on the button */
  text?: string;
  /** A picture */
  emoji?: string;
  /** A big letter */
  letter?: string;
  /** Said or played when the option is tapped */
  say?: SayPart[];
}

interface Base {
  /** Unique within a set */
  key: string;
  prompt: Prompt;
  /** Shown and said after two misses */
  hint: Prompt;
  /** For the end screen: "hat rhymes with cat" */
  summary: string;
}

/** A short story or article to read before the question. */
export interface Passage {
  title: string;
  emoji?: string;
  /** Paragraphs. **word** is shown in bold (a glossary word). */
  paragraphs: string[];
  /** A caption under the picture */
  caption?: string;
  glossary?: { word: string; meaning: string }[];
}

/** Tap one of a few pictures, letters, words, sounds or numbers. */
export interface PickQuestion extends Base {
  kind: 'pick';
  /** The picture or letter being asked about, if any */
  subject?: { emoji?: string; letter?: string; say?: SayPart[] };
  layout: 'pictures' | 'letters' | 'words' | 'sounds' | 'numbers' | 'sentences';
  /** A sentence to look at (grammar, vocabulary): **word** is bold, ___ is a blank */
  sentence?: string;
  passage?: Passage;
  options: Option[];
  answer: number;
  /** Show the clap button (syllables) */
  clap?: boolean;
}

export interface Slot {
  /** The right tile for this box */
  g: string;
  /** A silent letter (the e in cake) */
  silent?: boolean;
  /** Already filled in, not part of the answer (the c and t in c_t) */
  given?: boolean;
}

/** Build a word from letter tiles, one sound per box. */
export interface BuildQuestion extends Base {
  kind: 'build';
  word: string;
  emoji?: string;
  slots: Slot[];
  /** Tiles to choose from, in the order shown */
  tiles: string[];
  /** Tiles are syllables (cup + cake), not sounds */
  chunks?: boolean;
}

export type EnglishQuestion = PickQuestion | BuildQuestion;
