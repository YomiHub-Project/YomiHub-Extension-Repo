// 0.1.4: packed tabs/genres (data/catalog.json) and the status filter without a keyword. Run after `npm run build`.
import test from 'node:test'; import assert from 'node:assert/strict'; import { VBookEngine } from '../.build/_offline_runtime.mjs';

const ok = (data, next) => ({ code: 0, data, data2: next });
const item = n => ({ name: n, link: '/' + n });
function engine(meta, over = {}) {
  const calls = [];
  const script = (name, f) => async () => async (...a) => { calls.push([name, ...a]); return f(...a); };
  const scripts = {
    home: script('home', () => ok([{ title: 'Mới cập nhật', input: 'new', script: 'gen.js' }, { title: 'Hoàn thành', input: 'done', script: 'gen.js' }])),
    genre: script('genre', () => { throw new Error('NetworkOnMainThread'); }),
    gen: script('gen', input => ok([item(input + '-1'), item(input + '-2')])),
    search: script('search', () => ok([item('found')])),
    ...Object.fromEntries(Object.entries(over).map(([k, f]) => [k, f && script(k, f)]).filter(x => x[1])),
  };
  const host = { config: () => null, log() {}, request: async () => ({ status: 200, text: '' }) };
  return { calls, eng: new VBookEngine({ meta: { type: 'comic', source: 'https://x.test', config: {}, ...meta }, scripts, host }) };
}
const names = r => r.items.map(i => i.name);

test('filter sheet uses the packed lists without running a script', async () => {
  const { eng, calls } = engine({ tabs: [{ title: 'Hoàn thành' }], genres: [{ title: 'Võng Du', input: '/vong-du', script: 'gen.js' }] });
  const f = await eng.getFilters();
  assert.deepEqual(f.find(x => x.id === 'genres').options, [{ label: 'Võng Du', value: '/vong-du' }]);
  assert.deepEqual(f.find(x => x.id === 'category').options.map(o => o.value), ['', 'Hoàn thành']);
  assert.equal(calls.length, 0);
});
test('a genre opens the site list, by link or by title, and is not filtered again', async () => {
  for (const g of ['/vong-du', 'Võng Du']) {
    const { eng } = engine({ genres: [{ title: 'Võng Du', input: '/vong-du', script: 'gen.js' }] });
    assert.deepEqual(names(await eng.search('', 1, { genres: [g] })), ['/vong-du-1', '/vong-du-2']);
  }
});
test('category works by title and by the old position value', async () => {
  for (const category of ['Hoàn thành', 'tab:1']) assert.deepEqual(names(await engine({}).eng.search('', 1, { category })), ['done-1', 'done-2']);
});
test('status without a keyword opens the completed list', async () => {
  assert.deepEqual(names(await engine({}).eng.search('', 1, { status: 'completed' })), ['done-1', 'done-2']);
});
test('status without a keyword goes to a search script that reads it', async () => {
  const { eng, calls } = engine({ filters: ['status'] });
  assert.deepEqual(names(await eng.search('', 1, { status: 'ongoing' })), ['found']);
  assert.equal(calls.at(-1)[3].status, 'ongoing');
});
test('a failed home script is tried again', async () => {
  let n = 0;
  const { eng } = engine({}, { home: () => { if (!n++) throw new Error('offline'); return ok([{ title: 'A', input: 'a', script: 'gen.js' }]); }, genre: null });
  assert.equal((await eng.tabs()).length, 0);
  assert.equal((await eng.tabs()).length, 1);
});
