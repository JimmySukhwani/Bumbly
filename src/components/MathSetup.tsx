import { curriculum } from '../curriculum';
import type { MathSettings } from '../profiles/model';
import { Choice, ChoiceGroup } from './Choice';
import { StrategyIcon } from './Icons';

interface Props {
  settings: MathSettings;
  onChange: (patch: Partial<MathSettings>) => void;
}

export function MathSetup({ settings: m, onChange }: Props) {
  const c = curriculum.math;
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
          {c.levels.map((l) => (
            <Choice key={l.id} className="card-choice" selected={m.level === l.id} onSelect={() => onChange({ level: l.id })}>
              <span className="choice-title">{l.label}</span>
              <span className="choice-sub">{l.digits}</span>
              <span className="choice-note">{l.fits}</span>
            </Choice>
          ))}
        </div>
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
      </ChoiceGroup>

      <ChoiceGroup id="m-strategy" title="3. Strategy">
        <div className="grid grid-4">
          {c.strategies.map((s) => {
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
                  {!fits && s.note && <span className="strategy-note">{s.note}</span>}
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
