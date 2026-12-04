// Sight words by grade. Georgia names no list, so these follow the common Dolch
// grade bands (PLAN.md, open decision 2) until the school's own list is known.

export const SIGHT: Record<'prek' | 'k' | 'g1' | 'g2', string[]> = {
  prek: ['a', 'I', 'the', 'see', 'go', 'me', 'my', 'we', 'up', 'is', 'it', 'can', 'and', 'look', 'to', 'in', 'you', 'mom', 'dad', 'yes', 'no', 'red', 'big', 'run'],
  k: [
    'all', 'am', 'are', 'at', 'ate', 'be', 'but', 'came', 'did', 'do', 'eat', 'four', 'get', 'good', 'have', 'he', 'into', 'like',
    'must', 'new', 'now', 'on', 'our', 'out', 'please', 'ran', 'ride', 'saw', 'say', 'she', 'so', 'soon', 'that', 'there', 'they',
    'this', 'too', 'under', 'want', 'was', 'well', 'went', 'what', 'white', 'who', 'will', 'with', 'said', 'here', 'come',
  ],
  g1: [
    'after', 'again', 'an', 'any', 'as', 'ask', 'by', 'could', 'every', 'fly', 'from', 'give', 'going', 'had', 'has', 'her', 'him',
    'his', 'how', 'just', 'know', 'let', 'live', 'may', 'of', 'old', 'once', 'open', 'over', 'put', 'round', 'some', 'stop', 'take',
    'thank', 'them', 'then', 'think', 'walk', 'were', 'when',
  ],
  g2: [
    'always', 'around', 'because', 'been', 'before', 'best', 'both', 'buy', 'call', 'cold', 'does', "don't", 'fast', 'first', 'five',
    'found', 'gave', 'goes', 'green', 'its', 'made', 'many', 'off', 'or', 'pull', 'read', 'right', 'sing', 'sit', 'sleep', 'tell',
    'their', 'these', 'those', 'upon', 'us', 'use', 'very', 'wash', 'which', 'why', 'wish', 'work', 'would', 'write', 'your',
  ],
};

/** Names for "Find your name" (Pre-K), used as the wrong choices. */
export const OTHER_NAMES = ['Ava', 'Ben', 'Leo', 'Mia', 'Zoe', 'Sam', 'Max', 'Ivy', 'Owen', 'Nora', 'Eli', 'Ruby', 'Jack', 'Lily', 'Theo', 'Rosa'];

/** Grade 3 tricky spellings: the word, two wrong spellings (never real words), and a tip. */
export const TRICKY: { word: string; wrong: [string, string]; tip: string }[] = [
  { word: 'because', wrong: ['becuz', 'becaus'], tip: 'Big elephants can always understand small elephants: b-e-c-a-u-s-e.' },
  { word: 'friend', wrong: ['freind', 'frend'], tip: 'A friend is there to the end: fri-END.' },
  { word: 'again', wrong: ['agen', 'agian'], tip: 'It ends with the word "gain": a-gain.' },
  { word: 'people', wrong: ['peple', 'poeple'], tip: 'p-e-o: the e comes before the o.' },
  { word: 'could', wrong: ['cood', 'culd'], tip: 'Could, would and should all end in -ould.' },
  { word: 'would', wrong: ['woud', 'wuld'], tip: 'Could, would and should all end in -ould.' },
  { word: 'should', wrong: ['shuld', 'shoud'], tip: 'Could, would and should all end in -ould.' },
  { word: 'through', wrong: ['throo', 'throgh'], tip: 'It has "rough" inside: th-rough.' },
  { word: 'thought', wrong: ['thot', 'thougt'], tip: 'It ends in -ought, like bought and brought.' },
  { word: 'enough', wrong: ['enuff', 'enogh'], tip: 'The /f/ sound is spelled gh, like in tough.' },
  { word: 'laugh', wrong: ['laf', 'lauf'], tip: 'The /f/ sound is spelled gh: l-a-u-g-h.' },
  { word: 'answer', wrong: ['anser', 'ansewr'], tip: 'It has a silent w: an-s-w-er.' },
  { word: 'beautiful', wrong: ['beutiful', 'butiful'], tip: 'It starts with b-e-a-u, then -tiful.' },
  { word: 'believe', wrong: ['beleive', 'belive'], tip: 'Never believe a lie: be-LIE-ve.' },
  { word: 'different', wrong: ['diffrent', 'diferent'], tip: 'Say all three parts: dif-fer-ent.' },
  { word: 'favorite', wrong: ['favrite', 'faverite'], tip: 'Say all three parts: fa-vor-ite.' },
  { word: 'early', wrong: ['erly', 'earley'], tip: 'It starts with "ear": ear-ly.' },
  { word: 'minute', wrong: ['minit', 'minnut'], tip: 'Two parts: min-ute.' },
  { word: 'busy', wrong: ['bizzy', 'buisy'], tip: 'The /i/ sound is spelled u: b-u-s-y.' },
  { word: 'many', wrong: ['meny', 'manny'], tip: 'The /e/ sound is spelled a: m-a-n-y.' },
  { word: 'said', wrong: ['sed', 'siad'], tip: 'a comes before i: s-a-i-d.' },
  { word: 'once', wrong: ['wunce', 'onse'], tip: 'It starts with "one": on-ce.' },
  { word: 'where', wrong: ['whare', 'wher'], tip: 'It has "here" inside: w-here.' },
  { word: 'every', wrong: ['evry', 'evrey'], tip: 'It has "ever" inside: ever-y.' },
  { word: 'question', wrong: ['qestion', 'questoin'], tip: 'q is always followed by u, and it ends in -tion.' },
  { word: 'library', wrong: ['libary', 'liberry'], tip: 'Say both r sounds: li-brar-y.' },
];
