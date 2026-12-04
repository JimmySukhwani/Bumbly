import { useEffect, useRef } from 'react';
import type { GradeId } from '../curriculum';
import { MATH_GAMES, type GameId } from '../games/games';
import { unlockGameSound } from '../games/sound';
import { primeSpeech } from '../practice/ui/speech';

/** "Play a game": three big cards, one per game. */
export function GameDialog({ grade, onPick, onClose }: { grade: GradeId; onPick: (id: GameId) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  return (
    <dialog ref={ref} className="dialog theme-math" aria-labelledby="game-title" onClose={onClose}>
      <div className="dialog-body">
        <div className="dialog-head">
          <h2 id="game-title" className="dialog-title">
            Pick a game
          </h2>
          <button type="button" className="btn-done" onClick={() => ref.current?.close()}>
            Close
          </button>
        </div>
        <ul className="game-list">
          {MATH_GAMES.map((g) => (
            <li key={g.id}>
              <button
                type="button"
                className="game-card"
                onClick={() => {
                  // Inside the tap, so speech and game sounds can play on iPad.
                  primeSpeech();
                  unlockGameSound();
                  onPick(g.id);
                }}
              >
                <span className="game-emoji" aria-hidden="true">
                  {g.emoji}
                </span>
                <span className="game-name">{g.name}</span>
                <span className="game-blurb">{g.blurb(grade)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
