import { curriculum, type GradeId } from '../curriculum';
import { levelsForGrade, pickedStrategies, regroupForGrade, strategiesForGrade, toggleStrategy, type MathSettings } from '../profiles/model';
import { ADD_SUB, topicFocusList, topicsForGrade } from '../topics/registry';
import { Choice, ChoiceGroup } from './Choice';
import { StrategyIcon } from './Icons';

interface Props {
  settings: MathSettings;
  /** The kid's grade: only the topics, levels and strategies that fit it are shown (PLAN.md 3b, 3c) */
  grade: GradeId;
  onChange: (patch: Partial<MathSettings>) => void;
}

export function MathSetup({ settings: m, grade, onChange }: Props) {
  const c = curriculum.math;
  const topics = topicsForGrade(grade);
  const addSub = m.topic === ADD_SUB;

  return (
    <div className="settings-card">
      <ChoiceGroup id="m-topic" title="1. What to practice">
        <div className="grid grid-4">
          {topics.map((t) => {
            const list = topicFocusList(t.id, grade);
            return (
              <Choice key={t.id} className="card-choice skill" selected={m.topic === t.id} onSelect={() => onChange({ topic: t.id })}>
                <span className="choice-title small">{t.label}</span>
                <span className="choice-note">{t.id === ADD_SUB ? t.note : list.map((f) => f.label).join(', ')}</span>
              </Choice>
            );
          })}
        </div>
      </ChoiceGroup>

      {addSub ? <AddSubSettings m={m} grade={grade} onChange={onChange} /> : <FocusSettings m={m} grade={grade} onChange={onChange} />}

      <ChoiceGroup id="m-count" title={`${addSub ? 5 : 3}. How many questions`}>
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

function FocusSettings({ m, grade, onChange }: { m: MathSettings; grade: GradeId; onChange: Props['onChange'] }) {
  const focus = topicFocusList(m.topic, grade);
  return (
    <ChoiceGroup
      id="m-focus"
      title={
        <>
          2. Focus <span className="group-hint">· follows the order taught in class</span>
        </>
      }
    >
      <div className="row wrap">
        {focus.map((f) => (
          <Choice key={f.id} className="pill" selected={m.focus === f.id} onSelect={() => onChange({ focus: f.id })}>
            {f.label}
          </Choice>
        ))}
      </div>
    </ChoiceGroup>
  );
}

function AddSubSettings({ m, grade, onChange }: { m: MathSettings; grade: GradeId; onChange: Props['onChange'] }) {
  const c = curriculum.math;
  const levels = levelsForGrade(grade);
  const strategies = strategiesForGrade(grade);
  const showRegroup = regroupForGrade(grade);
  const picked = pickedStrategies(m);
  // "Easy only", "Easy and Medium", "Up to Hard", from the levels this grade sees.
  const fitNote = (fitsLevels: string[]) => {
    const names = levels.filter((l) => fitsLevels.includes(l.id)).map((l) => l.label);
    if (names.length === 0) return '';
    if (names.length === 1) return `${names[0]} only`;
    if (names.length === 2) return `${names[0]} and ${names[1]}`;
    return `Up to ${names[names.length - 1]}`;
  };
  return (
    <>
      <ChoiceGroup id="m-op" title="2. Add or subtract">
        <div className="row">
          {c.operations.map((o) => (
            <Choice key={o.id} className="grow big" selected={m.operation === o.id} onSelect={() => onChange({ operation: o.id })}>
              {o.label}
            </Choice>
          ))}
        </div>
      </ChoiceGroup>

      <ChoiceGroup id="m-level" title="3. Level">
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

      <ChoiceGroup id="m-strategy" title={<>4. Strategy <span className="group-hint">tap one or more</span></>}>
        <div className="grid grid-4">
          {strategies.map((s) => {
            const fits = s.levels.includes(m.level);
            const on = s.id === 'mix' ? picked === 'all' : picked !== 'all' && picked.includes(s.id);
            return (
              <Choice key={s.id} className="strategy" selected={on} disabled={!fits} onSelect={() => onChange(toggleStrategy(m, s.id))}>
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
    </>
  );
}
