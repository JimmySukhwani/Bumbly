import { useEffect, useRef, useState } from 'react';
import { canSpeak, chooseVoice, currentVoice, isNatural, isRobotic, previewVoice, rankedVoices, voiceLabel, whenVoicesReady } from '../practice/ui/speech';
import { SpeakerIcon } from './Icons';

const SAMPLE = 'Hi there! Let’s practice together. Take your time, and do your best. You’re doing a great job!';

/** How many voices to list (the best ones; the rest are rarely better). */
const SHOW = 8;

const onWindows = typeof navigator !== 'undefined' && /Windows/i.test(navigator.userAgent);
const onEdge = typeof navigator !== 'undefined' && /Edg\//.test(navigator.userAgent);
const onApple = typeof navigator !== 'undefined' && /iPad|iPhone|Macintosh/i.test(navigator.userAgent);

/** Pick the read-aloud voice for this device, and hear each one first. */
export function VoiceDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => rankedVoices());
  const [picked, setPicked] = useState(() => currentVoice()?.name ?? '');

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    void whenVoicesReady().then(() => {
      setVoices(rankedVoices());
      setPicked(currentVoice()?.name ?? '');
    });
  }, []);

  const hasNatural = voices.some(isNatural);
  // Edge lists some voices twice (Ava and Ava Multilingual): show each name once, the better one.
  const list = voices.filter((v, i) => voices.findIndex((w) => voiceLabel(w) === voiceLabel(v)) === i).slice(0, SHOW);

  const choose = (v: SpeechSynthesisVoice) => {
    chooseVoice(v.name);
    setPicked(v.name);
    previewVoice(v, SAMPLE);
  };

  return (
    <dialog ref={ref} className="dialog theme-math" aria-labelledby="voice-title" onClose={onClose}>
      <div className="dialog-body">
        <div className="dialog-head">
          <h2 id="voice-title" className="dialog-title">
            Read-aloud voice
          </h2>
          <button type="button" className="btn-done" onClick={() => ref.current?.close()}>
            Done
          </button>
        </div>

        {!hasNatural && (
          <div className="voice-tip" role="note">
            <strong>This browser only has robotic voices.</strong>
            {onWindows && !onEdge ? (
              <>
                <span>Microsoft Edge has natural, teacher-like voices (Ava, Jenny, Emma). Bumbly picks one by itself there.</span>
                <a className="btn-edge" href={`microsoft-edge:${window.location.href}`}>
                  Open Bumbly in Edge
                </a>
              </>
            ) : onApple ? (
              <span>
                For a natural voice on iPad: Settings → Accessibility → Spoken Content → Voices → English → download
                “Ava (Premium)” or “Samantha (Enhanced)”. Then reopen Bumbly.
              </span>
            ) : (
              <span>Microsoft Edge (on Windows) or Safari on iPad have natural, teacher-like voices.</span>
            )}
          </div>
        )}

        {!canSpeak || list.length === 0 ? (
          <p className="dialog-note">This browser has no read-aloud voices.</p>
        ) : (
          <ul className="voice-list">
            {list.map((v) => (
              <li key={v.name}>
                <button type="button" className="voice-row" aria-pressed={v.name === picked} onClick={() => choose(v)}>
                  <span className="voice-name">{voiceLabel(v)}</span>
                  {isNatural(v) && <span className="voice-tag natural">Natural</span>}
                  {isRobotic(v) && <span className="voice-tag robotic">Robotic</span>}
                  <span className="voice-hear" aria-hidden="true">
                    <SpeakerIcon />
                    Hear
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="dialog-note">Tap a voice to hear it and use it. The choice is saved on this device.</p>
      </div>
    </dialog>
  );
}
