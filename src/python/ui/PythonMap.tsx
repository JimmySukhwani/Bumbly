// The Python map: a winding path of lesson buttons, one coloured level after another.

import { useEffect, useRef, useState } from 'react';
import { SpeakerIcon } from '../../components/Icons';
import { speak } from '../../practice/ui/speech';
import { COURSE, PATH, type PathNode } from '../course';
import { currentNode, isUnlocked, streak, xpFor, type KidPython } from '../progress';
import './python.css';

/** Left-right sway of the path, in px, repeating. */
const SWAY = [0, 56, 84, 56, 0, -56, -84, -56];

interface Props {
  kidName: string;
  progress: KidPython;
  onStart: (nodeId: string) => void;
}

export function PythonMap({ kidName, progress, onStart }: Props) {
  const current = currentNode(progress);
  const [open, setOpen] = useState<string | null>(null);
  const currentRef = useRef<HTMLDivElement>(null);
  const days = streak(progress.days, Date.now());
  const levelNow = current ? PATH.find((n) => n.id === current)!.unitIndex + 1 : COURSE.length;

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'center', behavior: 'auto' });
  }, []);

  return (
    <div className="py-map">
      <div className="py-stats" aria-label="Python progress">
        <span className="py-chip fire" title="Days in a row">
          🔥 {days}
          <small>day{days === 1 ? '' : 's'}</small>
        </span>
        <span className="py-chip xp" title="XP">
          ⚡ {progress.xp}
          <small>XP</small>
        </span>
        <span className="py-chip level" title="Level">
          🏆 {levelNow}
          <small>of {COURSE.length}</small>
        </span>
      </div>

      {COURSE.map((unit, u) => {
        const nodes = PATH.filter((n) => n.unitIndex === u);
        return (
          <section key={unit.id} className="py-unit" style={{ ['--unit' as string]: unit.color }}>
            <header className="py-unit-banner">
              <div>
                <div className="py-unit-level">Level {u + 1}</div>
                <h2>
                  <span aria-hidden="true">{unit.emoji}</span> {unit.title}
                </h2>
                <p>{unit.about}</p>
              </div>
              <button type="button" className="py-icon-btn light" aria-label={`Read level ${u + 1} aloud`} onClick={() => speak(`Level ${u + 1}. ${unit.title}. ${unit.about}`)}>
                <SpeakerIcon />
              </button>
            </header>
            <div className="py-path">
              {nodes.map((n, k) => {
                const state = (progress.done[n.id] ?? 0) > 0 ? 'done' : n.id === current ? 'current' : isUnlocked(progress, n.id) ? 'open' : 'locked';
                const sway = SWAY[(PATH.indexOf(n) + u * 2) % SWAY.length];
                return (
                  <div key={n.id} className="py-node-wrap" style={{ transform: `translateX(${sway}px)` }} ref={n.id === current ? currentRef : undefined}>
                    {state === 'current' && open !== n.id && <div className="py-start">START</div>}
                    <button
                      type="button"
                      className={`py-node ${state}${n.review ? ' review' : ''}`}
                      aria-label={`${nodeTitle(n)}: ${state === 'locked' ? 'locked' : state === 'done' ? 'done' : 'open'}`}
                      aria-expanded={open === n.id}
                      onClick={() => setOpen(open === n.id ? null : n.id)}
                    >
                      <span aria-hidden="true">{state === 'locked' ? '🔒' : n.review ? '🏆' : state === 'done' ? '✓' : k === 0 ? '★' : '★'}</span>
                    </button>
                    {open === n.id && (
                      <NodeCard
                        node={n}
                        state={state}
                        kidName={kidName}
                        onStart={() => {
                          setOpen(null);
                          onStart(n.id);
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      <div className="py-finish">
        <span aria-hidden="true">🌻</span>
        <p>{current ? 'More levels are coming as you grow!' : `${kidName} finished the whole path! Practice any button again.`}</p>
      </div>
    </div>
  );
}

const nodeTitle = (n: PathNode) => (n.review ? `${n.unit.title}: trophy review` : n.lesson!.title);

function NodeCard({ node, state, kidName, onStart }: { node: PathNode; state: string; kidName: string; onStart: () => void }) {
  const xp = xpFor(node.id);
  const count = node.unit.lessons.length;
  return (
    <div className="py-node-card" role="dialog" aria-label={nodeTitle(node)}>
      <strong>{node.review ? '🏆 Trophy review' : node.lesson!.title}</strong>
      <span>{node.review ? `Mix of all ${count} lessons in ${node.unit.title}` : `Lesson ${node.index + 1} of ${count} · ${node.unit.title}`}</span>
      {state === 'locked' ? (
        <p className="py-node-locked">Finish the buttons above to open this one, {kidName}!</p>
      ) : (
        <button type="button" className="py-check" onClick={onStart}>
          {state === 'done' ? `Practice again +${Math.ceil(xp / 2)} XP` : `Start +${xp} XP`}
        </button>
      )}
    </div>
  );
}
