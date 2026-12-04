/** Digits of n from the ones place up: 503 -> [3, 0, 5]. */
export function digitsOf(n: number): number[] {
  const d: number[] = [];
  do {
    d.push(n % 10);
    n = Math.floor(n / 10);
  } while (n > 0);
  return d;
}

export interface ColumnInfo {
  /** Places (0 = ones, 1 = tens…) where a ten is made (addition) or broken (subtraction). */
  regroupPlaces: number[];
  /** Subtraction only: a ten is broken from a place that holds a zero, as in 503 − 186. */
  acrossZero: boolean;
}

/** Works a problem column by column, the way a child does with stacking. */
export function columnInfo(a: number, b: number, op: '+' | '-'): ColumnInfo {
  const da = digitsOf(a);
  const db = digitsOf(b);
  const n = Math.max(da.length, db.length);
  const regroupPlaces: number[] = [];
  let acrossZero = false;

  if (op === '+') {
    let carry = 0;
    for (let i = 0; i < n; i++) {
      const s = (da[i] ?? 0) + (db[i] ?? 0) + carry;
      carry = s >= 10 ? 1 : 0;
      if (carry) regroupPlaces.push(i);
    }
    return { regroupPlaces, acrossZero };
  }

  let borrow = 0;
  for (let i = 0; i < n; i++) {
    const top = (da[i] ?? 0) - borrow;
    const needs = top < (db[i] ?? 0);
    if (needs) {
      regroupPlaces.push(i);
      // The ten comes from the next place. If that place is 0, the child must
      // first break a ten (or hundred) there too.
      if (i + 1 < da.length && da[i + 1] === 0) acrossZero = true;
    }
    borrow = needs ? 1 : 0;
  }
  return { regroupPlaces, acrossZero };
}
