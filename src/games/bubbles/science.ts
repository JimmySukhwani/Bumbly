// Science Bubbles: Bubble Pop for Science. "Pop the living things", "Pop the
// conductors". The things come from the same sorting bins the Science questions use
// (src/science/makers), where each thing sits in exactly one bin, so a bubble is
// right or wrong with no doubt. Wrong bubbles come from the other bins of the same set.

import type { GradeId } from '../../curriculum';
import { randInt, type Rng } from '../../math/random';
import type { Bins, Thing } from '../../science/kit';
import { DAYNIGHT, FASTSLOW, HARDSOFT, LIVING, MATERIALS, MOVES, PLANTANIMAL, SINKFLOAT } from '../../science/makers/early';
import { CHANGE, COND, GROUPS, ROLES, SEE, VERT } from '../../science/makers/g45';
import { HEAT } from '../../science/makers/g3';
import { BORN, FLEX, LIGHT, LOUD, MAGNETIC, STATES } from '../../science/makers/primary';
import type { Bubble, Rule, RuleMaker } from './rules';

/** Longest name that fits in a bubble (two short lines under the picture). */
export const MAX_NAME = 18;
/** A bin is a rule only if it has at least this many things that fit in a bubble. */
const MIN_YES = 3;

const pickOne = <T>(rng: Rng, list: readonly T[]): T => list[randInt(rng, 0, list.length - 1)];
const fits = (t: Thing) => t.n.length <= MAX_NAME;

/** One set of bins, and what each bin's rule says (a bin with no text is not a rule). */
interface Sort {
  bins: Bins;
  text: (string | null)[];
}

const SORTS: Record<string, Sort> = {
  living: { bins: LIVING, text: ['Pop the living things', 'Pop the things that are not alive'] },
  float: { bins: SINKFLOAT, text: ['Pop the things that sink', 'Pop the things that float'] },
  daynight: { bins: DAYNIGHT, text: ['Pop the daytime things', 'Pop the nighttime things'] },
  plantanimal: { bins: PLANTANIMAL, text: ['Pop the plants', 'Pop the animals'] },
  material: {
    bins: MATERIALS,
    text: ['Pop things made of metal', 'Pop things made of wood', 'Pop things made of paper', 'Pop things made of cloth', 'Pop things made of plastic', 'Pop things made of clay'],
  },
  hardsoft: { bins: HARDSOFT, text: ['Pop the hard things', 'Pop the soft things'] },
  fastslow: { bins: FASTSLOW, text: ['Pop the fast movers', 'Pop the slow movers'] },
  moves: { bins: MOVES, text: ['Pop animals that fly', 'Pop animals that swim', 'Pop animals that crawl or slither', 'Pop animals that walk'] },
  magnet: { bins: MAGNETIC, text: ['Pop things a magnet pulls', 'Pop things a magnet will not pull'] },
  light: { bins: LIGHT, text: ['Pop things that give off light', 'Pop things that make no light'] },
  loud: { bins: LOUD, text: ['Pop the loud sounds', 'Pop the soft sounds'] },
  states: { bins: STATES, text: ['Pop the solids', 'Pop the liquids', 'Pop the gases'] },
  flex: { bins: FLEX, text: ['Pop things that bend easily', 'Pop the stiff things'] },
  born: { bins: BORN, text: ['Pop animals born alive', 'Pop animals that hatch from eggs'] },
  heat: { bins: HEAT, text: ['Pop things that give off heat', 'Pop things that give off no heat'] },
  see: { bins: SEE, text: ['Pop the transparent things', 'Pop the translucent things', 'Pop the opaque things'] },
  roles: { bins: ROLES, text: ['Pop the producers', 'Pop the consumers', 'Pop the decomposers'] },
  cond: { bins: COND, text: ['Pop the conductors', 'Pop the insulators'] },
  vert: { bins: VERT, text: ['Pop the vertebrates', 'Pop the invertebrates'] },
  groups: { bins: GROUPS, text: ['Pop the fish', 'Pop the amphibians', 'Pop the reptiles', 'Pop the birds', 'Pop the mammals'] },
  change: { bins: CHANGE, text: ['Pop the physical changes', 'Pop the chemical changes'] },
};

const bubble = (t: Thing, right: boolean): Bubble => ({ label: t.n, emoji: t.e, say: t.n, right });

/** Bins of a set that can be a rule: enough short things, and short things elsewhere to be wrong. */
export function ruleBins(set: string): number[] {
  const s = SORTS[set];
  return s.text
    .map((text, i) => ({ text, i }))
    .filter(({ text, i }) => text && s.bins.items[i].filter(fits).length >= MIN_YES && s.bins.items.some((list, j) => j !== i && list.some(fits)))
    .map(({ i }) => i);
}

const sortRule =
  (set: string): RuleMaker =>
  (rng) => {
    const s = SORTS[set];
    const bin = pickOne(rng, ruleBins(set));
    const yes = s.bins.items[bin].filter(fits);
    const no = s.bins.items.filter((_, j) => j !== bin).flat().filter(fits);
    return {
      id: `${set}-${bin}`,
      text: s.text[bin]!,
      yes: (r) => bubble(pickOne(r, yes), true),
      no: (r) => bubble(pickOne(r, no), false),
    };
  };

const rules = (...sets: string[]) => sets.map(sortRule);

/** The sets each grade plays, matched to what that grade studies (PLAN.md section 7b). */
export const SCIENCE_RULES: Record<GradeId, RuleMaker[]> = {
  prek: rules('living', 'float', 'daynight', 'plantanimal'),
  k: rules('living', 'plantanimal', 'material', 'hardsoft', 'fastslow', 'moves', 'float'),
  g1: rules('magnet', 'light', 'loud', 'moves'),
  g2: rules('states', 'flex', 'born', 'magnet'),
  g3: rules('heat', 'states', 'light', 'born'),
  g4: rules('see', 'roles', 'loud', 'heat'),
  g5: rules('cond', 'vert', 'groups', 'change'),
};

/** Every set a grade can play, for tests. */
export const SCIENCE_SETS = Object.keys(SORTS);

/** Does a bubble really fit the rule? Checked against the bins, for tests. */
export function fitsScience(rule: Rule, b: Bubble): boolean {
  const [set, bin] = rule.id.split('-');
  const s = SORTS[set];
  if (!s) throw new Error(`unknown rule ${rule.id}`);
  return s.bins.items[Number(bin)].some((t) => t.n === b.say);
}
