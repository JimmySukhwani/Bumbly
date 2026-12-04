import { curriculum, type GradeId } from '../curriculum';
import { levelsForGrade, regroupForGrade, strategiesForGrade, type MathSettings } from '../profiles/model';
import { Choice, ChoiceGroup } from './Choice';
import { StrategyIcon } from './Icons';

interface Props {
  settings: MathSettings;
  /** The kid's grade: only the levels and strategies that fit it are shown (PLAN.md 3c) */
  grade: GradeId;
  onChange: (patch: Partial<MathSettings>) => void;
}

export function MathSetup({ settings: m, grade, onChange }: Props) {
  const c = curriculum.math;
  const levels = levelsForGrade(grade);
  const strategies = strategiesForGrade(grade);
  const showRegroup = regroupForGrade(grade);
  // "Easy only", "Easy and Medium", "Up to Hard", from the levels this grade sees.
  const fitNote = (fitsLevels: string[]) => {
    const names = levels.filter((l) => fitsLevels.includes(l.id)).map((l) => l.label);
    if (names.length === 0) return '';
    if (names.length === 1) return `${names[0]} only`;
    if (names.length === 2) return `${names[0]} and ${names[1]}`;
    return `Up to ${names[names.length - 1]}`;
  };
  return (
    <div className="settings-card">
      <ChoiceGroup id="m-op" title="1. What to practice">
        <div className="row">
          {c.operations.map((o) => (
            <Choice key={o.id} className="grow big" selected={m.operation === o.id} onSelect={() => onChange({ operation: o.id })}>
              {o.label}
            </Choice>
          ))}
        </div>
      </ChoiceGroup>

      <ChoiceGroup id="m-level" title="2. Level">
        <div className="grid grid-4">
          {levels.map((l) => (
            <Choice key={l.id} className="card-choice" selected={m.level === l.id} onSelect={() => onChange({ level: l.id })}>
              <span className="choice-title">{l.label}</span>
              <span className="choice-sub">{!showRegroup && l.digitsNoTen ? l.digitsNoTen : l.digits}</span>
              <span className="choice-note">{l.fits}</span>
            </Choice>
          ))}
        </div>
        {showRegroup && (
          <div className="regroup" role="group" aria-labelledby="m-regroup">
            <span id="m-regroup" className="regroup-label">
              Make or break a ten
            </span>
            {c.regroup.map((r) => (
              <Choice key={r.id} className="pill" selected={m.regroup === r.id} onSelect={() => onChange({ regroup: r.id })}>
                {r.label}
              </Choice>
            ))}
          </div>
        )}
      </ChoiceGroup>

      <ChoiceGroup id="m-strategy" title="3. Strategy">
        <div className="grid grid-4">
          {strategies.map((s) => {
            const fits = s.levels.includes(m.level);
            return (
              <Choice
                key={s.id}
                className="strategy"
                selected={m.strategy === s.id}
                disabled={!fits}
                onSelect={() => onChange({ strategy: s.id })}
              >
                <StrategyIcon id={s.id} />
                <span className="strategy-text">
                  <span>{s.label}</span>
                  {!fits && <span className="strategy-note">{fitNote(s.levels)}</span>}
                </span>
              </Choice>
            );
          })}
        </div>
      </ChoiceGroup>

      <ChoiceGroup id="m-count" title="4. How many questions">
        <div className="row">
          {c.counts.map((n) => (
            <Choice key={n} className="count" selected={m.count === n} onSelect={() => onChange({ count: n })}>
              {n}
            </Choice>
          ))}
        </div>
      </ChoiceGroup>
    </div>
  );
}
