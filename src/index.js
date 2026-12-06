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
  const primaryIndex = primaryIndexOf(controls);

  // The next step takes the focus, so that Enter goes on. Without scrolling: on a screen with
  // more text than fits, the reader starts at the title and not at the buttons.
  const primaryButton = React.useRef(null);
  React.useEffect(() => {
    primaryButton.current?.focus({ preventScroll: true });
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

  const hasHead = !!title || !!description || busy || share !== undefined;
  const hasBody = !!children || controls.length > 0;

  return (
    <section className="asya" style={frameStyle}>
      <div className="asya-column" style={columnStyle} data-split={hasHead && !!children ? '' : undefined}>
        {hasHead && (
          <div className="asya-head">
            {/* How far: said first, above the question. */}
            {share !== undefined && !busy && progressLine}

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
                className="asya-content"
                style={{ alignSelf: contentAlignSelf, flexGrow: contentFlexGrow, overflow: contentOverflow }}
              >
                {children}
              </div>
            )}

            {controls.length > 0 && (
              <div className="asya-controls" style={{ alignSelf: controlsAlignSelf, justifyContent: controlsJustifyContent }}>
                {controls.map((item, index) => (
                  <button
                    key={index}
                    type="button"
                    className="asya-button"
                    data-kind={KINDS[item.variant] || (index === primaryIndex ? 'primary' : 'quiet')}
                    data-tone={item.color === 'error' || item.color === 'danger' ? 'danger' : undefined}
                    ref={index === primaryIndex ? primaryButton : undefined}
                    disabled={item.disabled === true}
                    onClick={item.action || props.actionClick}
                  >
                    {item.title || "OK"}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
