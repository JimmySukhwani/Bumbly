interface Props {
  done: boolean;
  canCheck: boolean;
  onDigit: (d: string) => void;
  onBackspace: () => void;
  onCheck: () => void;
  onNext: () => void;
}

/** On-screen number pad, so phones and iPads never open their keyboard. */
export function NumberPad({ done, canCheck, onDigit, onBackspace, onCheck, onNext }: Props) {
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
  return (
    <div className="numpad" role="group" aria-label="Number pad">
      {digits.map((d) => (
        <button key={d} type="button" className="key" disabled={done} onClick={() => onDigit(d)}>
          {d}
        </button>
      ))}
      <button type="button" className="key key-muted" aria-label="Delete" disabled={done} onClick={onBackspace}>
        ⌫
      </button>
      <button type="button" className="key" disabled={done} onClick={() => onDigit('0')}>
        0
      </button>
      {done ? (
        <button type="button" className="key key-next" onClick={onNext}>
          Next
        </button>
      ) : (
        <button type="button" className="key key-check" disabled={!canCheck} onClick={onCheck}>
          Check
        </button>
      )}
    </div>
  );
}
