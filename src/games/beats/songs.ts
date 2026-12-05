// Bee Beats tunes: old public-domain nursery songs, written as notes. Each right tap
// plays the next note, so the child plays the song. No audio files: the app makes the tones.

export interface Note {
  /** Note name: "C4", "G3", "F#4" */
  n: string;
  /** Length in beats */
  b: number;
}

export interface Song {
  id: string;
  title: string;
  notes: Note[];
}

/** "C4 G4:2 D4:0.5" → notes (a beat count after the colon; 1 when left out). */
export function parseNotes(spec: string): Note[] {
  return spec
    .trim()
    .split(/\s+/)
    .map((tok) => {
      const [n, b] = tok.split(':');
      if (!/^[A-G]#?[2-6]$/.test(n)) throw new Error(`bad note "${tok}"`);
      return { n, b: b ? Number(b) : 1 };
    });
}

const STEP: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** The note's pitch in Hz (A4 = 440). */
export function noteFreq(n: string): number {
  const m = n.match(/^([A-G])(#?)(\d)$/);
  if (!m) throw new Error(`bad note "${n}"`);
  const midi = 12 * (Number(m[3]) + 1) + STEP[m[1]] + (m[2] ? 1 : 0);
  return 440 * Math.pow(2, (midi - 69) / 12);
}

const song = (id: string, title: string, spec: string): Song => ({ id, title, notes: parseNotes(spec) });

export const SONGS: Song[] = [
  song(
    'twinkle',
    'Twinkle, Twinkle, Little Star',
    'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2',
  ),
  song('mary', 'Mary Had a Little Lamb', 'E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 G4 G4:2 E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4:3'),
  song(
    'row',
    'Row, Row, Row Your Boat',
    'C4:1.5 C4:1.5 C4 D4:0.5 E4:1.5 E4 D4:0.5 E4 F4:0.5 G4:3 C5:0.5 C5:0.5 C5:0.5 G4:0.5 G4:0.5 G4:0.5 E4:0.5 E4:0.5 E4:0.5 C4:0.5 C4:0.5 C4:0.5 G4 F4:0.5 E4 D4:0.5 C4:3',
  ),
  song('london', 'London Bridge', 'G4:1.5 A4:0.5 G4 F4 E4 F4 G4:2 D4 E4 F4:2 E4 F4 G4:2 G4:1.5 A4:0.5 G4 F4 E4 F4 G4:2 D4:2 G4:2 E4 C4:3'),
  song('farm', 'Old MacDonald', 'C4 C4 C4 G3 A3 A3 G3:2 E4 E4 D4 D4 C4:3 G3 C4 C4 C4 G3 A3 A3 G3:2 E4 E4 D4 D4 C4:3'),
  song('joy', 'Ode to Joy', 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:0.5 C4:2'),
  song('buns', 'Hot Cross Buns', 'E4 D4 C4:2 E4 D4 C4:2 C4:0.5 C4:0.5 C4:0.5 C4:0.5 D4:0.5 D4:0.5 D4:0.5 D4:0.5 E4 D4 C4:2'),
];

/** The ABC song (the Twinkle tune): one note per letter, A to Z. */
export const ABC_SONG: Song = song(
  'abc',
  'The ABC Song',
  'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4:0.5 D4:0.5 D4:0.5 D4:0.5 C4:2 G4 G4 F4:2 E4 E4 D4:2 G4:1.5 F4 E4:1.5 D4:2',
);
