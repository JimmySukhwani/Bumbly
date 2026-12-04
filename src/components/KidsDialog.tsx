import { useEffect, useRef, useState, type Dispatch } from 'react';
import { curriculum, type GradeId } from '../curriculum';
import { KID_COLORS, MAX_KIDS, MAX_NAME_LENGTH, nextColor, type Kid, type KidColorId } from '../profiles/model';
import type { Action } from '../profiles/reducer';
import { Avatar } from './Header';
import { PlusIcon } from './Icons';

interface Props {
  kids: Kid[];
  dispatch: Dispatch<Action>;
  onClose: () => void;
}

/** Add, rename and remove kid profiles. Changes save as you go. */
export function KidsDialog({ kids, dispatch, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  const close = () => {
    // Commit a name that is still being typed (its row saves on blur).
    (document.activeElement as HTMLElement | null)?.blur?.();
    ref.current?.close();
  };

  return (
    <dialog ref={ref} className="dialog theme-math" aria-labelledby="kids-title" onClose={onClose}>
      <div className="dialog-body">
        <div className="dialog-head">
          <h2 id="kids-title" className="dialog-title">
            Kids
          </h2>
          <button type="button" className="btn-done" onClick={close}>
            Done
          </button>
        </div>

        {kids.map((k) => (
          <KidRow key={k.id} kid={k} canRemove={kids.length > 1} dispatch={dispatch} />
        ))}

        {kids.length < MAX_KIDS && (
          <button
            type="button"
            className="btn-add"
            onClick={() =>
              dispatch({ type: 'addKid', name: `Kid ${kids.length + 1}`, grade: 'k', color: nextColor(kids) })
            }
          >
            <PlusIcon />
            Add a kid
          </button>
        )}
        <p className="dialog-note">
          Profiles and settings stay on this device. Changing a grade also resets that kid’s level and English
          focus to fit the new grade.
        </p>
      </div>
    </dialog>
  );
}

function KidRow({ kid, canRemove, dispatch }: { kid: Kid; canRemove: boolean; dispatch: Dispatch<Action> }) {
  const [name, setName] = useState(kid.name);
  const [confirming, setConfirming] = useState(false);
  useEffect(() => setName(kid.name), [kid.name]);

  const save = (patch: { name?: string; grade?: GradeId; color?: KidColorId }) =>
    dispatch({
      type: 'editKid',
      id: kid.id,
      name: patch.name ?? kid.name,
      grade: patch.grade ?? kid.grade,
      color: patch.color ?? kid.color,
    });

  const nameId = `name-${kid.id}`;
  const gradeId = `grade-${kid.id}`;
  return (
    <div className="kid-row">
      <Avatar kid={{ name: name || kid.name, color: kid.color }} size={52} />
      <div className="kid-fields">
        <label className="field" htmlFor={nameId}>
          Name
          <input
            id={nameId}
            value={name}
            maxLength={MAX_NAME_LENGTH}
            autoComplete="off"
            onChange={(e) => setName(e.target.value)}
            onBlur={() => save({ name })}
            onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
          />
        </label>
        <label className="field" htmlFor={gradeId}>
          Grade
          <select id={gradeId} value={kid.grade} onChange={(e) => save({ grade: e.target.value as GradeId })}>
            {curriculum.grades.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {canRemove && (
        <button
          type="button"
          className={`btn-remove ${confirming ? 'confirm' : ''}`}
          onClick={() => (confirming ? dispatch({ type: 'removeKid', id: kid.id }) : setConfirming(true))}
          onBlur={() => setConfirming(false)}
        >
          {confirming ? 'Tap again to remove' : 'Remove'}
        </button>
      )}
      <fieldset className="colors">
        <legend>Color</legend>
        {(Object.keys(KID_COLORS) as KidColorId[]).map((c) => (
          <button
            key={c}
            type="button"
            className="swatch"
            style={{ background: KID_COLORS[c].bg }}
            aria-label={KID_COLORS[c].label}
            aria-pressed={kid.color === c}
            onClick={() => save({ color: c })}
          />
        ))}
      </fieldset>
    </div>
  );
}
