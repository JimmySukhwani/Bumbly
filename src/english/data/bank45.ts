// The shape of the grade 4–5 question banks (grammar, vocabulary, word study).
// Every item is written fresh for Bumbly.

export interface BankItem {
  /** A sentence shown above the question: **word** is bold, ___ is a blank. Optional. */
  sentence?: string;
  /** The question */
  q: string;
  /** 3 or 4 choices; the FIRST is the right one (the app shuffles them) */
  options: string[];
  /** Shown after two misses: a strategy or a reminder of the rule, never the answer itself */
  hint: string;
}
