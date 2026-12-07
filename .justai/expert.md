---
tags:
  - asya
  - layout
  - flownet
  - index
  - form
  - ux

summary: |
  The index for `@fnet/react-layout-asya` (repo `fnetai/react-layout-asya`): the frame of one
  screen of a Flownet form, which places a title, a few words, the content and the buttons at a
  size a person can read on any screen. It names the reference document, the tests and the
  demo page.

queries:
  # Questions
  - "What is the fnetai/react-layout-asya repo?"
  - "Where is the documentation of @fnet/react-layout-asya?"
  - "Which version of @fnet/react-layout-asya do these documents describe?"

  # Noun/keyword phrases
  - "Index of @fnet/react-layout-asya documents"
  - "fnetai/react-layout-asya documents"

  # Imperative/task forms
  - "Find the document for the layout of a form screen"
---

# `@fnet/react-layout-asya`

The frame of one screen of a Flownet form. A screen says one thing and asks for one thing;
the frame places the title, the words under it, the content and the buttons, and decides
what a form should not decide again: the size of the words, the room around them, where the
buttons are, and what changes on a phone held sideways, a tablet or a desk. The forms of
Flownet (`@fnet/form-*`) are this frame with one thing in it.

The documents describe `@fnet/react-layout-asya` 0.2.6, built with the Flownet CLI after 1.28.0
and run with React 18.3.

## Documents

| Document | Holds |
| --- | --- |
| `expert/reference/asya.md` | the reference: what the frame is for, its three rules, the parts of a screen, the props, buttons, a screen that asks (the answer, required, validate, Enter), progress, the way back, the form object, the custom properties that set the look, the classes a content is made of (field, options), the sizes measured at six screens, height and the viewport, what changed from 0.1, limits |

## Sources

| Folder | Holds |
| --- | --- |
| `src/` | `index.js` (the component) and `index.css` (the style sheet, with the reason for each rule) |
| `tests/` | `frame.test.mjs`: screens drawn into a DOM, and the rules of the style sheet |
| `app/` | `index.js`, six demo screens, and `sizes.html`, which shows one of them at six screen sizes at once |
