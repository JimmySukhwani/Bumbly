import { BeeLogo } from '../../components/Icons';

interface Props {
  stars: number;
  firstTry: number;
  total: number;
  /** One line per question that had a miss: "47 + 38 = 85", "hat rhymes with cat" */
  missed: { key: string; text: string }[];
  onRetry: () => void;
  onNewSet: () => void;
  onExit: () => void;
}

export function EndScreen({ stars, firstTry, total, missed, onRetry, onNewSet, onExit }: Props) {
  const perfect = missed.length === 0;
  return (
    <main className="end">
      <div className="end-card">
        <BeeLogo size={80} />
        <h1 className="end-title">{perfect ? 'Perfect! Every one on the first try!' : 'You did it!'}</h1>
        <div className="end-stars" aria-label={`${stars} stars`}>
          <svg width="44" height="44" viewBox="0 0 24 24" fill="#FF9F43" aria-hidden="true">
            <path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.2 1.3-6.6-4.9-4.6 6.6-.8z" />
          </svg>
          {stars} {stars === 1 ? 'star' : 'stars'}
        </div>
        <p className="end-score">
          {firstTry} of {total} right on the first try
        </p>

        {!perfect && (
          <div className="end-missed">
            <h2 className="end-missed-title">Ones to practice</h2>
            <ul>
              {missed.map((m) => (
                <li key={m.key}>{m.text}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="end-actions">
          {!perfect && (
            <button type="button" className="btn-primary" onClick={onRetry}>
              Practice the ones I missed ({missed.length})
            </button>
          )}
          <button type="button" className={perfect ? 'btn-primary' : 'btn-secondary'} onClick={onNewSet}>
            New set
          </button>
          <button type="button" className="btn-secondary" onClick={onExit}>
            Back to setup
          </button>
        </div>
      </div>
    </main>
  );
}
