// Run with: frun test   (after fnode build)
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { React, lib, draw, act } from './env.mjs';

const Layout = lib.default;
const h = React.createElement;

const q = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const click = (element) => act(async () => { element.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); });

test('a screen: the title is the heading, then the words, the content and the buttons', async () => {
  const screen = await draw(h(Layout, {
    title: 'What should we call you?',
    description: 'Your first name is enough.',
    controls: [{ title: 'OK' }, { title: 'Back' }]
  }, h('input', { id: 'field' })));

  assert.equal(q('.asya h1.asya-title').textContent, 'What should we call you?');
  assert.equal(q('.asya p.asya-description').textContent, 'Your first name is enough.');
  assert.ok(q('.asya-content #field'));
  assert.deepEqual(all('.asya-button').map(button => button.textContent), ['OK', 'Back']);

  // in the order a person reads them
  const order = all('.asya-title, .asya-description, .asya-content, .asya-controls').map(element => element.className);
  assert.deepEqual(order, ['asya-title', 'asya-description', 'asya-content', 'asya-controls']);

  await screen.remove();
});

test('the first button is the next step and has the focus; the others are quiet', async () => {
  const screen = await draw(h(Layout, { title: 'T', controls: [{ title: 'Next' }, { title: 'Back' }, { title: 'Skip' }] }));

  assert.deepEqual(all('.asya-button').map(button => button.dataset.kind), ['primary', 'quiet', 'quiet']);
  assert.equal(document.activeElement.textContent, 'Next');

  await screen.remove();
});

test('focus: true says which button is the next step', async () => {
  const screen = await draw(h(Layout, { title: 'T', controls: [{ title: 'Back' }, { title: 'Next', focus: true }] }));

  assert.deepEqual(all('.asya-button').map(button => button.dataset.kind), ['quiet', 'primary']);
  assert.equal(document.activeElement.textContent, 'Next');

  await screen.remove();
});

test('the kinds of button, by the names of today and of the earlier releases', async () => {
  const screen = await draw(h(Layout, {
    title: 'T',
    controls: [
      { title: 'a', variant: 'contained' }, { title: 'b', variant: 'outlined' }, { title: 'c', variant: 'text' },
      { title: 'd', variant: 'quiet' }, { title: 'e', color: 'error' }, { title: 'f', disabled: true }, {}
    ]
  }));

  const buttons = all('.asya-button');
  assert.deepEqual(buttons.map(button => button.dataset.kind), ['primary', 'outlined', 'text', 'quiet', 'quiet', 'quiet', 'quiet']);
  assert.equal(buttons[4].dataset.tone, 'danger');
  assert.equal(buttons[5].disabled, true);
  assert.equal(buttons[6].textContent, 'OK', 'a button without a title says OK');

  await screen.remove();
});

test('a button does its own action; without one, it says the step is done', async () => {
  const calls = [];
  const screen = await draw(h(Layout, {
    title: 'T',
    actionClick: () => calls.push('done'),
    controls: [{ title: 'Next' }, { title: 'Help', action: () => calls.push('help') }]
  }));

  const [next, help] = all('.asya-button');
  await click(help);
  await click(next);
  assert.deepEqual(calls, ['help', 'done']);

  await screen.remove();
});

test('progress: a number says how far, above the title; true says something is going on, under the words', async () => {
  let screen = await draw(h(Layout, { title: 'T', description: 'D', progress: 0.4 }));
  let bar = q('.asya-progress');
  assert.equal(bar.getAttribute('aria-valuenow'), '40');
  assert.equal(bar.hasAttribute('data-busy'), false);
  assert.equal(q('.asya-head').firstElementChild, bar);
  await screen.remove();

  screen = await draw(h(Layout, { title: 'T', description: 'D', progress: 40 }));
  assert.equal(q('.asya-progress').getAttribute('aria-valuenow'), '40', 'a number above 1 is a percentage');
  await screen.remove();

  screen = await draw(h(Layout, { title: 'T', description: 'D', progress: true }));
  bar = q('.asya-progress');
  assert.equal(bar.hasAttribute('data-busy'), true);
  assert.equal(bar.getAttribute('aria-valuenow'), null);
  assert.equal(q('.asya-head').lastElementChild, bar);
  await screen.remove();
});

test('a text may come as { value, alignSelf }', async () => {
  const screen = await draw(h(Layout, { title: { value: 'Centered', alignSelf: 'center' }, description: { value: 'Words' } }));
  assert.equal(q('.asya-title').textContent, 'Centered');
  assert.equal(q('.asya-title').style.alignSelf, 'center');
  assert.equal(q('.asya-description').textContent, 'Words');
  await screen.remove();
});

test('the form object: a flow changes a screen that is already shown', async () => {
  const form = {};
  const screen = await draw(h(Layout, { form, title: 'Question 1 of 5', progress: 0.2, controls: [{ title: 'Next' }] }));

  for (const name of ['setTitle', 'setDescription', 'setProgress', 'setControls', 'setContainerBackgroundColor', 'setContentAlignSelf']) {
    assert.equal(typeof form[name], 'function', name);
  }

  await screen.during(() => {
    form.setTitle('Question 2 of 5');
    form.setDescription('Almost there.');
    form.setProgress(0.4);
    form.setControls([{ title: 'Next' }, { title: 'Back' }]);
  });

  assert.equal(q('.asya-title').textContent, 'Question 2 of 5');
  assert.equal(q('.asya-description').textContent, 'Almost there.');
  assert.equal(q('.asya-progress').getAttribute('aria-valuenow'), '40');
  assert.equal(all('.asya-button').length, 2);

  await screen.during(() => form.setControls(undefined));
  assert.equal(all('.asya-button').length, 0);

  await screen.remove();
});

test('only what there is gets drawn', async () => {
  let screen = await draw(h(Layout, { title: 'Only a title' }));
  assert.ok(q('.asya-head'));
  assert.equal(q('.asya-body'), null);
  assert.equal(q('.asya-description'), null);
  assert.equal(q('.asya-progress'), null);
  assert.equal(q('.asya-column').hasAttribute('data-split'), false);
  await screen.remove();

  screen = await draw(h(Layout, { title: 'Words and a button', controls: [{ title: 'Start' }] }));
  assert.equal(q('.asya-column').hasAttribute('data-split'), false, 'nothing to answer with: one column');
  await screen.remove();

  screen = await draw(h(Layout, { title: 'A question' }, h('input')));
  assert.equal(q('.asya-column').hasAttribute('data-split'), true, 'something to answer with: may be split when low and wide');
  await screen.remove();
});

test('the look is set through custom properties', async () => {
  const screen = await draw(h(Layout, {
    title: 'T',
    layout: { container: { backgroundColor: 'transparent', color: 'rgb(255, 255, 255)', rowGap: 3, justifyContent: 'flex-start' } }
  }));

  assert.equal(q('.asya').style.getPropertyValue('--asya-bg'), 'transparent');
  assert.equal(q('.asya').style.getPropertyValue('--asya-ink'), 'rgb(255, 255, 255)');
  assert.equal(q('.asya-column').style.getPropertyValue('--asya-gap'), '1.5rem');
  assert.equal(q('.asya-column').style.justifyContent, 'flex-start');

  await screen.remove();
});

test('the rules of the style sheet: the root size is the reader\'s, text is in rem, a finger gets 44 points', () => {
  const css = [...document.querySelectorAll('style')].map(style => style.textContent).join('\n');
  assert.ok(css.includes('.asya'), 'the style sheet comes with the component');

  assert.equal(/(^|[\s},])(html|:root|body)\s*[{,]/.test(css), false, 'nothing is set on html, :root or body');

  const pixelText = css.match(/font-size:\s*[^;]*\dpx/g) || [];
  assert.deepEqual(pixelText, [], 'no text size in pixels');

  const sizes = [...css.matchAll(/--asya-(title|lead|body):\s*clamp\(([\d.]+)rem/g)].map(match => [match[1], Number(match[2])]);
  assert.ok(sizes.length >= 3);
  for (const [name, least] of sizes) assert.ok(least >= 1, `${name} is never under 1rem (${least})`);

  assert.match(css, /\.asya-button\s*\{[^}]*min-block-size:\s*2\.75rem/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /safe-area-inset-bottom/);
});

// ── A screen that asks ──────────────────────────────────────────────────────────────────────

const key = (element, name, more = {}) => act(async () => {
  element.dispatchEvent(new window.KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...more }));
});

// A question as a form writes it: the frame, told what the answer is, around a field.
const Question = ({ start = '', field = 'input', ...props }) => {
  const [value, setValue] = React.useState(start);
  return h(Layout, { ...props, answer: { ...props.answer, value } },
    h(field, { id: 'field', value, onChange: (event) => setValue(event.target.value) }));
};

const type = (text) => act(async () => {
  const field = q('#field');
  const proto = field.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(field, text);
  field.dispatchEvent(new window.Event('input', { bubbles: true }));
});

test('a question has a way to send it, also when no button was written', async () => {
  const screen = await draw(h(Question, { title: 'Name?' }));
  assert.deepEqual(all('.asya-button').map(button => [button.textContent, button.dataset.kind]), [['OK', 'primary']]);
  assert.equal(q('.asya-hint').textContent, 'press Enter ↵');
  await screen.remove();
});

test('the next step sends the answer: actionAnswer gets the value', async () => {
  const answers = [];
  const screen = await draw(h(Question, { title: 'Name?', actionAnswer: (value) => answers.push(value), actionClick: () => answers.push('clicked') }));

  await type('Ada');
  await click(q('.asya-button'));
  assert.deepEqual(answers, ['Ada']);

  await screen.remove();
});

test('Enter in the field sends, as the button does', async () => {
  const answers = [];
  const screen = await draw(h(Question, { title: 'Name?', actionAnswer: (value) => answers.push(value) }));

  await type('Grace');
  await key(q('#field'), 'Enter');
  await key(q('#field'), 'a');
  assert.deepEqual(answers, ['Grace']);

  await screen.remove();
});

test('where Enter means a new line, it is Enter with Ctrl or Cmd that sends', async () => {
  const answers = [];
  const screen = await draw(h(Question, { title: 'Tell us more', field: 'textarea', actionAnswer: (value) => answers.push(value) }));

  await type('line one');
  await key(q('#field'), 'Enter');
  assert.deepEqual(answers, []);

  await key(q('#field'), 'Enter', { metaKey: true });
  assert.deepEqual(answers, ['line one']);
  await screen.remove();

  const said = await draw(h(Question, { title: 'T', answer: { multiline: true } }));
  assert.equal(q('.asya-hint').textContent, 'Ctrl + Enter ↵');
  await said.remove();
});

test('a required answer cannot be sent empty; the message goes when the answer changes', async () => {
  const answers = [];
  const screen = await draw(h(Question, { title: 'Name?', answer: { required: true }, actionAnswer: (value) => answers.push(value) }));

  await click(q('.asya-button'));
  assert.deepEqual(answers, []);
  assert.equal(q('.asya-message').textContent, 'Please fill this in.');
  assert.equal(q('.asya-message').getAttribute('role'), 'alert');

  await type('   ');
  await click(q('.asya-button'));
  assert.deepEqual(answers, [], 'only spaces is no answer');

  await type('Ada');
  assert.equal(q('.asya-message'), null);
  await click(q('.asya-button'));
  assert.deepEqual(answers, ['Ada']);

  await screen.remove();
});

test('validate says why an answer cannot go; an answer that is not required may be empty', async () => {
  const answers = [];
  const validate = (value) => (value.includes('@') ? true : 'An email address has an @ in it.');
  const screen = await draw(h(Question, { title: 'Email?', answer: { validate }, actionAnswer: (value) => answers.push(value) }));

  await type('ada');
  await click(q('.asya-button'));
  assert.equal(q('.asya-message').textContent, 'An email address has an @ in it.');
  assert.deepEqual(answers, []);

  await type('ada@example.com');
  await click(q('.asya-button'));
  assert.deepEqual(answers, ['ada@example.com']);

  await type('');
  await click(q('.asya-button'));
  assert.deepEqual(answers, ['ada@example.com', ''], 'empty is sent without asking validate');

  await screen.remove();
});

test('the words of the messages and of the hint can be given', async () => {
  const screen = await draw(h(Question, {
    title: 'Adın?',
    answer: { required: true, messages: { required: 'Lütfen doldurun.' }, hint: 'Enter ↵ ile gönder' },
    controls: [{ title: 'Tamam' }]
  }));

  assert.equal(q('.asya-hint').textContent, 'Enter ↵ ile gönder');
  await click(q('.asya-button'));
  assert.equal(q('.asya-message').textContent, 'Lütfen doldurun.');
  await screen.remove();

  const none = await draw(h(Question, { title: 'T', answer: { hint: false } }));
  assert.equal(q('.asya-hint'), null);
  await none.remove();
});

test('the other buttons do what they did: their own action, or done without an answer', async () => {
  const calls = [];
  const screen = await draw(h(Question, {
    title: 'Name?',
    answer: { required: true },
    actionAnswer: (value) => calls.push(['answer', value]),
    actionClick: () => calls.push(['done']),
    controls: [{ title: 'OK' }, { title: 'Skip' }, { title: 'Help', action: () => calls.push(['help']) }]
  }));

  const [, skip, help] = all('.asya-button');
  await click(help);
  await click(skip);
  assert.deepEqual(calls, [['help'], ['done']], 'Skip is done without an answer, also when one is required');

  await screen.remove();
});

test('without actionAnswer (a flow built by an earlier CLI) sending says the step is done', async () => {
  const calls = [];
  const screen = await draw(h(Question, { title: 'Name?', start: 'Ada', actionClick: () => calls.push('done') }));
  await click(q('.asya-button'));
  assert.deepEqual(calls, ['done']);
  await screen.remove();
});

test('where the keyboard starts: the next step on a screen that says, the field on one that asks (at a desk)', async () => {
  let screen = await draw(h(Question, { title: 'Name?' }));
  assert.notEqual(document.activeElement, q('#field'), 'on a touch screen nothing is focused');
  assert.notEqual(document.activeElement, q('.asya-button'));
  await screen.remove();

  window.matchMedia = () => ({ matches: true });
  screen = await draw(h(Question, { title: 'Name?' }));
  assert.equal(document.activeElement, q('#field'));
  await screen.remove();
  delete window.matchMedia;
});

test('the focus is not taken from a field the person is in: a second frame on the screen leaves it', async () => {
  window.matchMedia = () => ({ matches: true });
  const Ask = ({ id }) => {
    const [value, setValue] = React.useState('');
    return h(Layout, { title: id, answer: { value } }, h('input', { id, value, onChange: (event) => setValue(event.target.value) }));
  };

  const first = await draw(h(Ask, { id: 'first' }));
  assert.equal(document.activeElement, q('#first'));

  // A frame that asks, and one that only says something, appear beside it.
  const second = await draw(h(Ask, { id: 'second' }));
  const says = await draw(h(Layout, { title: 'Said', controls: [{ title: 'Next' }] }));
  assert.equal(document.activeElement, q('#first'), 'the first field keeps the keyboard');

  // With the first one gone, nobody is in a field: the next frame takes the focus as before.
  await first.remove();
  const third = await draw(h(Ask, { id: 'third' }));
  assert.equal(document.activeElement, q('#third'));

  await second.remove();
  await says.remove();
  await third.remove();
  delete window.matchMedia;
});

test('isEmpty: nothing, spaces and an empty list are no answer; 0 and false are', () => {
  const { isEmpty } = lib;
  assert.deepEqual([undefined, null, '', '  ', []].map(isEmpty), [true, true, true, true, true]);
  assert.deepEqual([0, false, 'a', [0], {}].map(isEmpty), [false, false, false, false, false]);
});

test('the parts a content is made of come with the frame: a field, options, a key, a label', () => {
  const css = [...document.querySelectorAll('style')].map(style => style.textContent).join('\n');

  for (const name of ['.asya-field', '.asya-options', '.asya-option', '.asya-key', '.asya-label']) {
    assert.ok(css.includes(name), name);
  }

  // what is typed is never under 16px (1rem), or a phone zooms in when the field is touched
  assert.match(css, /\.asya-field\s*\{[^}]*font-size:\s*var\(--asya-answer,\s*clamp\(1\.125rem/);
  // the picked option is drawn from the attribute a screen reader hears
  assert.match(css, /\.asya-option\[aria-checked=["']?true["']?\]/);
  assert.match(css, /\.asya-option\s*\{[^}]*min-block-size:\s*3rem/);
});

test('a frame inside a frame is content: no background, no padding, no height of its own', async () => {
  const screen = await draw(h(Layout, { title: 'Outer' }, h(Layout, { title: 'Inner', controls: [{ title: 'OK' }] })));
  assert.equal(all('.asya .asya').length, 1);
  assert.deepEqual(all('.asya-title').map(element => element.textContent), ['Outer', 'Inner']);

  const css = [...document.querySelectorAll('style')].map(style => style.textContent).join('\n');
  assert.match(css, /\.asya \.asya\s*\{[^}]*background:\s*transparent/);
  assert.match(css, /\.asya \.asya \.asya-column\s*\{[^}]*padding:\s*0/);
  await screen.remove();
});

test('a way back: shown when one is given, beside how far, above the question; it takes the answer as it is', async () => {
  const calls = [];
  const screen = await draw(h(Layout, {
    title: 'Where do you live?',
    progress: 0.5,
    answer: { value: 'Lon', required: true },
    actionBack: (...given) => calls.push(given)
  }, h('input', { id: 'field' })));

  const back = q('.asya-head > .asya-way > button.asya-back');
  assert.equal(back.getAttribute('aria-label'), 'Back');
  assert.equal(back.textContent, '', 'an arrow, no words on the screen');
  assert.ok(q('.asya-way > .asya-progress'), 'how far stands beside it');
  assert.deepEqual(all('.asya-way, .asya-title').map(element => element.className), ['asya-way', 'asya-title']);

  // Not sent, and not asked whether it may be sent: going back keeps what is there.
  await click(back);
  assert.deepEqual(calls, [['Lon']]);
  assert.equal(q('.asya-message'), null);
  await screen.remove();
});

test('without a way back a screen is as it was: how far stands alone in the head', async () => {
  const screen = await draw(h(Layout, { title: 'T', progress: 0.5, controls: [{ title: 'Next' }] }));
  assert.equal(q('.asya-way'), null);
  assert.equal(q('.asya-back'), null);
  assert.ok(q('.asya-head > .asya-progress'));
  assert.equal(q('.asya-column').hasAttribute('data-arrived'), false);
  await screen.remove();
});

test('a screen that only says something: back without an answer; other words; arrived from the screen after', async () => {
  const calls = [];
  const screen = await draw(h(Layout, {
    title: 'A few words about the room',
    controls: [{ title: 'Continue' }],
    actionBack: (...given) => calls.push(given),
    labels: { back: 'Geri' },
    arrived: 'back'
  }));

  assert.equal(q('.asya-back').getAttribute('aria-label'), 'Geri');
  assert.equal(q('.asya-way > .asya-progress'), null, 'no line of how far when none is given');
  assert.equal(q('.asya-column').dataset.arrived, 'back');
  assert.equal(document.activeElement.textContent, 'Continue', 'the next step keeps the keyboard');

  await click(q('.asya-back'));
  assert.deepEqual(calls, [[]]);

  const css = [...document.querySelectorAll('style')].map(style => style.textContent).join('\n');
  assert.match(css, /\.asya-column\[data-arrived="?back"?\]\s*\{[^}]*animation-name:\s*asya-arrive-back/);
  await screen.remove();
});
