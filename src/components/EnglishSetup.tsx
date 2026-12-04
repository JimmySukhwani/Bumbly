import { curriculum } from '../curriculum';
import { focusList, type EnglishSettings } from '../profiles/model';
import { Choice, ChoiceGroup } from './Choice';

interface Props {
  settings: EnglishSettings;
  onChange: (patch: Partial<EnglishSettings>) => void;
}

export function EnglishSetup({ settings: e, onChange }: Props) {
  const focus = focusList(e.grade, e.skill);
  return (
    <div className="settings-card">
      <ChoiceGroup id="e-grade" title="1. Grade">
        <div className="row">
          {curriculum.grades.map((g) => (
            <Choice key={g.id} className="grow big fredoka" selected={e.grade === g.id} onSelect={() => onChange({ grade: g.id })}>
              {g.short}
            </Choice>
          ))}
        </div>
      </ChoiceGroup>

      <ChoiceGroup id="e-skill" title="2. Skill">
        <div className="grid grid-4">
          {curriculum.english.skills.map((s) => {
            const list = s.focus[e.grade];
            return (
              <Choice
                key={s.id}
                className="card-choice skill"
                selected={e.skill === s.id}
                disabled={!list}
                onSelect={() => onChange({ skill: s.id })}
              >
                <span className="choice-title small">{s.label}</span>
                <span className="choice-note">{list ? list.map((f) => f.label).join(', ') : 'Not in this grade'}</span>
              </Choice>
            );
          })}
        </div>
      </ChoiceGroup>

      <ChoiceGroup
        id="e-focus"
        title={
          <>
            3. Focus <span className="group-hint">· follows the order taught in class</span>
          </>
        }
      >
        <div className="row wrap">
          {focus.map((f) => (
            <Choice key={f.id} className="pill" selected={e.focus === f.id} onSelect={() => onChange({ focus: f.id })}>
              {f.label}
            </Choice>
          ))}
        </div>
      </ChoiceGroup>

      <ChoiceGroup id="e-count" title="4. How many questions">
        <div className="row">
          {curriculum.math.counts.map((n) => (
            <Choice key={n} className="count" selected={e.count === n} onSelect={() => onChange({ count: n })}>
              {n}
            </Choice>
          ))}
        </div>
      </ChoiceGroup>
    </div>
  );
}
