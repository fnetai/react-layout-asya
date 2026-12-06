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
