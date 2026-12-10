import { curriculum } from '../curriculum';
import { KID_COLORS, initialOf, isShown, type Kid, type Subject } from '../profiles/model';
import { BeeLogo, ChartIcon, ChatIcon, PencilIcon, SpeakerIcon } from './Icons';

const SUBJECT_LABEL = { math: 'Math', english: 'English', coding: 'Coding', spelling: 'Spelling', science: 'Science', smart: 'Smart & Safe' } as const;

interface HeaderProps {
  kids: Kid[];
  activeKid: Kid;
  onSelectKid: (id: string) => void;
  onSubject: (s: Subject) => void;
  onEditKids: () => void;
  onProgress: () => void;
  onFeedback: () => void;
  onVoice: () => void;
}

export function Avatar({ kid, size = 36 }: { kid: Pick<Kid, 'name' | 'color'>; size?: number }) {
  const c = KID_COLORS[kid.color];
  return (
    <span className="avatar" style={{ background: c.bg, color: c.fg, width: size, height: size, fontSize: size * 0.47 }}>
      {initialOf(kid.name)}
    </span>
  );
}

export function Header({ kids, activeKid, onSelectKid, onSubject, onEditKids, onProgress, onFeedback, onVoice }: HeaderProps) {
  const gradeName = (k: Kid) => curriculum.grades.find((g) => g.id === k.grade)?.name ?? '';
  return (
    <header className="header">
      <div className="header-left">
        <div className="brand">
          <BeeLogo />
          <h1 className="brand-name">Bumbly</h1>
        </div>
        <div className="subject-switch" role="group" aria-label="Subject">
          {(['math', 'english', 'science', 'coding', 'smart', 'spelling'] as const).filter(isShown).map((s) => (
            <button
              key={s}
              type="button"
              className={`subject-btn subject-${s}`}
              aria-pressed={activeKid.subject === s}
              onClick={() => onSubject(s)}
            >
              {SUBJECT_LABEL[s]}
            </button>
          ))}
        </div>
        <span className="curriculum-chip">{curriculum.label}</span>
      </div>

      <div className="kids" role="group" aria-label="Who is practicing">
        {kids.map((k) => (
          <button
            key={k.id}
            type="button"
            className="kid-pill"
            aria-pressed={k.id === activeKid.id}
            onClick={() => onSelectKid(k.id)}
          >
            <Avatar kid={k} />
            <span className="kid-text">
              <span className="kid-name">{k.name}</span>
              <span className="kid-grade">{gradeName(k)}</span>
            </span>
          </button>
        ))}
        <button type="button" className="icon-btn" aria-label="Edit kids" onClick={onEditKids}>
          <PencilIcon />
        </button>
        <button type="button" className="progress-btn" onClick={onProgress}>
          <ChartIcon />
          <span>Progress</span>
        </button>
        <button type="button" className="progress-btn" onClick={onVoice}>
          <SpeakerIcon />
          <span>Voice</span>
        </button>
        <button type="button" className="progress-btn" onClick={onFeedback}>
          <ChatIcon />
          <span>Feedback</span>
        </button>
      </div>
    </header>
  );
}
