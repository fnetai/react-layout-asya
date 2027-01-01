---
tags:
  - asya
  - layout
  - frame
  - form
  - ux
  - react
  - flownet
  - reference

summary: |
  The reference for `@fnet/react-layout-asya`, the frame of one screen of a Flownet form: a
  title, a few words, the content and the buttons, at a size a person can read on a phone held
  either way, a tablet and a desk. It covers what the frame is for and its three rules, the
  parts of a screen, every prop, the buttons, progress and the five ways it is shown (a
  line, steps, dots, a count, a ring), the way back to the screen before, what stays in its
  place while a host changes screens, the form object a flow changes a shown screen with, the custom properties that set the look, the measured sizes at six
  screens, what changed from 0.1, the limits and how to look at it.

queries:
  # Questions
  - "What is @fnet/react-layout-asya?"
  - "What is the Asya layout in Flownet?"
  - "How does a Flownet form lay out its title, description, content and buttons?"
  - "How big is the text of a form on a phone?"
  - "How does a form screen adapt to a phone held sideways?"
  - "How do I change the colours of a Flownet form?"
  - "How do I make a form dark?"
  - "How do I show how far the user is in a form?"
  - "How do I show progress as dots, steps, a count or a ring instead of a bar?"
  - "How do I show step 3 of 9 on a form screen?"
  - "What kinds of progress does the Asya frame have?"
  - "Why does the progress of a form move from the value of the screen before?"
  - "What does data-fnet-stays on the back arrow and the progress do?"
  - "Why does the frame not animate its arrival under data-fnet-brings?"
  - "How does a form screen show a way back to the question before?"
  - "Why does a group of questions show only one back arrow?"
  - "Which back arrow does a frame inside a frame show?"
  - "What is data-fnet-back on the back arrow?"
  - "Does the hint say Cmd Enter on a Mac?"
  - "What is actionBack of the Asya frame?"
  - "Why does a screen arrive from above when I go back?"
  - "How does a flow change the title of a form that is already on the screen?"
  - "Which button of a form is the primary one?"
  - "Does the Asya layout need Material UI?"
  - "How do I write a form of my own that looks like the others?"
  - "Can a form use another layout than Asya?"
  - "How does a form send its answer?"
  - "How do I make an answer required in a form?"
  - "How do I validate what was typed in a form?"
  - "Does Enter send a form?"
  - "How do I style a text field in a form of my own?"
  - "How do I draw a list of options in a form?"

  # Noun/keyword phrases
  - "@fnet/react-layout-asya"
  - "frame of a screen"
  - "title description progress controls"
  - "controls variant focus color"
  - "actionClick"
  - "form.setTitle form.setControls form.setProgress"
  - "--asya-accent --asya-bg --asya-ink"
  - "container query cqi"
  - "safe-area-inset"
  - "dynamic viewport height"
  - "fluid typography rem"
  - "44 point touch target"
  - "answer value required validate"
  - "actionAnswer"
  - "press Enter hint"
  - "asya-field asya-option asya-options asya-key asya-label"
  - "progress step of kind"
  - "progress kind bar steps dots count ring"
  - "page control dots"
  - "data-fnet-stays asya-back asya-progress"
  - "data-fnet-brings"
  - "labels step count"

  # Imperative/task forms
  - "Lay out one screen of a form"
  - "Give a form screen a progress line"
  - "Change the accent colour of a form"
  - "Write a question component inside the Asya frame"
  - "Look at a form at phone, tablet and desktop sizes"

  # Symptoms
  - "the text of the form is tiny on a phone"
  - "the form sets the font size of the whole page"
  - "the buttons are under the keyboard"
  - "the screen opens scrolled down to the buttons"
  - "the frame has no height"
  - "Please fill this in."
  - "Enter does not send the form"
---

# `@fnet/react-layout-asya`

The reference for `@fnet/react-layout-asya` 0.2.9, built with the Flownet CLI 1.77.1 and
run with React 18.3. The statements about what is drawn are tests in `tests/frame.test.mjs`; the
sizes were measured in Chrome at six screen sizes.

## What it is for

A form in Flownet is a row of screens, and a flow decides which screen comes next. Each
screen says one thing and asks for one thing. Asya is the frame of such a screen: it places
a title, a few words under it, the content (what the person answers with) and the buttons.

The frame is for people. A person holds a phone upright or sideways, sits at a desk, has
chosen a larger text size, uses a thumb. So the frame decides what a form should not have to
decide again: how large the words are, how much room is around them, where the buttons are,
and what changes when the screen is another one.

A form is the frame with one thing in it:

```jsx
import Layout from '@fnet/react-layout-asya';

export default (props) => (
  <Layout {...props}>
    <input ... />
  </Layout>
);
```

Everything the flow wrote under `props:` goes to the frame (title, description, controls),
and the form adds its content. `@fnet/form-dialog` is the frame with no content.

## Three rules

1. **Text is sized in rem, and the root size is the reader's.** The text size chosen on the
   phone and the zoom of the browser stay in force. The frame never sets a size on `html`,
   and nothing is under 1rem (16 points for most readers) except a small label.
2. **What grows, grows with the room the frame is given**, not with the window. Sizes use
   `cqi`, a hundredth of the width of the frame. A frame in half a page behaves like a frame
   on a small screen.
3. **Every colour, size and gap is a custom property** that starts with `--asya-`. The look
   is changed by setting them, on the frame or on anything around it; no theme object.

## The parts of a screen

```
┌ .asya ───────────────────────────────┐   the frame: fills its parent, scrolls if it must
│ ┌ .asya-column ────────────────────┐ │   one column, at most 40rem of text wide, centred
│ │ .asya-head                       │ │
│ │   .asya-way (the way back,       │ │
│ │     beside how far)              │ │
│ │   progress (a number: how far)   │ │
│ │   h1.asya-title                  │ │
│ │   p.asya-description             │ │
│ │   progress (true: busy)          │ │
│ │ .asya-body                       │ │
│ │   .asya-content   (children)     │ │
│ │   .asya-controls  (buttons)      │ │
│ └──────────────────────────────────┘ │
└──────────────────────────────────────┘
```

Only what there is gets drawn: a screen with a title and nothing else has no body.

## Props

| Prop | Is |
| --- | --- |
| `title` | the question or the heading: a text, or `{ value, alignSelf }` |
| `description` | a few words under it: a text, or `{ value, alignSelf }` |
| `progress` | a number from 0 to 1 (how far; above 1 it is read as a percentage), `true` (something is going on), or a place among steps: `{ step, of, kind }` (see "Progress") |
| `controls` | the buttons, a list (see below) |
| `actionClick` | what a button without an action of its own does. A flow passes the function that says "this step is done" |
| `answer` | on a screen that asks: what the answer is and when it may be sent (see "A screen that asks") |
| `actionAnswer` | what sending the answer does. A flow passes the function that says "this step is done, and this is its answer" |
| `actionBack` | what going back does. When it is given, the frame shows the way back (see "A way back") |
| `arrived` | `back`: the person came back to this screen, and it arrives from above |
| `labels` | `{ back, step, count }`: the words the frame says itself, for another language. `step` is read out (`Step {step} of {of}`), `count` is shown (`{step} / {of}`) |
| `form` | an object the frame writes its setters to (see "The form object") |
| `layout` | where the parts sit: `{ container: { justifyContent, alignItems, rowGap, color, backgroundColor, overflow }, content: { alignSelf, flexGrow, overflow } }` |
| `children` | the content |

The flat names of the earlier releases are read too: `titleAlignSelf`, `descriptionAlignSelf`,
`progressAlignSelf`, `contentAlignSelf`, `contentFlexGrow`, `contentOverflow`,
`controlsAlignSelf`, `controlsJustifyContent`.

## Buttons

```yaml
controls:
  - title: Next
  - title: Back
  - title: Skip
    variant: text
```

| Key | Is |
| --- | --- |
| `title` | the words on the button; `OK` when left out |
| `action` | what a click does; without it the click calls `actionClick` |
| `variant` | `primary`, `quiet`, `outlined` or `text`. `contained`, the name of the earlier releases, means `primary` |
| `focus` | `true`: this button is the next step |
| `color` | `error` (or `danger`): the button warns |
| `disabled` | `true`: it cannot be clicked |

**One button is the next step.** It is the one with `focus: true`, or else the first. It is
drawn filled (`primary`). The others are quiet unless they name a `variant`.

On a screen that only says something, the next step has the keyboard focus when the screen
appears, so Enter goes on. The focus is given without scrolling: a screen with more text
than fits opens at its title.

A button is at least 44 points high (2.75rem), which is what a finger needs. In a narrow
frame the buttons are 48 points high and take the whole line, one under the other.

## A screen that asks

A form tells the frame what its answer is, and the frame sends it. So every question is
sent the same way, whatever it is answered with:

```jsx
export default (props) => {
  const [value, setValue] = React.useState(props.input?.value ?? '');

  return (
    <Layout {...props} answer={{ value, required: props.input?.required }}>
      <input value={value} onChange={(event) => setValue(event.target.value)} />
    </Layout>
  );
};
```

| Key of `answer` | Is |
| --- | --- |
| `value` | the answer as it is now |
| `required` | `true`: an empty answer cannot be sent. Empty is nothing, a text of spaces, a list with nothing in it; `0` and `false` are answers |
| `validate` | a function of the value: a text says why the answer cannot go, `false` says so without a reason, anything else lets it go. It is not asked about an empty answer |
| `multiline` | `true`: Enter is a new line here, and Ctrl or Cmd with Enter sends |
| `messages` | `{ required, invalid }`: the words to say, for another language |
| `hint` | the words beside the buttons, or `false` for none |

What the frame does with it:

- **Sending.** The next step (the primary button), and Enter in the content, send the
  answer: `actionAnswer(value)`. In a flow that is the result of the step (`result:`). When
  there is no `actionAnswer` (a flow built by a CLI up to 1.28.0), sending calls `actionClick`.
- **A question always has a button.** With no `controls`, the frame shows `OK`.
- **An answer that cannot go** is not sent, and the reason is shown under the content, with
  the role `alert`: `Please fill this in.` for a required answer that is empty, or what
  `validate` said. It goes away when the answer changes. "Changes" is by identity: a form
  whose answer is an object or a list keeps it the same object until it really changes
  (state, or `useMemo`). A form that builds a new object at every draw gives the frame a new
  answer each time, and the message is gone as soon as it was said.
- **The other buttons** do what they do on any screen: their own `action`, or `actionClick`,
  which is "done, without an answer". A `Skip` button skips also when the answer is required.
- **Enter** sends from a field. In a `textarea`, or with `multiline: true`, it is a new line
  and Ctrl or Cmd with Enter sends. A key on a button or a link is left to it.
- **Where the keyboard starts.** At a desk (a pointer that hovers), the first field of the
  content has the focus, so the person can type at once, and beside the buttons it says
  `press Enter ↵`. On a touch screen nothing is focused: the keyboard would cover the
  question before it was read.
- **The focus is not taken from a field the person is in.** With several frames on one
  screen (pieces of flow side by side), a frame that appears while the keyboard is in the
  content of another frame leaves it there: the first one that asks keeps the keyboard, and
  a frame that only says something does not pull it to its button. (From 0.2.5; until then
  the frame that appeared last took the focus.)

`isEmpty(value)` is exported, for a form that wants the same meaning of empty.

## Progress

- `progress: 0.4` draws a line that is 40% full, **above the title**: where the person is,
  said before the question.
- `progress: true` draws a moving line **under the description**: something is going on.

The line has the role `progressbar`, with `aria-valuenow` when there is a number.

### A place among steps

A line that fills says a share. Questions are counted, though, and a person asks "which one
am I at, of how many". `progress` can say that, and how to show it (from 0.2.7):

```js
progress: { step: 3, of: 9, kind: 'dots' }
```

| `kind` | Draws |
| --- | --- |
| `bar` (or none) | the line that fills, two ninths full: the steps that are behind |
| `steps` | a line in nine pieces, the first three filled: up to the step the person is at |
| `dots` | a dot for each step. The one the person is at is longer and in the accent colour, the ones behind are darker than the ones ahead |
| `count` | the words `3 / 9`, the number in the ink and the rest quieter |
| `ring` | a ring 2rem across that closes with the share, with the step in it |

- **`step` counts from 1**, and `of` is the number of steps. The share that is read out
  (`aria-valuenow`) is the steps behind: `(step - 1) / of`. A screen reader also hears the
  place in words: `aria-valuetext="Step 3 of 9"` (`labels.step`).
- **Every step done** is said as a share with the number of steps: `{ value: 1, of: 9, kind }`.
  Then every piece is filled, no dot is the long one, the count says `9 / 9`, and the ring
  holds a tick that is drawn when it has closed.
- **Many steps as dots**: above nine, seven dots are seen at a time. The row moves along
  under that window so that the one the person is at stays in the middle, and at an edge
  with more dots behind it the last two get smaller, as the page dots of a phone do.
- **A kind needs `of`.** `{ value: 0.5, kind: 'dots' }` has no steps to draw and is the
  line. A kind the frame does not know is the line too.
- `dots`, `count` and `ring` are as wide as they are and stand where the line starts: beside
  the arrow of the way back, or alone above the title.
- The words of `count` are `labels.count` (`'{step} / {of}'`); the number is where `{step}`
  is, so `'Soru {step} / {of}'` works.

### It moves from where it was

A screen takes the place of another, and how far was already on the one before. The new
frame starts from that and moves to its own: the line grows, the pieces fill one after
another, the long dot gives its length to the next, the number rolls up (down when the
person went back), the ring closes further.

- **How it knows**: the frame remembers what the last frame drawn in the same element said
  (the element its `section` is a child of: where a flow's app puts each form). Same `kind`
  and same `of`, another place: it starts from there. Anything else, or no frame before it:
  it is simply drawn.
- A flow that changes the number on a shown screen (`form.setProgress`) moves it the same
  way.
- Not for a reader who asked for less motion, and not where the page cannot say whether one
  did (no `matchMedia`): how far is then drawn as it is.
- What is read out is never the starting value: `aria-valuenow` and `aria-valuetext` say
  where the person is from the first drawing.

## A way back

Screens that follow one another can have a way back. The frame does not know what came
before; whoever shows the screens in a row does, and gives the frame `actionBack`. A flow
does that for its form steps when it says `features: back: true` (the Flownet CLI after
1.28.0; see the forms reference of the CLI).

- **With `actionBack`** the frame draws an arrow above the question, at the left, where the
  words start. How far (`progress`, a number) stands beside it in the same line
  (`.asya-way`). Without `actionBack` there is no such line, and the screen is what it was.
- **The arrow is a button** 44 points wide and high, named `Back` for a screen reader
  (`labels.back` gives other words). It comes first in the order of Tab; at a desk the
  keyboard still starts in the field, or on the next step of a screen that only says
  something.
- **Going back takes the answer with it.** On a screen that asks, `actionBack` is called
  with the answer as it is now, also when it may not be sent yet (empty and required, or
  not accepted): going back is not sending, and what the person typed is for whoever leads
  back to keep. On a screen that only says something it is called with nothing.
- **A screen the person came back to arrives from above** (`arrived: 'back'`), as if the
  one before had been waiting there; every other screen arrives from below, as always.
  Neither moves for a reader who asked for less motion.
- Where lines run from right to left (`dir="rtl"` around the frame), the arrow points to
  the right. Read from the style sheet; not looked at.
- **The arrow is marked `data-fnet-back`**: it is the way back of the screen, for whoever
  leads there another way. The app of a flow that keeps the back of the browser
  (`@fnet/react-app` 0.1.27, `features: history: true` on the flow) presses it for the
  person, so going back in the browser takes the answer with it as the arrow does. A form
  without the frame marks its own button the same way. (From 0.2.8.)

### One arrow

A frame inside a frame is a question under a heading that stays: a group
(`@fnet/form-group`), where the frame around has the title of the group and the frame
inside changes with each question. Both can have a way back: the group to the screen
before it, the question to the question before. There is one arrow, in the head of the
frame around, and it leads the nearest way: back inside the group while the question has
one, and out of the group from its first question. (From 0.2.8; before, each frame drew
its own arrow, the one of the group above its heading and the one of the question above
the question.)

- **How**: a frame that is inside another and has a way back (its own `actionBack`, or one
  it took from a frame inside it) tells the frame around (an event, `asya-way`, on its
  element, which goes up the page, also out of a flow that is mounted). The frame around
  takes it, and the frame inside then draws no arrow. The way given up is the one the
  frame would lead itself: the inner way first, then its own, with the answer as it is
  when the arrow is pressed. So with a group inside a group (three or more frames), the
  one arrow at the top still leads the nearest way at any depth, and no frame inside shows
  one. (Any depth from 0.2.9; in 0.2.8 the arrow passed over the questions of the innermost
  group.)
- **A frame around without a way back of its own** (a group that is the first screen, or a
  middle group without `actionBack`) shows the arrow as soon as a question inside has one,
  or hands it further up when another frame surrounds it.
- **Several frames inside one** (pieces of flow side by side) keep their own arrows: the
  frame around cannot say which one its arrow would mean.

Looked at in Chrome at 390×844, 320×568 and 1280×800 with `?show=way`: three questions,
back from the second with a word typed and not sent, and forward again with the word still
there.

## What stays, and who brings the screen in

Two things about a host that changes screens, a flow's app (`@fnet/react-app` 0.1.26 or
later). The frame only marks and yields; without such a host nothing here does anything.

**What stays.** The arrow of the way back and how far are the same things on the next
screen. The frame marks them: `data-fnet-stays="asya-back"` on the arrow,
`data-fnet-stays="asya-progress"` on how far (not on the moving line of "something is going
on"). The app gives a marked thing a name of its own in the view transition
(`fnet-stays-<key>`), so it is not part of the picture of the screen that slides or fades
away: it holds its place, or glides to its new one (how far is shorter on the first screen
with an arrow), while the question changes under it. The style sheet of the frame says how
they change: when both screens have the thing, the new one is there at once and moves
itself (see "It moves from where it was"); one that only the old or only the new screen has
fades.

**Who brings the screen in.** A screen arrives gently: its title, then its words (40 ms
later), then what is asked (80 ms), each rising 0.75rem while it fades in; from above when
`arrived: 'back'`. The arrow and how far do not arrive, since they stay. When the app
brings the screen in with a transition of its own (push, zoom, cards ...) it says so on its
element (`data-fnet-brings`), and the frame then does not arrive on its own as well. With
the app's `slide`, and without an app, the frame arrives as described.

| The style sheet reads | Set by | Does |
| --- | --- | --- |
| `[data-fnet-brings] .asya-column` | the app, on its element | no arrival of the frame's own (`--asya-arrive: none`) |
| `::view-transition-old/new(fnet-stays-asya-back)`, `(fnet-stays-asya-progress)` | the names the app gives what is marked | the new one at once; fading when only one screen has it |

Before 0.2.7 the whole column arrived as one, the arrow and how far with it.

## The hint beside the button

At a desk a screen that asks says how the keyboard sends: `press Enter ↵`. Where Enter is a
new line (a field with lines, or `answer.multiline`), it is Enter with a key held: the hint
says `⌘ Enter ↵` on a Mac (and on an iPhone or iPad with a keyboard) and `Ctrl + Enter ↵`
elsewhere, from the platform the browser names. Both keys send on every machine. `answer.hint`
gives other words, or `false` for none. (Before 0.2.8 it said `Ctrl + Enter ↵` everywhere.)

## The form object

A flow can change a screen that is already shown. It gives the frame an object, and the frame
writes functions to it:

```jsx
const form = {};
<Layout form={form} title="Question 1 of 5" progress={0.2} />

form.setTitle('Question 2 of 5');
form.setProgress(0.4);
```

`setTitle`, `setDescription`, `setProgress`, `setControls`, and one setter for each key of
`layout` (`setContainerJustifyContent`, `setContainerAlignItems`, `setContainerRowGap`,
`setContainerColor`, `setContainerBackgroundColor`, `setContainerOverflow`,
`setContentAlignSelf`, `setContentFlexGrow`, `setContentOverflow`, `setTitleAlignSelf`,
`setDescriptionAlignSelf`, `setProgressAlignSelf`, `setControlsAlignSelf`).

In a flow these are reached with `f::`, as in `f::setTitle` (see the forms reference of the
Flownet CLI).

## The look: custom properties

Set on `.asya` or on anything around it. The second value is the one for a reader who asked
for a dark screen (`prefers-color-scheme: dark`).

| Property | Is | Default |
| --- | --- | --- |
| `--asya-bg` | the background of the frame | `#ffffff` / `#000000` |
| `--asya-ink` | the text | `#1d1d1f` / `#f5f5f7` |
| `--asya-ink-soft` | the description | `#6e6e73` / `#a1a1a6` |
| `--asya-accent` | the next step, the progress line, the focus ring | `#0071e3` / `#2997ff` |
| `--asya-on-accent` | the text on the accent | `#ffffff` |
| `--asya-quiet` | a quiet button, the track of the progress line | black at 6% / white at 14% |
| `--asya-line` | the border of an outlined button | black at 16% / white at 24% |
| `--asya-danger` | a button that warns | `#d70015` / `#ff453a` |
| `--asya-font` | the typeface | the system's (`system-ui`) |
| `--asya-radius` | the corners a content may use | `0.875rem` |
| `--asya-measure` | the widest a line of text gets | `40rem` |

The sizes are set on `.asya-column`, and can be set there or on anything inside it:
`--asya-title`, `--asya-lead` (the description), `--asya-body`, `--asya-small`, `--asya-gap`,
`--asya-pad-inline`, `--asya-pad-block`.

```css
.my-brand { --asya-accent: #b3261e; --asya-font: "Inter", system-ui; }
```

`layout.container.backgroundColor` and `.color` set `--asya-bg` and `--asya-ink` for one
screen. `transparent` lets what is behind the frame show, a picture for instance.

**A content should use the same properties**: `font: inherit`, `color: inherit`,
`var(--asya-quiet)` for a surface, `var(--asya-accent)` for what is chosen. Then a form made
by someone else looks like the others and follows the same theme.

## What a content is made of

Most contents are one of two things: a field to type in, or a list to pick from. The style
sheet of the frame draws both, so a form puts a class on its own element and writes no CSS:

```jsx
<input className="asya-field" placeholder="Type your answer here" />

<textarea className="asya-field" />

<div className="asya-options" role="radiogroup">
  <button type="button" role="radio" className="asya-option" aria-checked={picked === 'a'}>
    <span className="asya-key">A</span>
    A friend told me
  </button>
</div>

<label className="asya-label" htmlFor="more">Your words</label>
```

| Class | On | Draws |
| --- | --- | --- |
| `asya-field` | `input`, `textarea` | a line under the text, in the accent while it is typed in, in the warning colour with `aria-invalid="true"`. What is typed is from 18px to 24px (`--asya-answer`), never under 16px: below that a phone zooms the page in when the field is touched. A `textarea` grows with what is typed, up to 40% of the screen |
| `asya-options` | the element around the options | a column with a gap |
| `asya-option` | a `button` | a row at least 48 points high. The one with `aria-checked="true"` or `aria-pressed="true"` is drawn as picked: the look comes from the attribute a screen reader hears, so the two cannot disagree |
| `asya-key` | a `span` in an option | the key that picks it at a desk (A, B, C), in a small box |
| `asya-label` | a `label`, a `p` | a small line of words over a field or under it |

The classes carry no behaviour: which option is picked, and what a key does, is the form's.

## Sizes, measured

With a root size of 16px, in Chrome:

| Screen | Title | Description | Content | A button | Side padding | Layout |
| --- | --- | --- | --- | --- | --- | --- |
| small phone 320×568 | 28 | 17.6 | 16.2 | 280×48 | 20 | one column, from the top |
| phone 390×844 | 28.5 | 18.1 | 16.3 | 343×48 | 23 | one column, from the top |
| phone sideways 844×390 | 29.5 | 21.5 | 17.5 | 44 high | 51 | two halves |
| tablet 768×1024 | 38.4 | 21 | 17.3 | 44 high | 46 | one column, centred |
| tablet sideways 1024×768 | 45 | 22 | 17.9 | 44 high | 61 | one column, centred |
| desk 1280×800 | 48 | 22 | 18 | 44 high | 64 | one column, centred |

What changes with the room:

- **A narrow frame (under 30rem, a phone held upright)** starts near the top and not in the
  middle. The keyboard takes the lower half of the screen when a field is touched, and what
  is asked stays in sight above it. The buttons take the whole line.
- **A low and wide frame (under 30rem high and over 36rem wide, a phone held sideways)**
  has no height to stack everything. A screen with something to answer with is split: the
  words on the left, the content and the buttons on the right. A screen with words and a
  button only stays one column.
- **Otherwise** the column is in the middle of the frame. When it is higher than the frame
  it starts at the top and the frame scrolls.
- The padding is never less than the safe areas of the device (`env(safe-area-inset-*)`),
  so nothing is under a notch or the bar at the bottom of a phone.
- A screen arrives with a short fade and rise. A reader who asked for less motion gets none.

## A frame inside a frame

A piece of flow can be mounted in the content of a screen (see `Mount` in the reference of
`@fnet/react-app`). Its screens are frames too, so there is a frame inside a frame. The outer
one has the room, the background and the scrolling. The inner one is content: it keeps its
title, its words, its content and its buttons, and has no background, no padding, no height
and no scrolling of its own. Its sizes follow its own width, which is the width of the
content of the outer frame.

## Height

The frame is as high as its parent (`block-size: 100%`) and scrolls inside when its content
is higher. A parent with no height of its own gives a frame as high as its content.

For a whole page, the element that holds the frame should be as high as the screen that is
visible: `height: 100dvh`, not `100vh`. On a phone `100vh` is the height with the browser's
bars hidden, so the bottom of the page, where the buttons are, lies under the bar. The
viewport meta needs `viewport-fit=cover` for the safe areas to be known.

## What changed from 0.1

0.1 measured the window in JavaScript, set the font size of the whole page from the size of
the window (`html { font-size: clamp(10px, calc(1vw + 1vh), 18px) }` and six more rules like
it) and drew with Material UI. 0.2 is one style sheet and plain elements.

| | 0.1 | 0.2 |
| --- | --- | --- |
| the root font size | set by the frame, in pixels, for the whole page | not touched |
| a reader who chose a larger text size | not followed: the root was set in pixels | followed |
| the title on a phone 390 wide | 2.5rem whatever the width (40px, by its style sheet) | 28.5px, growing with the frame to 48px |
| what the sizes follow | the window, measured on `resize` | the frame, by container queries |
| first drawing | nothing until the window was measured | at once |
| what it is drawn with | `@mui/material` (Typography, Button, LinearProgress) | plain elements; the source imports React only (the build still lists emotion, fnetai/cli#61) |
| the title | a paragraph | an `h1` |
| buttons | all filled, small | one next step, the others quiet; 44 points high |
| a phone held sideways | the same stack | two halves |
| dark | no | follows the reader |
| safe areas, a busy line that respects reduced motion | no | yes |
| `progress: <number>` | drawn as busy | how far |
| the look | the Material UI theme | `--asya-*` properties |

It is published as 0.2, so a form that asks for `^0.1` keeps the frame it was made with
until it asks for `^0.2`. The props are the same; what a form has to look at when it moves:

- A Material UI field inside the frame keeps the Material UI look (its own font and
  colours), and does not follow a dark screen. Content that uses `font: inherit` and the
  `--asya-*` properties does.
- The `size` of a control is no longer read; every button has the size a finger needs.
- `useLayout` (the hook that measured the window) is gone. Nothing outside the frame used it.

## Limits

- **The frame follows its width, and the height of the window.** The split for a low and
  wide frame looks at the height of the viewport, not of the frame: a frame in a low box on a
  tall page is not split.
- **Safe areas inside an iframe are zero.** `env(safe-area-inset-*)` does not reach a
  document in a frame from another address.
- **A browser without container queries** (before 2023) is not supported.
- **How far starts from the frame before it in the same element only.** A form that wraps
  the frame in an element of its own gives each screen a new place: how far is then drawn
  as it is, without moving.
- **The dots of many steps do not say how many there are.** Seven are seen; `count` or
  `ring` says the number.
- **The ring holds two digits.** From step 100 it is drawn without a number.
- Not looked at while it moves: the tool that looks at the page gives no picture during a
  view transition. The end states of every kind were looked at in Chrome, and the values
  half way were read from the page.
- Not measured: a real phone (Chrome's phone sizes were used, which have no notch and no
  browser bars), a screen reader, right-to-left text.

## Looking at it

| Command | Does |
| --- | --- |
| `fnode build`, then `frun test` | `tests/frame.test.mjs` on the built package: screens drawn into a DOM, questions typed into and sent |
| `frun look` | builds the demo page (`app/index.js`) and serves it. `/sizes.html` shows it at six screen sizes at once; `?show=welcome`, `question`, `choice`, `lines`, `long`, `busy`, `steps`, `way`, `far` picks the screen. `?show=way&kind=dots&of=6` shows questions in a row with that kind of how far; `?show=far&of=14` shows the five kinds side by side, moved by two buttons |
