// AVSub episode list: numeric order whatever the fansub grouping, and every episode the catalog lists is shown, playable or not.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/^load\(.*$/gm, '');
const code = read('lib/lib_public.js') + read('sources/avsubanimevietsub/src/config.js') + read('sources/avsubanimevietsub/src/toc.js');
const list = a => ({ size: () => a.length, get: i => a[i], first: () => a[0] || null });
const page = (title, sub, eps) => ({ select: q => list(q === 'a[data-hash]' ? eps.map(n => ({ attr: () => '/phim/x-a1/tap-' + n + '.html', text: () => n })) : q === 'h1.Title' ? [{ text: () => title }] : q === '.SubTitle' ? [{ text: () => sub }] : []) });
const film = { name: 'Dark Test To Dekiteiru', original_name: "I'm Dating a Dark Test", slug: 'dark-test', year: 2026 };
function run(doc, ncUp = true, upTo = 0) {
  const fetch = url => {
    if (!/nguonc/.test(url)) return { ok: true, status: 200, text: () => JSON.stringify(/phimapi\.com\/phim\//.test(url) ? { movie: { type: 'hoathinh' }, episodes: [{ server_name: 'Vietsub', server_data: Array.from({ length: upTo }, (_, i) => ({ name: 'Tập ' + (i + 1), link_m3u8: 'https://v.test/' + (i + 1) + '.m3u8' })) }] } : /phimapi/.test(url) && upTo ? { items: [{ name: film.name, origin_name: film.original_name, slug: 'x', year: 2026, type: 'hoathinh' }] } : {}) };
    const j = /films\/search/.test(url) ? { items: [film] } : { movie: { ...film, category: { 1: { group: { name: 'Thể loại' }, list: [{ name: 'Hoạt hình' }] } }, episodes: [{ items: ['1', '2', '3', '4'].map(name => ({ name })) }] } };
    return { ok: ncUp, status: ncUp ? 200 : 500, text: () => JSON.stringify(j) };
  };
  const Response = { success: x => x, error: x => { throw new Error(x); } };
  return new Function('fetch', 'Response', 'sleep', 'PAGE', code + ';siteDoc = function () { return PAGE; }; return execute("https://animevietsub.zone/phim/x-a1/");')(fetch, Response, () => {}, doc).map(x => x.name);
}
test('episodes grouped by fansub come back in order', () => assert.deepEqual(run(page('Khác', 'Other', ['03', '01', '02'])), ['Tập 01', 'Tập 02', 'Tập 03']));
const dark = page('Dark Test to Dekiteiru', "I'm Dating a Dark Test", ['01', '02']);
test('episodes with no stream yet are still listed, without a label', () => assert.deepEqual(run(dark), ['Tập 01', 'Tập 02', 'Tập 03', 'Tập 04']));
test('the list does not depend on which episodes have a stream', () => assert.deepEqual(run(dark, true, 3), ['Tập 01', 'Tập 02', 'Tập 03', 'Tập 04']));
test('a catalog that is down changes nothing', () => assert.deepEqual(run(page('Dark Test to Dekiteiru', "I'm Dating a Dark Test", ['01', '02']), false), ['Tập 01', 'Tập 02']));
test('a film in one part stays as it is', () => assert.deepEqual(run(page('Dark Test to Dekiteiru', '', ['Full'])), ['Full']));
