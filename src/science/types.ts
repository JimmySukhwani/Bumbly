// Science pictures drawn for Bumbly as SVG (src/science/ui/SciView.tsx).
// Each is one member of `Diagram`, carried by the topic Visual { kind: 'sci' }.

/** Plant parts in 1st grade (S1L1): root, stem, leaf, flower. */
export type PlantPart = 'root' | 'stem' | 'leaf' | 'flower';

/** Life-cycle stages that have no emoji, drawn as SVG. */
export type StageIcon = 'chrysalis' | 'frogeggs' | 'tadpole' | 'froglet' | 'seed';

/** A stage in a life cycle: an emoji or a drawn icon, and its name. */
export interface Stage {
  name: string;
  emoji?: string;
  icon?: StageIcon;
}

export type WeatherTool = 'thermometer' | 'windvane' | 'raingauge' | 'barometer' | 'anemometer';

export type Diagram =
  /** A plant with roots, stem, leaves and a flower; mark: the part with an arrow. */
  | { d: 'plant'; mark?: PlantPart; color: string }
  /** The moon as it looks on day `day` of its 8-step cycle (0 new, 2 first quarter, 4 full, 6 last quarter). */
  | { d: 'moon'; day: number }
  /** A row of moon shapes; null is the "?" box. */
  | { d: 'moonrow'; days: (number | null)[] }
  /** A stick in the sun at a time of day, with its shadow (sun: morning in the east, left). */
  | { d: 'shadow'; time: 'morning' | 'noon' | 'afternoon'; sun: boolean }
  /** Two bar magnets end to end. Each is "NS" (N on the left) or "SN". */
  | { d: 'magnets'; left: 'NS' | 'SN'; right: 'NS' | 'SN' }
  /** A thermometer reading `f` degrees Fahrenheit (0 to 110). */
  | { d: 'thermo'; f: number }
  /** A weather tool. */
  | { d: 'tool'; tool: WeatherTool }
  /** A light shining on a thing; shadow: which side its shadow falls (none: not drawn). */
  | { d: 'flash'; light: 'left' | 'right'; shadow?: 'left' | 'right'; emoji: string }
  /** One life-cycle stage. */
  | { d: 'stage'; stage: Stage }
  /** A life cycle in order with arrows, looping back; null is the "?" box. */
  | { d: 'cycle'; stages: (Stage | null)[] }
  /** A rock: size 1–3, a colour name and a texture. */
  | { d: 'rock'; size: 1 | 2 | 3; color: 'gray' | 'brown' | 'red' | 'white' | 'black'; rough: boolean }
  /** The water cycle: sun, ocean, cloud, mountain; mark: the step shown as "?". */
  | { d: 'watercycle'; mark?: WaterStep }
  /** A battery, wires and a bulb. gap: where the circuit is open (none: closed, the bulb is lit). mark: a part with an arrow. */
  | { d: 'circuit'; gap: 'none' | 'switch' | 'wire'; mark?: CircuitPart }
  /** A plant or an animal cell; mark: the part with an arrow. */
  | { d: 'cell'; kind: 'plant' | 'animal'; mark?: CellPart }
  /** A food chain: the sun, then living things, with arrows (energy flows along them). null is "?". */
  | { d: 'chain'; links: ({ e: string; n: string } | null)[] }
  /** A simple machine. */
  | { d: 'machine'; m: Machine }
  /** A kind of cloud. */
  | { d: 'cloud'; kind: 'cirrus' | 'cumulus' | 'stratus' }
  /** A weather-map front symbol. */
  | { d: 'front'; kind: 'cold' | 'warm' | 'stationary' };

export type WaterStep = 'evaporation' | 'condensation' | 'precipitation' | 'collection';
export type CircuitPart = 'battery' | 'bulb' | 'wire' | 'switch';
export type CellPart = 'cell wall' | 'cell membrane' | 'nucleus' | 'cytoplasm' | 'chloroplast';
export type Machine = 'lever' | 'pulley' | 'wedge' | 'inclined plane' | 'wheel and axle' | 'screw';
