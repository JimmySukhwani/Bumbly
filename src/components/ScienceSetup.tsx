import { curriculum, type GradeId } from '../curriculum';
import type { ScienceSettings } from '../profiles/model';
import { scienceFocusList, scienceTopicsForGrade } from '../science/registry';
import { Choice, ChoiceGroup } from './Choice';

interface Props {
  settings: ScienceSettings;
  /** Only the grade's topics and focuses are shown (PLAN.md section 7b) */
  grade: GradeId;
  onChange: (patch: Partial<ScienceSettings>) => void;
}

export function ScienceSetup({ settings: s, grade, onChange }: Props) {
  const topics = scienceTopicsForGrade(grade);
  const focus = scienceFocusList(s.topic, grade);
  return (
    <div className="settings-card">
      <ChoiceGroup id="s-topic" title="1. What to explore">
        <div className="grid grid-4">
          {topics.map((t) => (
            <Choice key={t.id} className="card-choice skill" selected={s.topic === t.id} onSelect={() => onChange({ topic: t.id })}>
              <span className="choice-title small">{t.label}</span>
              <span className="choice-note">
                {scienceFocusList(t.id, grade)
                  .map((f) => f.label)
                  .join(', ')}
              </span>
            </Choice>
          ))}
        </div>
      </ChoiceGroup>

      <ChoiceGroup
        id="s-focus"
        title={
          <>
            2. Focus <span className="group-hint">· Georgia science standards</span>
          </>
        }
      >
        <div className="row wrap">
          {focus.map((f) => (
            <Choice key={f.id} className="pill" selected={s.focus === f.id} onSelect={() => onChange({ focus: f.id })}>
              {f.label}
            </Choice>
          ))}
        </div>
      </ChoiceGroup>

      <ChoiceGroup id="s-count" title="3. How many questions">
        <div className="row">
          {curriculum.math.counts.map((n) => (
            <Choice key={n} className="count" selected={s.count === n} onSelect={() => onChange({ count: n })}>
              {n}
            </Choice>
          ))}
        </div>
      </ChoiceGroup>
    </div>
  );
}
