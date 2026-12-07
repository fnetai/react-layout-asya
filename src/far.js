import React from 'react';

/*
 * HOW FAR: where the person is among the screens, and the ways the frame shows it.
 *
 * It is said as a share (a number from 0 to 1), as a place among steps ({ step, of }), or
 * both. A share alone is a line that fills (bar). A place among steps can be shown in other
 * ways (kind):
 *
 *   bar     a line that fills
 *   steps   a line in pieces, one for each step
 *   dots    a dot for each step; the one the person is at is longer. With many steps a
 *           few of them are seen at a time, and the row moves along
 *   count   the words: 3 / 9
 *   ring    a small ring that closes, with the step in it; when it is closed, a tick
 *
 * Whatever the kind, it is a progressbar to a screen reader, with the step in words.
 */
export const KINDS = ['bar', 'steps', 'dots', 'count', 'ring'];

// With more steps than this, the dots are seen through a window of SEEN.
const MOST_DOTS = 9;
const SEEN = 7;

// How far, as a share from 0 to 1. A number above 1 is read as a percentage.
export const shareOf = (progress) => {
  if (typeof progress !== 'number' || Number.isNaN(progress)) return undefined;
  const share = progress > 1 ? progress / 100 : progress;
  return Math.min(1, Math.max(0, share));
};

const isSaid = (prop) => prop !== null && typeof prop === 'object' && !React.isValidElement(prop);

/**
 * What a progress prop says. Nothing; { busy: true }; or
 * { share, kind, of, step, done }: `step` is the step the person is at (from 1), `done` how
 * many steps are behind them. Without a number of steps (`of`) it is a share, and a bar.
 */
export const farOf = (progress) => {
  const said = isSaid(progress) ? progress : { value: progress };
  if (said.value === true) return { busy: true };

  const of = Number.isInteger(said.of) && said.of > 0 ? said.of : undefined;
  const step = of !== undefined && Number.isInteger(said.step) ? Math.min(of, Math.max(1, said.step)) : undefined;

  let share = shareOf(said.value);
  if (share === undefined && step !== undefined) share = (step - 1) / of;
  if (share === undefined) return undefined;

  const far = { share, kind: of !== undefined && KINDS.includes(said.kind) ? said.kind : 'bar' };
  if (of !== undefined) {
    far.of = of;
    far.done = step !== undefined ? step - 1 : Math.round(share * of);
    if (step !== undefined) far.step = step;
  }
  return far;
};

/** Two things said about how far that say the same. */
export const sameFar = (a, b) => a === b || (!!a && !!b
  && a.busy === b.busy && a.kind === b.kind && a.of === b.of && a.step === b.step && a.share === b.share);

// The words with the step and the number of steps in them.
const fill = (words, far) => String(words).replace('{step}', far.step ?? far.done).replace('{of}', far.of);

// How many pieces are filled: up to the step the person is at, or as many as are done.
const filledOf = (far) => far.step ?? far.done;

/**
 * The part of the frame that says how far.
 *
 *   far      what is said now
 *   start    what the screen before said, while this one starts from it (one moment)
 *   was      what was said before this, on this screen or the one before: which way it moves
 *   labels   the words: step ('Step {step} of {of}'), count ('{step} / {of}')
 */
export function Far({ far, start, was, alignSelf, labels }) {
  const shown = start || far;

  const common = {
    className: 'asya-progress',
    role: 'progressbar',
    'aria-valuemin': 0,
    'aria-valuemax': 100,
    'aria-valuenow': far.busy ? undefined : Math.round(far.share * 100),
    'aria-valuetext': far.step !== undefined ? fill(labels.step, far) : undefined,
    'data-busy': far.busy ? '' : undefined,
    'data-kind': !far.busy && far.kind !== 'bar' ? far.kind : undefined,
    // The same thing on the next screen: a host that changes screens keeps it in its place.
    'data-fnet-stays': far.busy ? undefined : 'asya-progress'
  };

  if (far.busy) return <div {...common} style={{ alignSelf }}><span /></div>;

  if (far.kind === 'steps') {
    const filled = filledOf(shown);
    const to = filledOf(far);
    const from = was ? filledOf(was) : to;
    return (
      <div {...common} style={{ alignSelf }}>
        {Array.from({ length: far.of }, (_, index) => {
          // The pieces that change do so one after another, in the way the person goes.
          const order = to >= from ? index - from : from - 1 - index;
          return <i key={index} data-on={index < filled ? '' : undefined} style={order > 0 ? { '--asya-order': order } : undefined} />;
        })}
      </div>
    );
  }

  if (far.kind === 'dots') {
    const at = shown.step !== undefined ? shown.step - 1 : undefined;
    const windowed = far.of > MOST_DOTS;
    const middle = at ?? Math.min(far.of - 1, shown.done);
    const first = windowed ? Math.min(far.of - SEEN, Math.max(0, middle - Math.floor(SEEN / 2))) : 0;
    const last = first + SEEN - 1;

    // Seen through a window, the dots at an edge that has more behind it get smaller.
    const farOfDot = (index) => {
      if (!windowed) return undefined;
      if (index < first || index > last) return 'out';
      if (first > 0 && index - first < 2) return String(2 - (index - first));
      if (last < far.of - 1 && last - index < 2) return String(2 - (last - index));
      return undefined;
    };

    return (
      <div {...common} data-windowed={windowed ? '' : undefined} style={{ alignSelf }}>
        <span className="asya-dots" style={first > 0 ? { '--asya-dots-first': first } : undefined}>
          {Array.from({ length: far.of }, (_, index) => (
            <i
              key={index}
              data-now={index === at ? '' : undefined}
              data-done={(at !== undefined ? index < at : index < shown.done) ? '' : undefined}
              data-far={farOfDot(index)}
            />
          ))}
        </span>
      </div>
    );
  }

  if (far.kind === 'count') {
    const number = filledOf(far);
    const before = was ? filledOf(was) : undefined;
    const rolls = before !== undefined && before !== number;
    const [lead, ...rest] = String(labels.count).split('{step}');
    return (
      <div {...common} style={{ alignSelf }}>
        <span className="asya-count" aria-hidden="true">
          {lead.replace('{of}', far.of)}
          {/* The number rolls to the next one: up when the person goes on, down when back.
              The one before is drawn by the style sheet, so that it is no text on the screen. */}
          <b key={number} data-rolls={rolls ? (number > before ? 'up' : 'down') : undefined} data-was={rolls ? before : undefined}>
            <span>{number}</span>
          </b>
          {rest.join('{step}').replace('{of}', far.of)}
        </span>
      </div>
    );
  }

  if (far.kind === 'ring') {
    const closed = far.share >= 1;
    const number = far.step ?? far.done;
    return (
      <div {...common} style={{ alignSelf }}>
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle className="asya-ring-track" cx="16" cy="16" r="13" />
          <circle
            className="asya-ring-arc"
            cx="16" cy="16" r="13"
            pathLength="100"
            transform="rotate(-90 16 16)"
            data-empty={shown.share <= 0 ? '' : undefined}
            style={{ strokeDashoffset: 100 - shown.share * 100 }}
          />
          {closed && <path className="asya-ring-tick" d="M10.5 16.6l3.7 3.7 7.3-8.1" pathLength="1" />}
        </svg>
        {!closed && number < 100 && <span className="asya-ring-step" aria-hidden="true">{number}</span>}
      </div>
    );
  }

  return (
    <div {...common} style={{ alignSelf, '--asya-progress-value': `${shown.share * 100}%` }}>
      <span />
    </div>
  );
}
