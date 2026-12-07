# @fnet/react-layout-asya

The frame of one screen of a form: a title, a few words, the content and the buttons, at a
size a person can read on a phone held either way, a tablet and a desk.

```jsx
import Layout from '@fnet/react-layout-asya';

<Layout
  title="What should we call you?"
  description="Your first name is enough."
  progress={0.4}
  controls={[{ title: 'OK' }, { title: 'Back' }]}
  actionClick={next}
>
  <input />
</Layout>
```

- **Text in rem, and the root size is the reader's.** Nothing is under 1rem; the frame never
  sets a size on the page.
- **Sizes follow the room the frame is given** (container queries), so a frame in half a
  page behaves like a frame on a small screen.
- **One button is the next step**; it has the focus, so Enter goes on. A button is at least
  44 points high.
- **A screen that asks says what its answer is** (`answer={{ value, required, validate }}`),
  and the frame sends it: with the next step or Enter, not while it is empty or not valid.
- **How far is a share or a place among steps**: `progress={0.4}` is a line that fills;
  `progress={{ step: 3, of: 9, kind: 'dots' }}` is shown as `bar`, `steps`, `dots`, `count`
  or `ring`, and moves from what the screen before said to its own.
- **A phone held upright** starts near the top, clear of the keyboard; **held sideways**, the
  words go left and the answer right.
- **The look is custom properties**: `--asya-accent`, `--asya-bg`, `--asya-ink` and the rest.
  Dark follows the reader. Safe areas and reduced motion are respected.
- **A field and a list of options come with it** (`asya-field`, `asya-option`), so a form
  puts a class on its element and writes no CSS.
- Plain elements and one style sheet. No Material UI.

In a Flownet flow a form is this frame with one thing in it; `@fnet/form-dialog` is the frame
alone.

The reference, with every prop, the properties and the measured sizes:
[.justai/expert/reference/asya.md](https://github.com/fnetai/react-layout-asya/blob/main/.justai/expert/reference/asya.md).

`frun look` serves a demo page; `/sizes.html` shows it at six screen sizes at once.
