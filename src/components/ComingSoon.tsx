import type { Kid } from '../profiles/model';
import { englishSummary, mathSummary } from '../profiles/summary';
import { BackIcon, BeeLogo } from './Icons';

interface Props {
  kind: 'practice' | 'worksheet';
  kid: Kid;
  onBack: () => void;
}

/** Stand-in until practice (Phases 2 to 5) and worksheets (Phase 6) are built. */
export function ComingSoon({ kind, kid, onBack }: Props) {
  const summary = kid.subject === 'math' ? mathSummary(kid.math) : englishSummary(kid.english);
  return (
    <main className="soon">
      <button type="button" className="icon-btn back" aria-label="Back to setup" onClick={onBack}>
        <BackIcon />
      </button>
      <div className="soon-card">
        <BeeLogo size={88} />
        <h1 className="soon-title">{kind === 'practice' ? 'Practice is coming soon!' : 'Worksheets are coming soon!'}</h1>
        <p className="soon-text">
          Bumbly is still being built. {kid.name}’s set is saved and ready:
        </p>
        <p className="soon-set">{summary.title}</p>
        <button type="button" className="btn-primary soon-btn" onClick={onBack}>
          Back to setup
        </button>
      </div>
    </main>
  );
}
