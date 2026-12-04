import { BackIcon } from '../../components/Icons';

/** Back button, "Question 3 of 20", progress bar and stars. Shared by Math and English. */
export function PracticeTop({ index, total, stars, onExit }: { index: number; total: number; stars: number; onExit: () => void }) {
  return (
    <div className="practice-top">
      <button type="button" className="icon-btn" aria-label="Back to setup" onClick={onExit}>
        <BackIcon />
      </button>
      <div className="practice-count">
        Question {index + 1} of {total}
      </div>
      <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={index}>
        <div style={{ width: `${(index / total) * 100}%` }} />
      </div>
      <div className="stars" aria-label={`${stars} stars`}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="#FF9F43" aria-hidden="true">
          <path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.2 1.3-6.6-4.9-4.6 6.6-.8z" />
        </svg>
        <span key={stars} className="star-count">
          {stars}
        </span>
      </div>
    </div>
  );
}
