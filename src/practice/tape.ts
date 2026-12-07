import { formatNumber, type MathQuestion } from '../math/generator';
import type { Visual } from '../topics/types';

/**
 * The tape diagram for an add or subtract question (Eureka Math² draws these in every grade).
 * Adding: two parts, the whole is "?". Taking away: the whole on top, one part known, one part "?".
 * Each part is drawn to scale, but never thinner than a third of the tape, so its number fits.
 */
export function tapeFor(q: MathQuestion): Extract<Visual, { kind: 'tape' }> {
  const whole = q.op === '+' ? q.answer : q.a;
  const [p1, p2] = q.op === '+' ? [q.a, q.b] : [q.b, q.answer];
  const size = (n: number) => Math.max(n, whole / 3, 1);
  const f = formatNumber;
  return {
    kind: 'tape',
    rows: [{ parts: [{ n: size(p1), text: f(p1) }, { n: size(p2), text: q.op === '+' ? f(p2) : '?' }] }],
    total: q.op === '+' ? '?' : f(whole),
  };
}

/** What the tape says, for the hint. */
export function tapeHint(q: MathQuestion): string {
  const f = formatNumber;
  return q.op === '+'
    ? `The two parts are ${f(q.a)} and ${f(q.b)}. Put the parts together to find the whole tape.`
    : `The whole tape is ${f(q.a)}. One part is ${f(q.b)}. Take the part away from the whole to find the other part: ${f(q.a)} − ${f(q.b)}.`;
}
