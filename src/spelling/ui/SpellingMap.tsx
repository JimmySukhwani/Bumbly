// The Spelling Bee map: the shared lesson map with the spelling levels, a honeycomb of words,
// and a "Skip to here" quiz on the levels ahead.

import { useState } from 'react';
import { MapChip, PathMap, type MapNode } from '../../path/PathMap';
import { speak } from '../../practice/ui/speech';
import { SPELL_PATH, SPELL_UNITS } from '../course';
import { MASTER_DAYS, RANKS, currentUnit, isMastered, masteredWords, nextRank, rankFor, streak, xpFor, type KidSpelling } from '../progress';
import './spelling.css';

interface Props {
  kidName: string;
  progress: KidSpelling;
  onStart: (nodeId: string) => void;
  onQuiz: (unitIndex: number) => void;
}

const NODES: MapNode[] = SPELL_PATH.map((n) => ({ id: n.id, unitIndex: n.unitIndex, index: n.index, review: n.review, title: n.title }));

export function SpellingMap({ kidName, progress, onStart, onQuiz }: Props) {
  const [showWords, setShowWords] = useState(false);
  const days = streak(progress.days, Date.now());
  const level = currentUnit(progress);
  const mastered = masteredWords(progress).length;
  const rank = rankFor(mastered);
  return (
    <>
      <PathMap
        label="Spelling progress"
        units={SPELL_UNITS}
        nodes={NODES}
        done={progress.done}
        kidName={kidName}
        xpFor={xpFor}
        reviewNote={() => '10 words to spell with no help'}
        footer={(allDone) => (allDone ? `${kidName} finished every level! Keep filling the honeycomb to become Queen Bee.` : 'Fill the honeycomb to grow from Egg to Queen Bee.')}
        onStart={onStart}
        unitExtra={(u) =>
          u > level ? (
            <button type="button" className="sp-skip" onClick={() => onQuiz(u)}>
              ⏭ Skip to here
            </button>
          ) : null
        }
        chips={
          <>
            <MapChip icon="🔥" value={days} unit={`day${days === 1 ? '' : 's'}`} title="Days in a row" />
            <MapChip icon="⚡" value={progress.xp} unit="XP" title="XP" />
            <MapChip icon={rank.emoji} value={rank.name} unit={`${mastered} word${mastered === 1 ? '' : 's'}`} title="My rank and honeycomb: words I can spell" onClick={() => setShowWords(true)} />
            <MapChip icon="🏆" value={level + 1} unit={`of ${SPELL_UNITS.length}`} title="Level" />
          </>
        }
      />
      {showWords && <Honeycomb kidName={kidName} progress={progress} onClose={() => setShowWords(false)} />}
    </>
  );
}

/** Every word she has spelled: a cell fills a third each day it is spelled right, and is full after 3 days. */
function Honeycomb({ kidName, progress, onClose }: { kidName: string; progress: KidSpelling; onClose: () => void }) {
  const words = Object.keys(progress.words)
    .filter((w) => progress.words[w].days.length > 0)
    .sort((a, b) => progress.words[b].days.length - progress.words[a].days.length || a.localeCompare(b));
  const full = words.filter((w) => isMastered(progress.words[w])).length;
  const rank = rankFor(full);
  const next = nextRank(full);
  return (
    <div className="sp-overlay" role="dialog" aria-modal="true" aria-labelledby="sp-hc-title" onClick={onClose}>
      <div className="sp-hc" onClick={(e) => e.stopPropagation()}>
        <header className="sp-hc-head">
          <div>
            <h2 id="sp-hc-title">🍯 {kidName}’s honeycomb</h2>
            <p>
              {words.length === 0
                ? 'Spell a word with no help and it lands here.'
                : `${full} full · ${words.length - full} filling up. A cell is full when the word is spelled right on ${MASTER_DAYS} different days.`}
            </p>
          </div>
          <button type="button" className="sp-close" aria-label="Close" onClick={onClose} autoFocus>
            ✕
          </button>
        </header>
        <div className="sp-ranks" aria-label={`Rank: ${rank.name}`}>
          {RANKS.map((r) => (
            <span key={r.name} className={`sp-rank${r === rank ? ' now' : full >= r.min ? ' got' : ''}`}>
              <span aria-hidden="true">{r.emoji}</span>
              <b>{r.name}</b>
              <small>{r.min} words</small>
            </span>
          ))}
        </div>
        <p className="sp-next">{next ? `${next.min - full} more full cell${next.min - full === 1 ? '' : 's'} to ${next.emoji} ${next.name}` : `👑 ${kidName} is the Queen Bee!`}</p>
        {words.length === 0 ? (
          <div className="sp-hc-empty" aria-hidden="true">
            🐝
          </div>
        ) : (
          <div className="sp-hc-grid">
            {words.map((w) => {
              const n = Math.min(progress.words[w].days.length, MASTER_DAYS);
              return (
                <button key={w} type="button" className={`sp-cell fill-${n}`} aria-label={`${w}: ${n} of ${MASTER_DAYS}`} onClick={() => speak(w)}>
                  <span>{w}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
