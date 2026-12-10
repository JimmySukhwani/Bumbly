import { useMemo, useState } from 'react';
import { curriculum } from '../curriculum';
import { Avatar } from '../components/Header';
import { BackIcon } from '../components/Icons';
import { isShown, type Kid } from '../profiles/model';
import type { History, SetRecord } from './history';
import { ago, kidStats, nextStep, type DayStats, type SubjectFilter, type TopicStats, type WeekStats } from './stats';
import './progress.css';

const SUBJECT_NAME = { math: 'Math', english: 'English', coding: 'Coding', spelling: 'Spelling', science: 'Science', smart: 'Smart & Safe' } as const;

interface Props {
  kids: Kid[];
  initialKidId: string;
  history: History;
  onClear: (kidId: string) => void;
  onBack: () => void;
}

const gradeShort = (id: string) => curriculum.grades.find((g) => g.id === id)?.short ?? id;
const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString()} ${n === 1 ? one : many}`;

export function ProgressScreen({ kids, initialKidId, history, onClear, onBack }: Props) {
  const [kidId, setKidId] = useState(initialKidId);
  const [subject, setSubject] = useState<SubjectFilter>('all');
  const kid = kids.find((k) => k.id === kidId) ?? kids[0];
  // "Now" is fixed while the page is open, so numbers don't shift under the reader.
  const [now] = useState(() => Date.now());
  const stats = useMemo(() => kidStats(history.sets, kid.id, subject, now), [history, kid.id, subject, now]);
  const next = nextStep(stats);
  const empty = stats.total.sets === 0;

  return (
    <div className="progress-page">
      <header className="pg-top">
        <button type="button" className="icon-btn" aria-label="Back" onClick={onBack}>
          <BackIcon />
        </button>
        <h1>Progress</h1>
        <div className="pg-kids" role="group" aria-label="Whose progress">
          {kids.map((k) => (
            <button key={k.id} type="button" className="kid-pill" aria-pressed={k.id === kid.id} onClick={() => setKidId(k.id)}>
              <Avatar kid={k} size={32} />
              <span className="kid-name">{k.name}</span>
            </button>
          ))}
        </div>
      </header>

      <div className="pg-filters" role="group" aria-label="Subject">
        {(['all', 'math', 'english', 'science', 'coding', 'smart', 'spelling'] as const).filter((s) => s === 'all' || isShown(s)).map((s) => (
          <button key={s} type="button" className={`pg-filter pg-${s}`} aria-pressed={subject === s} onClick={() => setSubject(s)}>
            {s === 'all' ? 'All' : SUBJECT_NAME[s]}
          </button>
        ))}
        <span className="pg-device-note">Saved on this device only</span>
      </div>

      {empty ? (
        <section className="pg-card pg-empty">
          <span aria-hidden="true">🐝</span>
          <h2>No practice yet{subject === 'all' ? '' : ` in ${SUBJECT_NAME[subject]}`}</h2>
          <p>When {kid.name} finishes a set, it shows up here: how much, how it went, and what to practice next.</p>
        </section>
      ) : (
        <>
          {next && (
            <p className="pg-next">
              <strong>Next:</strong> {next}
            </p>
          )}

          <section className="pg-tiles" aria-label="This week">
            <Tile label="Streak" value={plural(stats.streak, 'day')} note={stats.practicedToday ? 'Practiced today ✓' : 'Not yet today'} />
            <Tile label="Questions, last 7 days" value={stats.week.questions.toLocaleString()} note={vsLastWeek(stats.week.questions, stats.lastWeek.questions)} />
            <Tile label="Minutes, last 7 days" value={stats.week.minutes.toLocaleString()} note={`${plural(stats.week.days, 'day')} of practice`} />
            <Tile label="Right on first try" value={stats.week.firstTryPct === null ? '–' : `${stats.week.firstTryPct}%`} note={pctNote(stats.week, stats.lastWeek)} />
          </section>

          <section className="pg-card">
            <h2>Questions per day</h2>
            <p className="pg-sub">Last 14 days</p>
            <DayChart days={stats.days} subject={subject} />
          </section>

          <section className="pg-card">
            <h2>Skills</h2>
            <p className="pg-sub">“How it’s going” is the share right on the first try in the last 3 sets.</p>
            <TopicTable topics={stats.topics} now={now} />
          </section>

          <div className="pg-two">
            <section className="pg-card">
              <h2>Missed most often</h2>
              <p className="pg-sub">Last 30 days</p>
              {stats.missed.length ? (
                <ul className="pg-missed">
                  {stats.missed.map((m) => (
                    <li key={`${m.subject}|${m.text}`}>
                      <span className={`pg-dot pg-${m.subject}`} aria-hidden="true" />
                      <span className="pg-missed-text">{m.text}</span>
                      <span className="pg-missed-count">{m.count}×</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="pg-quiet">Nothing missed. Nice!</p>
              )}
            </section>

            <section className="pg-card">
              <h2>Recent sets</h2>
              <p className="pg-sub">Newest first</p>
              <ul className="pg-recent">
                {stats.recent.map((r) => (
                  <RecentRow key={r.id} r={r} now={now} />
                ))}
              </ul>
            </section>
          </div>

          <p className="pg-totals">
            All time: {plural(stats.total.sets, 'set')} · {plural(stats.total.questions, 'question')} · {plural(stats.total.minutes, 'minute')}
          </p>
        </>
      )}

      {history.sets.some((r) => r.kidId === kid.id) && (
        <button
          type="button"
          className="pg-clear"
          onClick={() => {
            if (window.confirm(`Delete all of ${kid.name}'s practice history on this device? This can't be undone.`)) onClear(kid.id);
          }}
        >
          Clear {kid.name}’s history
        </button>
      )}
    </div>
  );
}

function Tile({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="pg-tile">
      <span className="pg-tile-label">{label}</span>
      <span className="pg-tile-value">{value}</span>
      <span className="pg-tile-note">{note}</span>
    </div>
  );
}

function vsLastWeek(now: number, before: number): string {
  if (before === 0) return now ? 'None the week before' : 'Practice to start a streak';
  const d = now - before;
  if (d === 0) return 'Same as the week before';
  return `${d > 0 ? '▲' : '▼'} ${Math.abs(d).toLocaleString()} vs the week before`;
}

function pctNote(w: WeekStats, last: WeekStats): string {
  if (w.firstTryPct === null) return 'No sets this week';
  if (last.firstTryPct === null) return 'Hints and retries not counted';
  const d = w.firstTryPct - last.firstTryPct;
  if (d === 0) return 'Same as the week before';
  return `${d > 0 ? '▲' : '▼'} ${Math.abs(d)} points vs the week before`;
}

// ---------- Questions per day ----------

/** A round top for the axis: 10, 20, 50, 100… */
function niceMax(v: number): number {
  if (v <= 10) return 10;
  const p = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}

function DayChart({ days, subject }: { days: DayStats[]; subject: SubjectFilter }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = niceMax(Math.max(...days.map((d) => d.questions)));
  const peak = days.reduce((best, d, i) => (d.questions > days[best].questions ? i : best), 0);
  const ticks = [max, max / 2, 0];
  const tip = hover === null ? null : days[hover];
  return (
    <div className={`pg-chart pg-${subject}`}>
      <div className="pg-axis" aria-hidden="true">
        {ticks.map((t) => (
          <span key={t}>{t.toLocaleString()}</span>
        ))}
      </div>
      <div className="pg-plot" onPointerLeave={() => setHover(null)}>
        <div className="pg-grids" aria-hidden="true">
          {ticks.map((t) => (
            <div key={t} className="pg-grid" style={{ bottom: `${(t / max) * 100}%` }} />
          ))}
        </div>
        <div className="pg-cols">
          {days.map((d, i) => {
            const today = i === days.length - 1;
            const label = `${today ? 'Today' : `${d.weekday} ${Number(d.date.slice(8))}`}: ${plural(d.questions, 'question')}${d.questions ? `, ${plural(d.minutes, 'minute')}${d.firstTryPct === null ? '' : `, ${d.firstTryPct}% first try`}` : ''}`;
            return (
              <div
                key={d.date}
                className={`pg-col ${hover === i ? 'on' : ''}`}
                tabIndex={0}
                role="img"
                aria-label={label}
                onPointerEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
              >
                <div className="pg-bar-area">
                  {d.questions > 0 && (
                    <div className="pg-bar" style={{ height: `${(d.questions / max) * 100}%` }}>
                      {i === peak && <span className="pg-cap">{d.questions}</span>}
                    </div>
                  )}
                </div>
                <span className={`pg-day ${today ? 'today' : ''}`}>{today ? 'Today' : d.weekday.charAt(0)}</span>
              </div>
            );
          })}
        </div>
        {tip && (
          <div className="pg-tip" style={{ left: `${((hover! + 0.5) / days.length) * 100}%` }} role="status">
            <strong>{hover === days.length - 1 ? 'Today' : new Date(`${tip.date}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</strong>
            <span>{plural(tip.questions, 'question')}</span>
            {tip.questions > 0 && (
              <span>
                {plural(tip.minutes, 'minute')}
                {tip.firstTryPct === null ? '' : ` · ${tip.firstTryPct}% first try`}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- Skills ----------

const STATUS: Record<TopicStats['status'], { icon: string; text: string }> = {
  strong: { icon: '✓', text: 'Strong' },
  growing: { icon: '↗', text: 'Getting there' },
  practice: { icon: '!', text: 'Needs practice' },
  new: { icon: '•', text: 'Just started' },
};

function TopicTable({ topics, now }: { topics: TopicStats[]; now: number }) {
  return (
    <div className="pg-table-wrap">
      <table className="pg-table">
        <thead>
          <tr>
            <th scope="col">Skill</th>
            <th scope="col">Grade</th>
            <th scope="col" className="num">
              Questions
            </th>
            <th scope="col">How it’s going</th>
            <th scope="col">Last practiced</th>
          </tr>
        </thead>
        <tbody>
          {topics.map((t) => (
            <tr key={t.key}>
              <th scope="row">
                <span className={`pg-dot pg-${t.subject}`} aria-hidden="true" />
                {t.label}
              </th>
              <td>{gradeShort(t.grade)}</td>
              <td className="num">{t.questions.toLocaleString()}</td>
              <td>
                <div className="pg-going">
                  <span className={`pg-status pg-status-${t.status}`}>
                    <span aria-hidden="true">{STATUS[t.status].icon}</span> {STATUS[t.status].text}
                  </span>
                  {t.recentPct !== null && (
                    <span className="pg-meter" aria-label={`${t.recentPct}% right on the first try`}>
                      <span className="pg-meter-track">
                        <span className={`pg-meter-fill pg-${t.subject}`} style={{ width: `${t.recentPct}%` }} />
                      </span>
                      <span className="pg-meter-num">{t.recentPct}%</span>
                      {t.change !== null && t.change !== 0 && (
                        <span className="pg-change">
                          {t.change > 0 ? '▲' : '▼'} {Math.abs(t.change)}
                        </span>
                      )}
                    </span>
                  )}
                </div>
              </td>
              <td>{ago(t.last, now)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RecentRow({ r, now }: { r: SetRecord; now: number }) {
  const time = new Date(r.at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return (
    <li>
      <span className={`pg-dot pg-${r.subject}`} aria-hidden="true" />
      <span className="pg-recent-main">
        <span className="pg-recent-label">{r.label}</span>
        <span className="pg-recent-meta">
          {ago(r.at, now)}, {time} · {Math.max(1, Math.round(r.ms / 60000))} min
          {r.retry && ' · missed-ones round'}
          {!r.complete && ' · stopped early'}
        </span>
      </span>
      <span className="pg-recent-score">
        {r.firstTry}/{r.total}
      </span>
    </li>
  );
}
