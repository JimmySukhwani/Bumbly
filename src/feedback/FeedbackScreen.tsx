import { useState } from 'react';
import { Avatar } from '../components/Header';
import { BackIcon, MicIcon } from '../components/Icons';
import type { Kid } from '../profiles/model';
import { englishTopic, mathTopic } from '../progress/labels';
import { ago } from '../progress/stats';
import { FACES, GROWN_UP, MAX_NOTE_LENGTH, NOTE_KINDS, feedbackReport, ratingsByTopic, type Feedback, type Note, type NoteKind } from './feedback';
import { useDictation } from './useDictation';
import './feedback.css';

interface Props {
  kids: Kid[];
  activeKid: Kid;
  feedback: Feedback;
  onAdd: (n: Omit<Note, 'id' | 'at'>) => void;
  onRemove: (id: string) => void;
  onBack: () => void;
}

/** "Math · Addition · Medium": what this kid is set to practice right now. */
function contextFor(k: Kid) {
  const t = k.subject === 'math' ? mathTopic(k.math, k.grade) : englishTopic(k.english);
  return `${k.subject === 'math' ? 'Math' : 'English'} · ${t.label}`;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the older way */
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

function download(text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `bumbly-feedback-${new Date().toISOString().slice(0, 10)}.txt`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const isApple = typeof navigator !== 'undefined' && /iPad|iPhone|Macintosh/.test(navigator.userAgent);

export function FeedbackScreen({ kids, activeKid, feedback, onAdd, onRemove, onBack }: Props) {
  const [from, setFrom] = useState(activeKid.id);
  const [kind, setKind] = useState<NoteKind | null>(null);
  const [text, setText] = useState('');
  const [spoken, setSpoken] = useState(false);
  const [thanks, setThanks] = useState('');
  const [copied, setCopied] = useState<'' | 'yes' | 'no'>('');
  const [now] = useState(() => Date.now());

  const dict = useDictation((phrase) => {
    if (!phrase) return;
    setSpoken(true);
    setThanks('');
    setText((t) => {
      const joined = t && !/\s$/.test(t) ? `${t} ${phrase}` : `${t}${phrase}`;
      return joined.slice(0, MAX_NOTE_LENGTH);
    });
  });
  const listening = dict.state === 'listening';

  const fromKid = kids.find((k) => k.id === from);
  const fromName = fromKid?.name ?? 'Grown-up';
  const canSave = text.trim().length > 0;

  const save = () => {
    if (!canSave) return;
    dict.stop();
    onAdd({ from, fromName, kind: kind ?? 'other', text, spoken, context: contextFor(fromKid ?? activeKid) });
    setText('');
    setKind(null);
    setSpoken(false);
    setThanks(`Thank you, ${fromName}! Saved.`);
  };

  const notes = [...feedback.notes].reverse();
  const topics = ratingsByTopic(feedback.ratings);
  const hasAny = notes.length > 0 || topics.length > 0;

  const copy = async () => setCopied((await copyText(feedbackReport(feedback))) ? 'yes' : 'no');

  return (
    <div className="feedback-page">
      <header className="fb-top">
        <button type="button" className="icon-btn" aria-label="Back" onClick={onBack}>
          <BackIcon />
        </button>
        <h1>Feedback</h1>
      </header>

      <section className="fb-card fb-write" aria-labelledby="fb-write-title">
        <h2 id="fb-write-title">Tell us what you think</h2>

        <div className="fb-field">
          <span className="fb-label" id="fb-who">Who’s talking?</span>
          <div className="fb-who" role="group" aria-labelledby="fb-who">
            {kids.map((k) => (
              <button key={k.id} type="button" className="kid-pill" aria-pressed={from === k.id} onClick={() => setFrom(k.id)}>
                <Avatar kid={k} size={32} />
                <span className="kid-name">{k.name}</span>
              </button>
            ))}
            <button type="button" className="kid-pill" aria-pressed={from === GROWN_UP} onClick={() => setFrom(GROWN_UP)}>
              <span className="fb-grownup" aria-hidden="true">🧑</span>
              <span className="kid-name">Grown-up</span>
            </button>
          </div>
        </div>

        <div className="fb-field">
          <span className="fb-label" id="fb-kind">What’s it about?</span>
          <div className="fb-kinds" role="group" aria-labelledby="fb-kind">
            {NOTE_KINDS.map((k) => (
              <button key={k.id} type="button" className="fb-kind" aria-pressed={kind === k.id} onClick={() => setKind(kind === k.id ? null : k.id)}>
                <span aria-hidden="true">{k.emoji}</span>
                {k.label}
              </button>
            ))}
          </div>
        </div>

        <div className="fb-field">
          <label className="fb-label" htmlFor="fb-text">
            Say it or type it
          </label>
          <div className={`fb-box${listening ? ' listening' : ''}`}>
            <textarea
              id="fb-text"
              value={text}
              maxLength={MAX_NOTE_LENGTH}
              rows={4}
              placeholder={dict.state === 'unsupported' || dict.state === 'blocked' ? 'Type here.' : 'Tap Talk and say it, or type here.'}
              onChange={(e) => {
                setText(e.target.value);
                setThanks('');
              }}
            />
            {listening && (
              <p className="fb-interim" aria-live="polite">
                {dict.interim || 'Listening…'}
              </p>
            )}
          </div>
          {dict.state === 'unsupported' || dict.state === 'blocked' ? (
            <p className="fb-tip">
              To use your voice, tap the <span aria-hidden="true">🎤</span> microphone key on the keyboard
              {isApple ? '' : ' (on Windows, press the Windows key + H)'}.
            </p>
          ) : null}
        </div>

        <div className="fb-actions">
          {dict.state !== 'unsupported' && dict.state !== 'blocked' && (
            <button type="button" className={`fb-talk${listening ? ' on' : ''}`} aria-pressed={listening} onClick={listening ? dict.stop : dict.start}>
              <MicIcon />
              {listening ? 'Stop' : 'Talk'}
            </button>
          )}
          <button type="button" className="btn-primary fb-save" disabled={!canSave} onClick={save}>
            Save feedback
          </button>
        </div>
        <p className="fb-thanks" role="status">
          {thanks}
        </p>
      </section>

      {topics.length > 0 && (
        <section className="fb-card" aria-labelledby="fb-ratings-title">
          <h2 id="fb-ratings-title">How the sets felt</h2>
          <p className="fb-sub">From the faces tapped at the end of each set</p>
          <ul className="fb-ratings">
            {topics.map((t) => (
              <li key={t.key}>
                <span className="fb-rating-label">
                  <span className={`fb-subject fb-${t.subject}`}>{t.subject === 'math' ? 'Math' : 'English'}</span>
                  {t.label}
                </span>
                <span className="fb-faces">
                  {FACES.filter((f) => t.counts[f.id]).map((f) => (
                    <span key={f.id} className="fb-face-count" title={f.label}>
                      <span aria-hidden="true">{f.emoji}</span>
                      <span className="sr-only">{f.label}</span> {t.counts[f.id]}
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="fb-card" aria-labelledby="fb-notes-title">
        <h2 id="fb-notes-title">Saved feedback{notes.length ? ` (${notes.length})` : ''}</h2>
        {notes.length === 0 ? (
          <p className="fb-quiet">Nothing saved yet. Every idea helps make Bumbly better!</p>
        ) : (
          <ul className="fb-notes">
            {notes.map((n) => {
              const k = NOTE_KINDS.find((x) => x.id === n.kind)!;
              return (
                <li key={n.id}>
                  <span className="fb-note-emoji" aria-hidden="true">
                    {k.emoji}
                  </span>
                  <div className="fb-note-main">
                    <p className="fb-note-text">{n.text}</p>
                    <p className="fb-note-meta">
                      {n.fromName} · {ago(n.at, now)} · {k.label}
                      {n.spoken ? ' · spoken' : ''}
                      {n.context ? ` · on ${n.context}` : ''}
                    </p>
                  </div>
                  <button type="button" className="fb-remove" aria-label={`Delete: ${n.text.slice(0, 40)}`} onClick={() => onRemove(n.id)}>
                    ×
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {hasAny && (
        <section className="fb-card fb-share" aria-labelledby="fb-share-title">
          <h2 id="fb-share-title">Use it to improve Bumbly</h2>
          <p className="fb-sub">Feedback is saved on this device only. Tap Copy for review, then paste it into a text or email to the person who shared Bumbly with you.</p>
          <div className="fb-share-actions">
            <button type="button" className="fb-share-btn" onClick={copy}>
              Copy for review
            </button>
            <button type="button" className="fb-share-btn" onClick={() => download(feedbackReport(feedback))}>
              Download
            </button>
            <span className="fb-copied" role="status">
              {copied === 'yes' ? 'Copied!' : copied === 'no' ? 'Could not copy here. Use Download instead.' : ''}
            </span>
          </div>
        </section>
      )}
    </div>
  );
}
