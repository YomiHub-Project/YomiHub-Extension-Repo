// 0.1.6.2: the site's own watch page for YomiHub, and directories that hang
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const lib = read('lib/lib_public.js'), chap = read('sources/avsubanimevietsub/src/chap.js');
const store = () => { const m = {}; return { m, getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); } }; };

test('a directory that hangs is asked once and then rests for ten minutes', () => {
  let now = 1e12, asked = 0;
  const clock = { now: () => now }, box = store();
  const load = ok => new Function('fetch', 'sleep', 'localStorage', 'Date', lib + ';return PUB')(() => { asked++; if (!ok) { now += 20000; return { ok: false, status: 522 }; } return { ok: true, status: 200, text: () => '{"a":1}' }; }, () => {}, box, clock);
  const u = 'https://slow.example/api?q=';
  const P = load(false);
  assert.deepEqual(P.json(u + 1), {}); assert.deepEqual(P.json(u + 2), {});
  assert.equal(asked, 1); assert.equal(P.down, 'slow.example');
  const Q = load(true);
  assert.deepEqual(Q.json(u + 3), {}); assert.equal(asked, 1); assert.equal(Q.down, 'slow.example');
  now += 601000;
  assert.deepEqual(Q.json(u + 4), { a: 1 }); assert.equal(asked, 2);
});
test('a quick refusal does not send a directory to rest', () => {
  const box = store(); let n = 0;
  const P = new Function('fetch', 'sleep', 'localStorage', lib + ';return PUB')(() => { n++; return { ok: false, status: 503 }; }, () => {}, box);
  P.json('https://busy.example/a'); P.json('https://busy.example/b');
  assert.equal(n, 4); assert.deepEqual(box.m, {});
});
test('a directory that cannot be reached is left out for the rest of this film', () => {
  const box = store(); let n = 0;
  const P = new Function('fetch', 'sleep', 'localStorage', lib + ';return PUB')(() => { n++; return { ok: false, status: 0 }; }, () => {}, box);
  P.json('https://gone.example/a'); P.json('https://gone.example/b');
  assert.equal(n, 2); assert.deepEqual(box.m, {});
});
test('the watch page is opened, not the bare player', () => {
  const f = new Function('BASE_URL', chap.slice(chap.indexOf('function embed('), chap.indexOf('\n', chap.indexOf('function embed('))) + ';return embed')('https://site.example');
  assert.deepEqual(f('/phim/x-a1/tap-12-3.html'), [{ title: 'AnimeVietsub (web)', data: 'yhweb:https://site.example/phim/x-a1/tap-12-3.html' }]);
});
test('only YomiHub gets the web page itself', () => {
  const tail = read('hosts/mangayomi.tail.js');
  assert.match(tail, /if \(own\) all = await this\.__webStream\(all\)/); // 0.1.8: Mangayomi gets the film of the page, never the page
  assert.match(chap, /if \(web\) \{ url = url\.replace\(\/#web\$\/, ''\); G\.web = 1; \}/);
});
test('0.1.7: the watch page follows the direct streams, for YomiHub only', async () => {
  const { VBookEngine } = await import('../runtime/engine.js');
  const make = (webPlayer, chap) => new VBookEngine({
    meta: { name: 'Site', source: 'https://site.example', type: 'video', webPlayer },
    scripts: { chap: async () => chap, track: async () => async data => ({ code: 0, data: { type: 'native', data } }) },
    host: { config: () => '', log() {} }, env: { fetch: async () => { throw new Error('no request expected'); } },
  });
  const ep = 'https://site.example/film/tap-1#9', asked = [];
  const good = async u => { asked.push(u); return { code: 0, data: [{ title: 'A', data: 'https://cdn.example/a.m3u8' }] }; };
  const bad = async () => ({ code: 1, data: 'no stream' });
  const urls = async (e, u) => (await e.videos(u)).map(v => v.url);
  assert.deepEqual(await urls(make('page', good), ep + '#web'), ['https://cdn.example/a.m3u8', 'yhweb:https://site.example/film/tap-1']);
  assert.deepEqual(asked, [ep]);
  assert.deepEqual(await urls(make('page', good), ep), ['https://cdn.example/a.m3u8']);
  assert.deepEqual(await urls(make('page', bad), ep + '#web'), ['yhweb:https://site.example/film/tap-1']);
  await assert.rejects(make('page', bad).videos(ep), /no stream/);
});
test('0.1.8: every film source gives a web player, and never for another episode', async () => {
  const { VBookEngine } = await import('../runtime/engine.js');
  const urls = async (meta, streams, u, page) => (await new VBookEngine({
    meta: { name: 'Site', source: 'https://site.example', type: 'video', ...meta },
    scripts: { chap: async () => async () => (streams.length ? { code: 0, data: streams.map(data => ({ title: 'A', data })) } : { code: 1, data: 'no stream' }), track: async () => async data => ({ code: 0, data: { type: 'native', data } }) },
    host: { config: () => '', log() {} }, env: { fetch: async () => { throw new Error('no request expected'); } },
  }).videos(u, page)).map(v => v.url);
  const ep = 'https://site.example/film/tap-2', kk = 'https://s4.phim1280.tv/20240903/a/index.m3u8', mp4 = 'https://cdn.example/a.mp4?t=1';
  assert.deepEqual(await urls({}, [kk], ep + '#web'), [kk, 'yhweb:' + ep], 'no setting: the episode page');
  assert.deepEqual(await urls({}, [kk], ep), [kk], 'other apps: streams only');
  assert.deepEqual(await urls({}, [kk], kk + '#web', ep), [kk, 'yhweb:' + ep], 'the address is a stream: the page toc.js named');
  assert.deepEqual(await urls({ webPlayer: 'stream' }, [kk], ep + '#web'), [kk, 'yhweb:https://player.phimapi.com/player/?url=' + kk], 'no page for the episode');
  assert.deepEqual(await urls({ webPlayer: 'stream' }, [mp4], ep + '#web'), [mp4, 'yhweb:' + mp4]);
  await assert.rejects(urls({ webPlayer: 'stream' }, [], ep + '#web'), /no stream/);
  await assert.rejects(urls({ short: true }, [], ep + '#web'), /no stream/, 'a clip feed never opens on a page alone');
});
test('0.1.8: the hand-written YomiHub sources follow the same rule', async () => {
  const common = read('sources-yomihub/_common.js');
  const f = new Function('SharedPreferences', common + ';return yhWithWeb')(class { get() { return ''; } });
  const kk = { url: 'https://s1.kkphimplayer6.com/a/index.m3u8' };
  assert.deepEqual((await f(async () => [kk], '', 'N')).map(v => v.url), [kk.url, 'yhweb:https://player.phimapi.com/player/?url=' + kk.url]);
  assert.deepEqual((await f(async () => { throw new Error('x'); }, 'https://s.example/1', 'N')).map(v => v.url), ['yhweb:https://s.example/1']);
  await assert.rejects(f(async () => { throw new Error('x'); }, 'https://s.example/1', 'N', true), /x/);
  const fs = await import('node:fs'), meta = JSON.parse(read('sources-yomihub/meta.json'));
  for (const s of meta.sources.filter(s => s.itemType === 1 && !s.useRepo)) assert.match(fs.readFileSync(new URL('../sources-yomihub/' + s.asset, import.meta.url), 'utf8'), /yhweb:|yhWithWeb/, s.name);
});
