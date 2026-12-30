// AVSub episode list: numeric order whatever the fansub grouping, and episodes only listed elsewhere are added and labelled.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/^load\(.*$/gm, '');
const code = read('lib/lib_public.js') + read('sources/avsubanimevietsub/src/config.js') + read('sources/avsubanimevietsub/src/toc.js');
const list = a => ({ size: () => a.length, get: i => a[i], first: () => a[0] || null });
const page = (title, sub, eps) => ({ select: q => list(q === 'a[data-hash]' ? eps.map(n => ({ attr: () => '/phim/x-a1/tap-' + n + '.html', text: () => n })) : q === 'h1.Title' ? [{ text: () => title }] : q === '.SubTitle' ? [{ text: () => sub }] : []) });
const film = { name: 'Dark Test To Dekiteiru', original_name: "I'm Dating a Dark Test", slug: 'dark-test', year: 2026 };
function run(doc, ncUp = true) {
  const fetch = url => {
    const j = /films\/search/.test(url) ? { items: [film] } : { movie: { ...film, category: { 1: { group: { name: 'Thể loại' }, list: [{ name: 'Hoạt hình' }] } }, episodes: [{ items: ['1', '2', '3', '4'].map(name => ({ name })) }] } };
    return { ok: ncUp, status: ncUp ? 200 : 500, text: () => JSON.stringify(j) };
  };
  const Response = { success: x => x, error: x => { throw new Error(x); } };
  return new Function('fetch', 'Response', 'sleep', 'PAGE', code + ';siteDoc = function () { return PAGE; }; return execute("https://animevietsub.zone/phim/x-a1/");')(fetch, Response, () => {}, doc).map(x => x.name);
}
const more = ' (chưa có luồng trong ứng dụng)';
test('episodes grouped by fansub come back in order', () => assert.deepEqual(run(page('Khác', 'Other', ['03', '01', '02'])), ['Tập 01', 'Tập 02', 'Tập 03']));
test('episodes the site lacks are added and labelled', () => assert.deepEqual(run(page('Dark Test to Dekiteiru', "I'm Dating a Dark Test", ['01', '02'])), ['Tập 01', 'Tập 02', 'Tập 03' + more, 'Tập 04' + more]));
test('a catalog that is down changes nothing', () => assert.deepEqual(run(page('Dark Test to Dekiteiru', "I'm Dating a Dark Test", ['01', '02']), false), ['Tập 01', 'Tập 02']));
test('a film in one part stays as it is', () => assert.deepEqual(run(page('Dark Test to Dekiteiru', '', ['Full'])), ['Full']));
