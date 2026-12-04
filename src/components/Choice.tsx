import type { ReactNode } from 'react';

interface ChoiceProps {
  selected: boolean;
  onSelect: () => void;
  className?: string;
  disabled?: boolean;
  children: ReactNode;
}

/** A toggle button in a group of choices. Selected uses the subject color. */
export function Choice({ selected, onSelect, className = '', disabled, children }: ChoiceProps) {
  return (
    <button
      type="button"
      className={`choice ${className}`}
      aria-pressed={selected}
      disabled={disabled}
      onClick={onSelect}
    >
      {children}
    </button>
  );
}

interface GroupProps {
  id: string;
  title: ReactNode;
  children: ReactNode;
}

/** A numbered settings section ("2. Level") with its choices. */
export function ChoiceGroup({ id, title, children }: GroupProps) {
  return (
    <section className="group" aria-labelledby={id}>
      <h2 id={id} className="group-title">
        {title}
      </h2>
      {children}
    </section>
  );
}
