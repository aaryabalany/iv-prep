import { EditorView, basicSetup } from 'codemirror';
import { EditorState } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import { indentWithTab } from '@codemirror/commands';
import { java } from '@codemirror/lang-java';
import { oneDark } from '@codemirror/theme-one-dark';
import {
  createElement,
  ArrowUpRight,
  List,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Lightbulb,
  StickyNote,
  CodeXml,
  Coffee,
  RotateCcw,
  Play,
  Square,
  SquareTerminal,
  CircleCheck,
  CircleX,
  X,
} from 'lucide';
import { grade } from './runner.js';

const lessons = LESSONS;
const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const el = (tag, label, cls) => {
  const node = document.createElement(tag);
  if (label != null) node.textContent = label;
  if (cls) node.className = cls;
  return node;
};
const iconSet = {
  list: List,
  external: ArrowUpRight,
  left: ChevronLeft,
  right: ChevronRight,
  book: BookOpen,
  hint: Lightbulb,
  notes: StickyNote,
  code: CodeXml,
  java: Coffee,
  reset: RotateCcw,
  play: Play,
  stop: Square,
  terminal: SquareTerminal,
  pass: CircleCheck,
  fail: CircleX,
  close: X,
};
function icon(type) {
  const svg = createElement(iconSet[type]);
  svg.setAttribute('aria-hidden', 'true');
  return svg;
}
all('[data-icon]').forEach((node) => node.prepend(icon(node.dataset.icon)));
const lessonNames = {
  'arrays-strings': 'Arrays & strings',
  'linked-lists': 'Linked lists',
  'sliding-window': 'Sliding window',
  'binary-search': 'Binary search',
  'dynamic-programming': 'Dynamic programming',
  'stacks-queues': 'Stacks & queues',
  'two-pointers': 'Two pointers',
  'collections-internals': 'Collections',
  'oop-design': 'Object-oriented design',
  'jvm-gc': 'JVM fundamentals',
};
const memo = new Map();
function load(key) {
  if (memo.has(key)) return memo.get(key);
  try {
    return localStorage.getItem('iv-prep:demo:' + key);
  } catch {
    return null;
  }
}
function save(key, value) {
  memo.set(key, value);
  try {
    localStorage.setItem('iv-prep:demo:' + key, value);
  } catch {
    all('.storage').forEach(
      (e) => (e.textContent = 'Storage is unavailable. Saved only until you leave this page.'),
    );
  }
}
let lesson, index, mode, editor, results, selected, controller;
const key = (name) => lesson.id + ':' + name;
const twoDigits = (n) => String(n).padStart(2, '0');
const completed = (p) => load(p.id + ':complete') === '1';
function progress() {
  $('#progress').textContent = lessons.filter(completed).length + ' / ' + lessons.length;
}
function showLibrary() {
  const list = $('#list');
  list.replaceChildren();
  lessons.forEach((p, i) => {
    const b = el('button');
    b.append(
      el('span', twoDigits(i + 1)),
      el('strong', p.title),
      el('small', p.review ? 'Review' : p.difficulty, 'push'),
    );
    if (completed(p)) b.append(icon('pass'));
    if (p === lesson) b.setAttribute('aria-current', 'true');
    b.onclick = () => {
      $('dialog').close();
      location.hash = p.id;
    };
    list.append(b);
  });
  $('dialog').showModal();
  $('#list [aria-current]').scrollIntoView({ block: 'nearest' });
}
$('#library').onclick = showLibrary;
$('#close').onclick = () => $('dialog').close();
$('#prev').onclick = () => {
  location.hash = lessons[index - 1].id;
};
$('#next').onclick = () => {
  location.hash = lessons[(index + 1) % lessons.length].id;
};
function selectTab(tab) {
  all('[data-tab]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tab === tab)));
  all('.pane').forEach((node) => {
    node.hidden = node.id !== tab;
    node.scrollTop = 0;
  });
}
all('[data-tab]').forEach((b) => (b.onclick = () => selectTab(b.dataset.tab)));

// Interactive example uses the first visible case, independently of Java execution.
function pairExplorer() {
  const [_, row, target] = lesson.cases[0].stdin.split('\n');
  const nums = row.split(' ').map(Number);
  const box = el('div', null, 'explorer');
  const top = el('div', null, 'explore-head');
  top.append(el('strong', 'Try a pair'), el('span', 'Target = ' + target));
  const choices = el('div', null, 'choices');
  const sum = el('div', null, 'equation');
  sum.setAttribute('role', 'status');
  box.append(top, choices, sum);
  let pair = [0, 1];
  function update() {
    [...choices.children].forEach((b, i) =>
      b.setAttribute('aria-pressed', String(pair.includes(i))),
    );
    const [a, b] = pair;
    sum.className = 'equation';
    if (b == null) {
      sum.textContent = pair.length ? 'Choose one more number.' : 'Choose two numbers.';
      return;
    }
    const result = nums[a] + nums[b],
      ok = result === Number(target);
    sum.classList.add(ok ? 'pass' : 'miss');
    sum.replaceChildren(
      icon(ok ? 'pass' : 'fail'),
      el('strong', nums[a] + ' + ' + nums[b] + ' = ' + result),
      el(
        'span',
        ok ? 'Indices [' + Math.min(a, b) + ', ' + Math.max(a, b) + ']' : 'Try another pair',
      ),
    );
  }
  nums.forEach((n, i) => {
    const b = el('button');
    b.append(el('span', n), el('small', i));
    b.setAttribute('aria-label', n + ' at index ' + i);
    b.onclick = () => {
      pair = pair.includes(i) ? pair.filter((v) => v !== i) : [...pair.slice(-1), i];
      update();
    };
    choices.append(b);
  });
  update();
  return box;
}
function study() {
  selectTab('problem');
  // Markdown is compiled from the repository at build time. Editor content,
  // program output, URL fragments and saved notes always use text nodes.
  $('#problem').innerHTML = lesson.description;
  if (lesson.id === 'two-sum') {
    const node = $('#problem');
    node.replaceChildren(
      el(
        'p',
        'Find two numbers in an array that add up to the target. Return their indices in either order.',
      ),
      el('p', 'Each input has exactly one valid pair. You can use each element only once.'),
      pairExplorer(),
      el('h2', 'Follow-up'),
      el('p', 'Can you solve this in less than O(n²) time?'),
    );
    const constraints = el('details');
    constraints.append(el('summary', 'Constraints'));
    const tmp = el('div');
    tmp.innerHTML = lesson.description;
    constraints.append(tmp.querySelector('ul'));
    node.append(constraints);
  }
  $('#solution').innerHTML = lesson.editorial;
  $('#hints').replaceChildren(el('h2', 'Step-by-step hints'));
  lesson.hints.forEach((hint, i) => {
    const block = el('details');
    block.append(el('summary', 'Hint ' + (i + 1)), el('p', hint));
    $('#hints').append(block);
  });
  for (const id of ['note', 'answer']) {
    const field = $('#' + id);
    field.value = load(key(id)) ?? '';
    field.oninput = () => {
      save(key(id), field.value);
      $('#compare').disabled = !$('#answer').value.trim();
    };
  }
  $('#compare').disabled = !$('#answer').value.trim();
  $('#reference').hidden = true;
  $('#compare').onclick = () => {
    $('#reference').innerHTML = lesson.editorial;
    $('#reference').hidden = false;
    $('#reference').scrollIntoView({ block: 'nearest' });
    save(key('complete'), '1');
    progress();
  };
}
function resetResults() {
  results = null;
  selected = 0;
  $('#error').hidden = true;
  $('#verdict').textContent = lesson.cases.length + ' cases';
  $('#verdict').className = 'push';
  showCases();
}
function showCases() {
  const buttons = $('#cases');
  buttons.replaceChildren();
  lesson.cases.forEach((test, i) => {
    const b = el('button', 'Case ' + (i + 1));
    b.setAttribute('aria-pressed', String(i === selected));
    if (results) {
      const badge = icon(results[i].passed ? 'pass' : 'fail');
      badge.classList.add(results[i].passed ? 'pass' : 'fail');
      b.prepend(badge);
      b.setAttribute('aria-label', 'Case ' + (i + 1) + (results[i].passed ? ' passed' : ' failed'));
    }
    b.onclick = () => {
      selected = i;
      showCases();
    };
    buttons.append(b);
  });
  const test = lesson.cases[selected],
    result = results?.[selected];
  const details = $('#details');
  details.replaceChildren();
  function detail(label, value, cls) {
    const group = el('div');
    group.append(el('small', label), el('pre', value || '(empty)', cls));
    details.append(group);
  }
  detail('Input', lesson.id === 'two-sum' && test.label ? test.label : test.stdin);
  detail('Expected', test.expectedOutput);
  if (result) detail('Output', result.output, result.passed ? 'pass' : 'fail');
}
function ready() {
  $('#prompt').textContent =
    mode === 'example'
      ? 'Edit the example or run it as is.'
      : 'Write a solution, then run the tests.';
  $('#run').replaceChildren(icon('play'), 'Run tests');
  $('#run').classList.remove('running');
}
function stop() {
  controller?.abort();
  controller = null;
}
function edit(nextMode, reset = false) {
  stop();
  mode = nextMode;
  editor?.destroy();
  all('[data-mode]').forEach((b) =>
    b.setAttribute('aria-pressed', String(mode === b.dataset.mode)),
  );
  const defaultCode = lesson[mode];
  const doc = reset ? defaultCode : (load(key(mode)) ?? defaultCode);
  if (reset) save(key(mode), doc);
  editor = new EditorView({
    parent: $('#code'),
    doc,
    extensions: [
      basicSetup,
      oneDark,
      java(),
      EditorView.lineWrapping,
      EditorState.tabSize.of(4),
      keymap.of([indentWithTab]),
      EditorView.contentAttributes.of({
        'aria-label': 'Java editor',
        autocapitalize: 'off',
        spellcheck: 'false',
      }),
      EditorView.updateListener.of((change) => {
        if (!change.docChanged) return;
        save(key(mode), change.state.doc.toString());
        stop();
        ready();
        resetResults();
      }),
    ],
  });
  ready();
  resetResults();
}
all('[data-mode]').forEach(
  (b) =>
    (b.onclick = () => {
      if (mode !== b.dataset.mode) edit(b.dataset.mode);
    }),
);
$('#reset').onclick = () => {
  if (
    editor.state.doc.toString() === lesson[mode] ||
    confirm('Discard your edits in this tab and restore the original code?')
  )
    edit(mode, true);
};
$('#hotkey').textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl';
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !lesson.review && !$('dialog').open) {
    e.preventDefault();
    run();
  }
});
async function run() {
  if (controller) {
    stop();
    ready();
    $('#verdict').textContent = 'Stopped';
    return;
  }
  resetResults();
  const task = new AbortController();
  controller = task;
  $('#run').replaceChildren(icon('stop'), 'Stop');
  $('#run').classList.add('running');
  const verdict = $('#verdict');
  const report = (text) => {
    verdict.textContent = text;
    $('#prompt').textContent = text;
  };
  try {
    const output = await grade(lesson, editor.state.doc.toString(), task.signal, report);
    if (task.signal.aborted) return;
    results = output;
    const count = results.filter((r) => r.passed).length;
    const passed = count === results.length;
    verdict.textContent = count + ' / ' + results.length + ' passed';
    verdict.classList.add(passed ? 'pass' : 'fail');
    selected = passed ? 0 : results.findIndex((r) => !r.passed);
    if (passed && mode === 'template') {
      save(key('complete'), '1');
      progress();
    }
    showCases();
  } catch (err) {
    if (task.signal.aborted) return;
    verdict.textContent = 'Run failed';
    verdict.classList.add('fail');
    $('#error').hidden = false;
    $('#error').textContent = err.message;
  } finally {
    if (!task.signal.aborted) {
      controller = null;
      ready();
      $('#prompt').textContent =
        verdict.textContent +
        (results?.every((r) => r.passed) && mode === 'example'
          ? ' · Now try your own solution.'
          : '');
      if ($('#results').getBoundingClientRect().top > innerHeight - 120)
        $('#results').scrollIntoView({ block: 'nearest' });
    }
  }
}
$('#run').onclick = run;
function openLesson() {
  stop();
  index = Math.max(
    0,
    lessons.findIndex((p) => p.id === location.hash.slice(1)),
  );
  lesson = lessons[index];
  document.title = lesson.title + ' · IV Prep';
  $('h1').textContent = lesson.title;
  $('#level').textContent = lesson.review ? 'Self-review' : lesson.difficulty;
  $('#level').className = lesson.review ? 'concept' : lesson.difficulty;
  $('#category').textContent =
    'Lesson ' +
    twoDigits(index + 1) +
    '   /   ' +
    (lessonNames[lesson.category] || lesson.category);
  $('#prev').disabled = index === 0;
  $('#next span').textContent = index === lessons.length - 1 ? 'First lesson' : 'Next lesson';
  $('#practice').hidden = lesson.review;
  $('#review').hidden = !lesson.review;
  study();
  progress();
  if (lesson.review) {
    editor?.destroy();
    editor = null;
    $('#question').textContent =
      lesson.id === 'print-in-order'
        ? 'How would you coordinate the three threads? Compare your answer here. The full local app tests this exercise on a JVM.'
        : 'Write your answers to the five questions, then compare them with the reference notes.';
  } else edit('example');
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', openLesson);
openLesson();
