import type { StrategyId } from '../curriculum';

export function BeeLogo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <ellipse cx="13" cy="12" rx="8" ry="6" fill="#CFE3FF" stroke="#1B2540" strokeWidth="2" />
      <ellipse cx="25" cy="11" rx="8" ry="6" fill="#CFE3FF" stroke="#1B2540" strokeWidth="2" />
      <ellipse cx="20" cy="25" rx="13" ry="10" fill="#FFC43D" stroke="#1B2540" strokeWidth="2" />
      <path d="M16 16v18M23 16v18" stroke="#1B2540" strokeWidth="3" />
    </svg>
  );
}

const strategyPaths: Record<StrategyId, JSX.Element> = {
  frame: (
    <>
      <path d="M3 9h28v16H3zM8.6 9v16M14.2 9v16M19.8 9v16M25.4 9v16M3 17h28" />
      {[5.8, 11.4, 17, 22.6].map((x) => (
        <circle key={x} cx={x} cy="13" r="1.6" fill="currentColor" />
      ))}
      <circle cx="5.8" cy="21" r="1.6" fill="currentColor" />
    </>
  ),
  bond: (
    <>
      <circle cx="17" cy="8" r="5" />
      <circle cx="8" cy="26" r="5" />
      <circle cx="26" cy="26" r="5" />
      <path d="M14 12l-4 9M20 12l4 9" />
    </>
  ),
  line: <path d="M3 24h28M7 21v6M17 21v6M27 21v6M7 20c2-9 8-9 10 0M17 20c2-9 8-9 10 0" />,
  blocks: <path d="M5 5h6v24H5zM5 11h6M5 17h6M5 23h6M16 23h6v6h-6zM25 23h6v6h-6zM16 14h6v6h-6z" />,
  stack: <path d="M12 7h14M8 14h18M6 14l4 0M8 12v4M6 20h22M12 26h14" />,
  word: <path d="M5 6h24v17H14l-6 5v-5H5zM10 12h14M10 17h9" />,
  tape: <path d="M4 13h26v10H4zM15 13v10M4 9V6h26v3M17 6V3" />,
  mix: <path d="M4 9h6c6 0 8 16 14 16h6M4 25h6c6 0 8-16 14-16h6M27 6l3 3-3 3M27 22l3 3-3 3" />,
};

export function StrategyIcon({ id }: { id: StrategyId }) {
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 34 34"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {strategyPaths[id]}
    </svg>
  );
}

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

export const PlayIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M7 4l13 8-13 8z" />
  </svg>
);

export const PrintIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" {...stroke} strokeWidth={2} aria-hidden="true">
    <path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2M6 14h12v7H6z" />
  </svg>
);

export const PencilIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" {...stroke} aria-hidden="true">
    <path d="M16.5 3.5l4 4L8 20H4v-4z" />
  </svg>
);

export const SpeakerIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" {...stroke} aria-hidden="true">
    <path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7" />
  </svg>
);

export const BackIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" {...stroke} strokeWidth={2.4} aria-hidden="true">
    <path d="M15 5l-7 7 7 7" />
  </svg>
);

export const ShuffleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" {...stroke} aria-hidden="true">
    <path d="M3 7h3c5 0 7 10 12 10h3M3 17h3c5 0 7-10 12-10h3M18 4l3 3-3 3M18 14l3 3-3 3" />
  </svg>
);

export const PlusIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" {...stroke} strokeWidth={2.6} aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const ChartIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" {...stroke} aria-hidden="true">
    <path d="M4 20h16M7 16v-5M12 16V6M17 16v-8" />
  </svg>
);

export const ChatIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" {...stroke} aria-hidden="true">
    <path d="M5 18.5V6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6a2.5 2.5 0 0 1-2.5 2.5H9z" />
    <path d="M9 8.5h6M9 11.5h4" />
  </svg>
);

export const MicIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" {...stroke} aria-hidden="true">
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6" />
  </svg>
);
