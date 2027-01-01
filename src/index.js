import React from 'react';

import "./index.css";
import { Far, farOf, sameFar } from "./far";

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
 *   progress             true: something is going on; a number from 0 to 1: how far; or a
 *                        place among steps, { step, of, kind }: step 3 of 9, shown as a line
 *                        (bar), a line in pieces (steps), dots, the words (count) or a ring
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
 *   labels               { back, step, count }: the words of the frame itself, for another
 *                        language. step is read out ('Step {step} of {of}'), count is shown
 *                        ('{step} / {of}')
 *
 * The arrow is marked data-fnet-back: it is the way back of the screen, for whoever leads
 * there another way (the back of the browser, kept by the app of a flow). A frame inside a
 * frame, a question in a group under one heading, has no arrow of its own: it gives its way
 * back to the frame around it, which shows one arrow for both.
 *
 * The way back and how far are the same things on the next screen. They are marked for a
 * host that changes screens (data-fnet-stays), which then keeps them in their place while
 * the rest of the screen changes. How far starts from what the screen before said, in the
 * same place, and moves to its own.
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

// What the frame that was last drawn in an element said about how far. The frame that
// takes its place there starts from it.
const saidIn = new WeakMap();

// A reader who asked for less motion sees how far as it is, at once.
const mayMove = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// After the screen was drawn once.
const soon = (run) => {
  if (typeof requestAnimationFrame !== 'function') {
    const timer = setTimeout(run, 0);
    return () => clearTimeout(timer);
  }
  let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(run); });
  return () => cancelAnimationFrame(frame);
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

// How a frame inside a frame tells the one around it about its way back: an event on its
// element, which goes up the page. The frame around it takes it by saying so on the event.
const WAY = 'asya-way';
// And how the frame around asks the ones that were there before it could listen.
const ASK = 'asya-way-ask';

// Where Enter is a new line, the key that sends with it: Cmd on a Mac, Ctrl elsewhere.
const onAMac = () => typeof navigator !== 'undefined'
  && /Mac|iPhone|iPad/.test(navigator.userAgentData?.platform || navigator.platform || '');

// The words the frame says itself.
const LABELS = { back: 'Back', step: 'Step {step} of {of}', count: '{step} / {of}' };

// A pointer that hovers and is fine: a desk, not a touch screen.
const atADesk = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

export default ({ children, ...props }) => {
  // A form object to expose methods for controlling the component externally
  const form = props.form || {};

  const [title, setTitle] = React.useState(textOf(props.title));
  const [titleAlignSelf, setTitleAlignSelf] = React.useState(placeOf(props.title, props.titleAlignSelf));

  const [progress, setProgress] = React.useState(props.progress);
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

  const far = farOf(progress);
  const busy = far?.busy === true;
  const showsFar = !!far && !busy;

  // HOW FAR MOVES. What was said before this, on this screen (a flow changed it) ...
  const said = React.useRef({ far: undefined, was: undefined });
  if (!sameFar(said.current.far, far)) said.current = { far, was: said.current.far };

  // ... or by the screen before, in the same place. This screen starts from that, and moves
  // to its own a moment later.
  const frame = React.useRef(null);
  const took = React.useRef(false);
  const [came, setCame] = React.useState(undefined);
  const [starting, setStarting] = React.useState(false);

  React.useLayoutEffect(() => {
    const place = frame.current?.parentElement;
    if (!place) return;

    if (!took.current) {
      took.current = true;
      const before = saidIn.get(place);
      if (showsFar && before && before.kind === far.kind && before.of === far.of && !sameFar(before, far) && mayMove()) {
        setCame(before);
        setStarting(true);
      }
    }

    if (showsFar) saidIn.set(place, far);
    else saidIn.delete(place);
  }, [showsFar, far?.kind, far?.of, far?.step, far?.share]);

  React.useEffect(() => (starting ? soon(() => setStarting(false)) : undefined), [starting]);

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

  // The way back: given by whoever shows the screens in a row (a flow). The answer goes with
  // it as it is now, so that what was typed is not lost by looking at the screen before.
  const canGoBack = typeof props.actionBack === 'function';
  const goBack = () => (asks ? props.actionBack(answer.value) : props.actionBack());

  // The frame around: it takes the way back of the one frame that is inside it. With
  // several inside (pieces of flow side by side) each keeps its own arrow.
  const [innerWay, setInnerWay] = React.useState(null);
  React.useEffect(() => {
    const element = frame.current;
    if (!element) return undefined;

    const hear = (event) => {
      if (event.target === element) return;
      event.stopPropagation();
      const { back } = event.detail;
      if (back === null) {
        setInnerWay(now => (now?.from === event.target ? null : now));
        return;
      }
      const inside = [...element.querySelectorAll('.asya')].filter(other => other.parentElement.closest('.asya') === element);
      if (inside.length !== 1) return;
      event.detail.taken = true;
      setInnerWay({ from: event.target, back });
    };
    element.addEventListener(WAY, hear);

    // A frame that was drawn inside this one before it could listen is asked to say it again.
    for (const other of element.querySelectorAll('.asya')) {
      if (other.parentElement.closest('.asya') !== element) continue;
      try { other.dispatchEvent(new element.ownerDocument.defaultView.CustomEvent(ASK)); } catch { /* it keeps its arrow */ }
    }
    return () => element.removeEventListener(WAY, hear);
  }, []);

  // ONE ARROW. A frame inside a frame gives the way it would lead itself (the inner way
  // first, then its own) to the one around it, when that one takes it; then it shows no
  // arrow itself. The way is given as it is at the moment it is gone: with the answer as it
  // is then, or through the innermost frame that has one.
  const hasWay = canGoBack || innerWay !== null;
  const leadBack = () => (innerWay ? innerWay.back() : goBack());
  const ownWay = React.useRef(leadBack);
  ownWay.current = leadBack;
  const [given, setGiven] = React.useState(false);
  React.useLayoutEffect(() => {
    const element = frame.current;
    if (!hasWay || !element?.parentElement?.closest?.('.asya')) {
      setGiven(false);
      return undefined;
    }

    // The event is made by the page the element is in. Whatever goes wrong with it, the
    // frame keeps its own arrow.
    const tell = (back) => {
      const detail = { back, taken: false };
      try {
        const Told = element.ownerDocument.defaultView.CustomEvent;
        element.dispatchEvent(new Told(WAY, { bubbles: true, detail }));
      } catch { return false; }
      return detail.taken;
    };
    const give = () => setGiven(tell(() => ownWay.current()));
    give();
    element.addEventListener(ASK, give);
    return () => {
      element.removeEventListener(ASK, give);
      tell(null);
    };
  }, [hasWay]);

  const showsBack = hasWay && !given;
  const labels = { ...LABELS, ...props.labels };

  const progressLine = far && (
    <Far
      far={far}
      start={starting ? came : undefined}
      was={said.current.was ?? came}
      alignSelf={progressAlignSelf}
      labels={labels}
    />
  );

  const backButton = (
    <button type="button" className="asya-back" data-fnet-stays="asya-back" data-fnet-back="" aria-label={labels.back} title={labels.back} onClick={leadBack}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19 12H5" />
        <path d="M11 6l-6 6 6 6" />
      </svg>
    </button>
  );

  const hasHead = !!title || !!description || busy || showsFar || showsBack;
  const hasBody = !!children || shownControls.length > 0;

  return (
    <section ref={frame} className="asya" style={frameStyle}>
      <div className="asya-column" style={columnStyle} data-split={hasHead && !!children ? '' : undefined} data-arrived={props.arrived === 'back' ? 'back' : undefined}>
        {hasHead && (
          <div className="asya-head">
            {/* The way back and how far: one line, said first, above the question. Without a
                way back the line of how far stands alone, as it always did. */}
            {showsBack
              ? (
                <div className="asya-way">
                  {backButton}
                  {showsFar && progressLine}
                </div>
              )
              : (showsFar && progressLine)}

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
                    {typeof answer.hint === 'string' ? answer.hint : (answer.multiline === true ? (onAMac() ? '⌘ Enter ↵' : 'Ctrl + Enter ↵') : 'press Enter ↵')}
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
