// 0.1.7: which film page of AnimeVietsub belongs to a film of the JSON directories
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const web = read('sources/avsubanimevietsub/src/web.js'), lib = read('lib/lib_public.js');
const run = (names, titles) => [new Function(lib + '\n' + web + "\nfunction isSite() { return true; } return function (n, l) { return pickFilm(PUB.keys(n), l); };")()(names, titles.map((t, i) => [t, '/phim/x-a' + (i + 1) + '/']))];
test('the exact title wins over a longer one', () => {
  assert.equal(run(['Kyouran Reijou'], ['Kyouran Reijou: Side Story', 'Kyouran Reijou'])[0], '/phim/x-a2');
});
test('a title with a subtitle is taken when it is the only one', () => {
  assert.equal(run(['Kyouran Reijou Nia Liston'], ['Kyouran Reijou Nia Liston: Byoujaku Reijou ni Tensei shita'])[0], '/phim/x-a1');
  assert.equal(run(['Kyouran Reijou Nia Liston'], ['Kyouran Reijou Nia Liston: A', 'Kyouran Reijou Nia Liston: B'])[0], '');
});
test('another season or another film is refused', () => {
  assert.equal(run(['Shinja Zero'], ['Shinja Zero 2nd Season'])[0], '');
  assert.equal(run(['Shinja Zero'], ['Dark Summoner'])[0], '');
});

// 0.1.7.1: the WebView button opens the right film and the right episode. Pages read on the site with Chrome on 01/01/2027.
const SITE = 'https://site.example', films = JSON.parse(read('test/fixtures/avsub-pages.json'));
const load = (reply, alias, box = {}) => {
  const n = { web: 0 };
  const api = new Function('fetch', 'sleep', 'localStorage', 'BASE_URL', 'siteDoc', 'siteItems', lib + '\n' + web + `
    var G = {}; function pathOf(u) { return String(u || '').replace(/^https?:\\/\\/[^\\/]+/i, '').replace(/[?#].*$/, '') || '/'; }
    function isSite(u) { return /\\/phim\\/[^\\/]+-a\\d+(\\/|$)/.test(pathOf(u)); }
    PUB.aliases = function () { return { names: ALIAS, year: 0 }; };
    return { sitePages: sitePages, sameFilm: sameFilm, epWeb: epWeb, filmWeb: filmWeb };`.replace('ALIAS', JSON.stringify(alias || [])))(
    (u, o) => { assert.ok(o.webEval, 'only the web view is asked'); n.web++; new Function('done', o.webEval); const t = reply(o.webEval); return { text: () => (t ? JSON.stringify(t) : '') }; },
    () => {}, { getItem: k => (k in box ? box[k] : null), setItem: (k, v) => { box[k] = String(v); } }, SITE, () => { throw new Error('CLOUDFLARE'); }, () => []);
  return { ...api, n, box };
};
const answer = f => ({ l: [[f.title, f.film + '/']], f: f.film, e: f.eps.map(e => [e.slice(0, 2), f.film + '/tap-' + e + '.html']) });
for (const f of films) test('every episode opens its own page: ' + f.title.slice(0, 40), () => {
  const a = load(() => answer(f), [f.title]), names = ['Tên tiếng Việt của phim', 'Some English Name'], box = a.box;
  const w = a.sitePages('slug-1', names, undefined, f.eps.length);
  assert.equal(a.filmWeb(w), SITE + f.film + '/');
  for (const e of f.eps) for (const name of ['Tập ' + e.slice(0, 2), '[Vietsub] Tập ' + e.slice(0, 2), 'Tập ' + +e.slice(0, 2)]) assert.equal(a.epWeb(w, name), SITE + f.film + '/tap-' + e + '.html');
  const again = load(() => { throw new Error('asked twice'); }, [], box);
  assert.equal(again.epWeb(again.sitePages('slug-1', names, undefined, f.eps.length), 'Tập 02'), SITE + f.film + '/tap-' + f.eps.find(e => /^02/.test(e)) + '.html');
  assert.equal(a.n.web, 1);
});
test('episodes added from the second directory use the page already found', () => {
  const f = films.find(x => /^Seitokai ni mo/.test(x.title)) || films[0], a = load(() => answer(f), [f.title]);
  a.sitePages('kho-chinh-1', ['Hội Học Sinh Cũng Có'], undefined, f.eps.length);
  a.sameFilm('kho-chinh-1', 'hoi-hoc-sinh');
  const b = load(() => { throw new Error('asked twice'); }, [], a.box), last = f.eps[f.eps.length - 1];
  assert.equal(b.epWeb(b.sitePages('hoi-hoc-sinh', ['Hội Học Sinh Cũng Có'], +last.slice(0, 2)), 'Tập ' + last.slice(0, 2)), SITE + f.film + '/tap-' + last + '.html');
});
test('an episode the site does not have opens the film, never another episode', () => {
  const f = films[3], a = load(() => answer(f), [f.title]);
  assert.equal(a.epWeb(a.sitePages('s', ['A B C']), 'Tập 8'), SITE + f.film + '/xem-phim.html');
});
test('several results: only the right one is opened, and its episodes are read', () => {
  const f = films[0], a = load(js => (/F=""/.test(js) ? { l: [['Seitokai Yakuindomo', '/phim/seitokai-yakuindomo-a1/'], [f.title, f.film + '/']], f: '', e: [] } : answer(f)), [f.title]);
  assert.equal(a.epWeb(a.sitePages('s', ['A B C']), 'Tập 05'), SITE + f.film + '/tap-05-116559.html');
});
test('a wrong or missing film opens the search for the Japanese title', () => {
  const a = load(() => ({ l: [['Another Film', '/phim/another-film-a9/']], f: '/phim/another-film-a9', e: [['01', '/phim/another-film-a9/tap-01-1.html']] }), ['Shinja Zero']);
  assert.equal(a.epWeb(a.sitePages('s', ['Phá Đảo Dị Giới']), 'Tập 01'), SITE + '/tim-kiem/Shinja+Zero/');
  const shut = load(() => null, ['Shinja Zero']);
  assert.equal(shut.filmWeb(shut.sitePages('s', ['Phá Đảo'])), SITE + '/tim-kiem/Shinja+Zero/');
  // closed to the app: not asked again for half an hour
  assert.equal(shut.filmWeb(shut.sitePages('s', ['Phá Đảo'])), SITE + '/tim-kiem/Shinja+Zero/'); assert.equal(shut.n.web, 1);
});
test('YomiHub keeps the source address behind the page address, other apps keep the old address', async () => {
  const tail = read('hosts/mangayomi.tail.js');
  const make = (hls, view) => new Function('MProvider', 'createHlsProxyUrl', 'evaluateJavascriptViaWebview', '__VB', tail + '\nreturn DefaultExtension;')(class {}, hls, view, { META: { itemType: 1 } });
  const src = 'https://cdn.example/a/index.m3u8?t=1#x', page = SITE + '/phim/a-a1/tap-01-5.html', asked = [];
  for (const [hls, view, want] of [[undefined, () => {}, page + '#yh=' + encodeURIComponent(src)], [() => {}, () => {}, src], [undefined, undefined, src]]) {
    const E = make(hls, view), x = Object.create(E.prototype);
    x.__eng = () => ({ detail: async u => { asked.push(u); return { name: 'A', url: u, web: '' }; }, chapters: async () => [{ name: 'Tập 1', url: src, web: page }], videos: async u => { asked.push(u); return []; } });
    const d = await x.getDetail(SITE + '/phim/a#yh=' + encodeURIComponent('https://old.example/phim/a-1'));
    assert.equal(asked.pop(), 'https://old.example/phim/a-1'); assert.equal(d.episodes[0].url, want); assert.equal(d.link, 'https://old.example/phim/a-1');
    await x.getVideoList(want); assert.equal(asked.pop(), src);
  }
});
// 02/01/2027, the owner's library: AniList writes "Mahou Tsukai", the site "Mahoutsukai"; the WebView button opened the search page
const MIZU = { title: 'Mizu Zokusei no Mahoutsukai', film: '/phim/mizu-zokusei-no-mahoutsukai-a5685', eps: ['01-107209', '12-108879'] };
for (const [what, names, alias] of [
  ['spaced differently on AniList', ['Ma Pháp Sư Thuộc Tính Nước', 'The Water Magician'], ['The Water Magician', 'Mizu Zokusei no Mahou Tsukai']],
  ['its Japanese name in brackets', ['Ma Pháp Sư Thuộc Tính Nước (Mizu Zokusei no Mahoutsukai)', 'The Water Magician'], []]
]) test('the film is found with ' + what, () => {
  const a = load(() => answer(MIZU), alias), w = a.sitePages('mizu', names, undefined, 2);
  assert.equal(a.filmWeb(w), SITE + MIZU.film + '/');
  assert.equal(a.epWeb(w, 'Tập 1'), SITE + MIZU.film + '/tap-01-107209.html');
  assert.equal(a.epWeb(w, 'Tập 12'), SITE + MIZU.film + '/tap-12-108879.html');
});
test('looser spacing never opens another season or another film', () => {
  for (const title of ['Mizu Zokusei no Mahoutsukai 2nd Season', 'Mizu Zokusei no Mahoutsukai-tachi'])
    assert.equal(load(() => answer({ ...MIZU, title }), ['The Water Magician', 'Mizu Zokusei no Mahou Tsukai']).sitePages('m', ['The Water Magician']).film, '', title);
  const two = ['The Water Magician Season 2 (Mizu Zokusei no Mahou Tsukai Season 2)'];
  assert.equal(load(() => answer(MIZU), []).sitePages('m2', two).film, '');
  assert.equal(load(() => answer({ ...MIZU, title: MIZU.title + ' 2nd Season' }), []).sitePages('m3', two).film, MIZU.film);
});
test('a note in brackets is not a name', () => {
  const ask = []; load(js => { ask.push(js); return null; }, []).sitePages('n', ['Tên Phim Nào Đó (Phần 2 Vietsub)', 'Some Film (Live Action 2024)']);
  assert.ok(!/"Ph%E1%BA%A7n|"Live/.test(ask.join()), ask.join().slice(0, 200));
});
