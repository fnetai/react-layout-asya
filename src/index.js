import React from 'react';

import "./index.css";

/**
 * Asya: the frame of one screen.
 *
 * A title, a few words under it, the content (what the person answers with) and the buttons.
 * The frame gives them their order, their room and a size a person can read, on any screen
 * and either way it is held. The rules are in index.css.
 *
 * What it gets:
 *
 *   title, description   a text, or { value, alignSelf }
 *   progress             true: something is going on; a number from 0 to 1: how far
 *   controls             the buttons: [{ title, action, variant, color, focus, disabled }]
 *   actionClick          what a button without an action of its own does: the step is done
 *   form                 an object the frame writes its setters to (setTitle, setControls ...),
 *                        so that a flow can change a screen that is already shown
 *   layout               { container: {...}, content: {...} }: where the parts sit
 *   children             the content
 *
 * A screen that asks something also says what the answer is, so that every question is sent
 * the same way, whatever it is answered with:
 *
 *   answer               { value, required, validate, multiline, messages, hint }
 *   actionAnswer         what sending does: the step is done, and this is its answer
 *
 * A screen that is one of several in a row can have a way back:
 *
 *   actionBack           what going back does. When it is given, the frame shows the way back
 *                        above the question, beside how far. On a screen that asks it is
 *                        called with the answer as it is now, sent or not, so that whoever
 *                        leads back can keep it.
 *   arrived              'back': the person came back to this screen. It then arrives from
 *                        above, as it left; any other screen arrives from below.
 *   labels               { back }: the words of the frame itself, for another language
 */

// A text prop may be the text, or an object that carries it with its place.
const textOf = (prop) => (prop !== null && typeof prop === 'object' && !React.isValidElement(prop) ? prop.value : prop);
const placeOf = (prop, fallback) => (prop !== null && typeof prop === 'object' && !React.isValidElement(prop) ? prop.alignSelf : undefined) || fallback;

// The kinds of button. The names on the right are the ones the earlier releases took.
const KINDS = { primary: 'primary', contained: 'primary', quiet: 'quiet', outlined: 'outlined', text: 'text' };

// Which button is the next step: the one that says so, or else the first.
const primaryIndexOf = (controls) => {
  const said = controls.findIndex(item => item.focus === true);
  return said === -1 ? 0 : said;
};

// How far, as a share from 0 to 1. A number above 1 is read as a percentage.
const shareOf = (progress) => {
  if (typeof progress !== 'number' || Number.isNaN(progress)) return undefined;
  const share = progress > 1 ? progress / 100 : progress;
  return Math.min(1, Math.max(0, share));
};

/**
 * Whether an answer is no answer: nothing, an empty text (or only spaces), an empty list.
 * A number, also 0, and false are answers.
 */
export const isEmpty = (value) =>
  value === undefined || value === null
  || (typeof value === 'string' && value.trim() === '')
  || (Array.isArray(value) && value.length === 0);

// What sending says when the answer cannot go.
const MESSAGES = { required: 'Please fill this in.', invalid: 'This answer is not accepted.' };

// The words the frame says itself.
const LABELS = { back: 'Back' };

// A pointer that hovers and is fine: a desk, not a touch screen.
const atADesk = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

export default ({ children, ...props }) => {
  // A form object to expose methods for controlling the component externally
  const form = props.form || {};

  const [title, setTitle] = React.useState(textOf(props.title));
  const [titleAlignSelf, setTitleAlignSelf] = React.useState(placeOf(props.title, props.titleAlignSelf));

  const [progress, setProgress] = React.useState(textOf(props.progress));
  const [progressAlignSelf, setProgressAlignSelf] = React.useState(placeOf(props.progress, props.progressAlignSelf));

  const [description, setDescription] = React.useState(textOf(props.description));
  const [descriptionAlignSelf, setDescriptionAlignSelf] = React.useState(placeOf(props.description, props.descriptionAlignSelf));

  const [contentAlignSelf, setContentAlignSelf] = React.useState(
    props.layout?.content?.alignSelf || props.layout?.contentAlignSelf || props.contentAlignSelf
  );
  const [contentFlexGrow, setContentFlexGrow] = React.useState(
    props.layout?.content?.flexGrow || props.layout?.contentFlexGrow || props.contentFlexGrow
  );
  const [contentOverflow, setContentOverflow] = React.useState(
    props.layout?.content?.overflow || props.layout?.contentOverflow || props.contentOverflow
  );

  const [controls, setControls] = React.useState(Array.isArray(props.controls) ? props.controls : []);
  const [controlsAlignSelf, setControlsAlignSelf] = React.useState(props.controlsAlignSelf);
  const [controlsJustifyContent] = React.useState(props.controlsJustifyContent);

  const [containerJustifyContent, setContainerJustifyContent] = React.useState(
    props.layout?.container?.justifyContent || props.layout?.containerJustifyContent
  );
  const [containerAlignItems, setContainerAlignItems] = React.useState(
    props.layout?.container?.alignItems || props.layout?.containerAlignItems
  );
  const [containerRowGap, setContainerRowGap] = React.useState(
    props.layout?.container?.rowGap || props.layout?.containerRowGap
  );
  const [containerColor, setContainerColor] = React.useState(
    props.layout?.container?.color || props.layout?.containerColor
  );
  const [containerBackgroundColor, setContainerBackgroundColor] = React.useState(
    props.layout?.container?.backgroundColor || props.layout?.containerBackgroundColor
  );
  const [containerOverflow, setContainerOverflow] = React.useState(
    props.layout?.container?.overflow || props.layout?.containerOverflow
  );

  // Export methods via the form object
  React.useEffect(() => {
    form.setTitle = setTitle;
    form.setDescription = setDescription;
    form.setProgress = setProgress;
    form.setControls = (value) => setControls(Array.isArray(value) ? value : []);
    form.setContainerJustifyContent = setContainerJustifyContent;
    form.setContainerAlignItems = setContainerAlignItems;
    form.setContainerRowGap = setContainerRowGap;
    form.setContainerColor = setContainerColor;
    form.setContainerBackgroundColor = setContainerBackgroundColor;
    form.setContainerOverflow = setContainerOverflow;
    form.setContentAlignSelf = setContentAlignSelf;
    form.setContentFlexGrow = setContentFlexGrow;
    form.setContentOverflow = setContentOverflow;
    form.setTitleAlignSelf = setTitleAlignSelf;
    form.setDescriptionAlignSelf = setDescriptionAlignSelf;
    form.setProgressAlignSelf = setProgressAlignSelf;
    form.setControlsAlignSelf = setControlsAlignSelf;
  }, [form]);

  // Only what was asked for is set here; the rest is the style sheet's.
  const frameStyle = {
    ...(containerBackgroundColor ? { '--asya-bg': containerBackgroundColor } : {}),
    ...(containerColor ? { '--asya-ink': containerColor } : {}),
    ...(containerOverflow ? { overflow: containerOverflow } : {})
  };

  const columnStyle = {
    ...(containerJustifyContent ? { justifyContent: containerJustifyContent, alignContent: containerJustifyContent } : {}),
    ...(containerAlignItems ? { alignItems: containerAlignItems } : {}),
    // A number is a count of half-rems, as it was a count of 8 pixels before.
    ...(containerRowGap ? { '--asya-gap': typeof containerRowGap === 'number' ? `${containerRowGap * 0.5}rem` : containerRowGap } : {})
  };

  const share = shareOf(progress);
  const busy = progress === true;

  // A screen that asks: its answer, and what is said when the answer cannot go.
  const answer = props.answer;
  const asks = answer !== undefined && answer !== null;
  const [message, setMessage] = React.useState(null);

  // A question always has a way to send it.
  const shownControls = controls.length === 0 && asks ? [{ title: 'OK' }] : controls;
  const primaryIndex = primaryIndexOf(shownControls);

  // What was said about an answer is about that answer: it goes when the answer changes.
  React.useEffect(() => {
    setMessage(null);
  }, [answer?.value]);

  // Send the answer: the step is done, and this is what was answered.
  const send = () => {
    const value = answer.value;

    if (answer.required === true && isEmpty(value)) {
      return setMessage(answer.messages?.required || MESSAGES.required);
    }

    if (typeof answer.validate === 'function' && !isEmpty(value)) {
      const said = answer.validate(value);
      if (typeof said === 'string' && said !== '') return setMessage(said);
      if (said === false) return setMessage(answer.messages?.invalid || MESSAGES.invalid);
    }

    if (typeof props.actionAnswer === 'function') props.actionAnswer(value);
    else props.actionClick?.();
  };

  // Enter in the content sends, as the next step does. Not where Enter means a new line
  // (a textarea, or an answer that says it has lines): there it is Enter with Ctrl or Cmd.
  const onContentKeyDown = (event) => {
    if (!asks || event.key !== 'Enter' || event.defaultPrevented || event.nativeEvent?.isComposing) return;

    const lines = answer.multiline === true || event.target?.tagName === 'TEXTAREA' || event.target?.isContentEditable === true;
    if (lines && !(event.ctrlKey || event.metaKey)) return;
    if (event.target?.tagName === 'BUTTON' || event.target?.tagName === 'A') return;

    event.preventDefault();
    send();
  };

  // Where the keyboard starts. A screen that only says something: on the next step, so that
  // Enter goes on. A screen that asks: in its field, at a desk; on a touch screen nothing is
  // focused, because that would open the keyboard over the question before it was read.
  // Without scrolling: a screen with more text than fits starts at its title.
  // The focus is not taken from a field the person is in: with several frames on one screen
  // (pieces of flow side by side), the first one that asks keeps the keyboard.
  const primaryButton = React.useRef(null);
  const content = React.useRef(null);
  React.useEffect(() => {
    const active = document.activeElement;
    const inOwnContent = !!content.current?.contains(active);
    if (!inOwnContent && active?.closest?.('.asya-content')) return;

    if (!asks) {
      primaryButton.current?.focus({ preventScroll: true });
      return;
    }
    if (!atADesk() || inOwnContent) return;
    content.current?.querySelector('input, textarea, select, [tabindex]:not([tabindex="-1"])')?.focus({ preventScroll: true });
  }, []);

  const progressLine = (
    <div
      className="asya-progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={share !== undefined ? Math.round(share * 100) : undefined}
      data-busy={busy ? '' : undefined}
      style={{ alignSelf: progressAlignSelf, ...(share !== undefined ? { '--asya-progress-value': `${share * 100}%` } : {}) }}
    >
      <span />
    </div>
  );

  // The way back: given by whoever shows the screens in a row (a flow). The answer goes with
  // it as it is now, so that what was typed is not lost by looking at the screen before.
  const canGoBack = typeof props.actionBack === 'function';
  const goBack = () => (asks ? props.actionBack(answer.value) : props.actionBack());
  const labels = { ...LABELS, ...props.labels };

  const backButton = (
    <button type="button" className="asya-back" aria-label={labels.back} title={labels.back} onClick={goBack}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19 12H5" />
        <path d="M11 6l-6 6 6 6" />
      </svg>
    </button>
  );

  const hasHead = !!title || !!description || busy || share !== undefined || canGoBack;
  const hasBody = !!children || shownControls.length > 0;

  return (
    <section className="asya" style={frameStyle}>
      <div className="asya-column" style={columnStyle} data-split={hasHead && !!children ? '' : undefined} data-arrived={props.arrived === 'back' ? 'back' : undefined}>
        {hasHead && (
          <div className="asya-head">
            {/* The way back and how far: one line, said first, above the question. Without a
                way back the line of how far stands alone, as it always did. */}
            {canGoBack
              ? (
                <div className="asya-way">
                  {backButton}
                  {share !== undefined && !busy && progressLine}
                </div>
              )
              : (share !== undefined && !busy && progressLine)}

            {title && (
              <h1 className="asya-title" style={{ alignSelf: titleAlignSelf }}>{title}</h1>
            )}

            {description && (
              <p className="asya-description" style={{ alignSelf: descriptionAlignSelf }}>{description}</p>
            )}

            {/* Something is going on: under the words that say what. */}
            {busy && progressLine}
          </div>
        )}

        {hasBody && (
          <div className="asya-body">
            {children && (
              <div
                ref={content}
                className="asya-content"
                style={{ alignSelf: contentAlignSelf, flexGrow: contentFlexGrow, overflow: contentOverflow }}
                onKeyDown={onContentKeyDown}
              >
                {children}
              </div>
            )}

            {message && (
              <p className="asya-message" role="alert">{message}</p>
            )}

            {shownControls.length > 0 && (
              <div className="asya-controls" style={{ alignSelf: controlsAlignSelf, justifyContent: controlsJustifyContent }}>
                {shownControls.map((item, index) => (
                  <button
                    key={index}
                    type="button"
                    className="asya-button"
                    data-kind={KINDS[item.variant] || (index === primaryIndex ? 'primary' : 'quiet')}
                    data-tone={item.color === 'error' || item.color === 'danger' ? 'danger' : undefined}
                    ref={index === primaryIndex ? primaryButton : undefined}
                    disabled={item.disabled === true}
                    onClick={item.action || (asks && index === primaryIndex ? send : props.actionClick)}
                  >
                    {item.title || "OK"}
                  </button>
                ))}

                {/* At a desk, say that Enter sends. */}
                {asks && answer.hint !== false && (
                  <span className="asya-hint">
                    {typeof answer.hint === 'string' ? answer.hint : (answer.multiline === true ? 'Ctrl + Enter ↵' : 'press Enter ↵')}
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
