// A tab's first screen: one card per course. Coding and Smart & Safe both use it.

import { SpeakerIcon } from '../../components/Icons';
import { MapChip } from '../../path/PathMap';
import { speak } from '../../practice/ui/speech';
import type { CourseInfo } from '../courses';
import { kidProgress, type ProgressData } from '../progress';
import './coding.css';

interface Props<Id extends string> {
  /** The tab's courses, in card order */
  courses: CourseInfo<Id>[];
  /** "Coding progress" */
  label: string;
  kidName: string;
  kidId: string;
  data: Record<Id, ProgressData>;
  /** Across every course */
  xp: number;
  streak: number;
  onPick: (course: Id) => void;
}

export function CodingHome<Id extends string>({ courses, label, kidName, kidId, data, xp, streak, onPick }: Props<Id>) {
  return (
    <div className="cd-home">
      <div className="py-stats" aria-label={label}>
        <MapChip icon="🔥" value={streak} unit={`day${streak === 1 ? '' : 's'}`} title="Days in a row" />
        <MapChip icon="⚡" value={xp} unit="XP" title="XP" />
      </div>
      <h2 className="cd-title">What do you want to learn, {kidName}?</h2>
      <div className="cd-cards">
        {courses.map((c) => {
          const ready = c.path !== null;
          const done = ready ? c.path!.ids.filter((id) => (kidProgress(data[c.id], kidId).done[id] ?? 0) > 0).length : 0;
          const total = ready ? c.path!.ids.length : 0;
          return (
            <div key={c.id} className={`cd-card${ready ? '' : ' soon'}`} style={{ ['--course' as string]: c.color }}>
              <button type="button" className="cd-card-main" disabled={!ready} onClick={() => onPick(c.id)}>
                <span className="cd-emoji" aria-hidden="true">
                  {c.emoji}
                </span>
                <span className="cd-text">
                  <strong>{c.title}</strong>
                  <span>{c.about}</span>
                  <small>{c.hint}</small>
                </span>
                {ready ? (
                  <span className="cd-progress">
                    <span className="cd-bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label={`${c.title} lessons done`}>
                      <span style={{ width: `${(done / total) * 100}%` }} />
                    </span>
                    <span className="cd-count">
                      {done === 0 ? `${c.units.length} level${c.units.length === 1 ? '' : 's'} · Start` : done === total ? 'All done! Practice again' : `${done} of ${total} lessons`}
                    </span>
                  </span>
                ) : (
                  <span className="cd-soon">Coming soon</span>
                )}
              </button>
              <button type="button" className="py-icon-btn cd-speak" aria-label={`Read about ${c.title}`} onClick={() => speak(`${c.title}. ${c.about}${ready ? '' : ' Coming soon.'}`)}>
                <SpeakerIcon />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Above a course's map: back to the course cards. */
export function BackToCourses({ onBack }: { onBack: () => void }) {
  return (
    <button type="button" className="cd-back" onClick={onBack}>
      ← All courses
    </button>
  );
}
