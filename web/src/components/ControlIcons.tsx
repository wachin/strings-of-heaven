/**
 * Icons for the song controls bar, drawn here from scratch (no third-party
 * icon set), so the app does not depend on another project's licence.
 *
 * All of them use a 24×24 viewBox and `currentColor`, so they follow the
 * button's text colour in light and dark themes.
 */

interface IconProps {
  className?: string;
}

const BASE = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export function MinusCircleIcon({ className }: IconProps) {
  return (
    <svg {...BASE} className={className}>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M8.4 12h7.2" />
    </svg>
  );
}

export function PlusCircleIcon({ className }: IconProps) {
  return (
    <svg {...BASE} className={className}>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M8.4 12h7.2" />
      <path d="M12 8.4v7.2" />
    </svg>
  );
}

/** Eighth note: one round head, a straight stem and a single flag. */
export function EighthNoteIcon({ className }: IconProps) {
  return (
    <svg {...BASE} className={className}>
      <circle cx="9.2" cy="17.2" r="3.1" fill="currentColor" stroke="none" />
      <path d="M12.3 17.2V4.7" />
      <path d="M12.3 4.7c2.8.4 4.7 1.8 5.4 4.2" />
    </svg>
  );
}

/** Two stacked downward chevrons (auto-scroll). */
export function DoubleChevronDownIcon({ className }: IconProps) {
  return (
    <svg {...BASE} className={className}>
      <path d="m7 9.2 5 4.4 5-4.4" />
      <path d="m7 14 5 4.4 5-4.4" />
    </svg>
  );
}

/** Play triangle, shown in the scroll group while the auto-scroll is paused. */
export function PlayIcon({ className }: IconProps) {
  return (
    <svg {...BASE} className={className}>
      <path d="M8.4 5.6v12.8L19 12 8.4 5.6Z" fill="currentColor" stroke="none" />
    </svg>
  );
}
