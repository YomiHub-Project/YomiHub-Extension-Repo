// AVSub: a film of the site only plays when the public data holds the very same film, season and episode numbering.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { parseHtml } from '../runtime/dom.js';

const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const SITE = 'https://animevietsub.zone';
const eps = (from, to, tag) => Array.from({ length: to - from + 1 }, (_, i) => ({ name: 'Tập ' + (from + i), server: 'Vietsub', link: `https://cdn.example/${tag}/${from + i}.m3u8` }));
const MOVIES = [
  { slug: 'naruto-1700000001', name: 'Naruto', origin_name: 'Naruto', publish_year: 2002, episodes: eps(1, 220, 'naruto') },
  { slug: 'one-piece-1700000002', name: 'Đảo Hải Tặc', origin_name: 'One Piece', publish_year: 1999, episodes: eps(1, 1180, 'op') },
  { slug: 'mashle-1700000003', name: 'Mashle: Ma Thuật Và Cơ Bắp', origin_name: 'Mashle: Magic And Muscles', publish_year: 2023, episodes: eps(1, 12, 'mashle1') },
  { slug: 'mashle-2-1700000004', name: 'Mashle: Ma Thuật Và Cơ Bắp (Phần 2)', origin_name: 'MASHLE: MAGIC AND MUSCLES (Season 2)', publish_year: 2024, episodes: eps(1, 12, 'mashle2') },
  { slug: 'titan-movie-1700000005', name: 'Titan', origin_name: 'Titan', publish_year: 2013, episodes: [{ name: 'Full', server: 'Vietsub', link: 'https://cdn.example/titan/full.m3u8' }] },
];
const ANILIST = [
  { title: { english: 'MASHLE: MAGIC AND MUSCLES Season 2', romaji: 'Mashle: Shinkakusha Kouho Senbatsu Shiken-hen' }, synonyms: ['Mashle 2nd Season'], startDate: { year: 2024 } },
  { title: { english: 'MASHLE: MAGIC AND MUSCLES Season 3', romaji: 'Mashle 3rd Season' }, synonyms: [], startDate: { year: 2026 } },
];
let film;
const json = o => ({ ok: true, status: 200, text: () => JSON.stringify(o) });
const context = {
  load() {},
  sleep() {},
  fetch(url, opt) {
    if (url.startsWith('https://graphql.anilist.co')) return json({ data: { Page: { media: /mashle/i.test(JSON.parse(opt.body).variables.s) ? ANILIST : [] } } });
    const search = /\/search\?(?:page=1&)?q=([^&]*)/.exec(url), movie = /\/movie\/([^?]+)/.exec(url);
    if (search) { const q = decodeURIComponent(search[1]).toLowerCase(); return json({ data: { movies: { data: MOVIES.filter(m => (m.name + ' ' + m.origin_name).toLowerCase().includes(q)), current_page: 1, last_page: 1 } } }); }
    if (movie) return json({ data: { movie: MOVIES.find(m => m.slug === movie[1]) } });
    if (url.startsWith(SITE + '/ajax/')) return json({ link: 'encrypted' });
    const list = film.nums.map(n => `<a data-hash="h${n}" href="${SITE}/phim/x-a1/tap-${n}-1.html">${n}</a>`).join('');
    const body = `<h1 class="Title">${film.title}</h1><h2 class="SubTitle">${film.sub || ''}</h2>${list}`;
    return { ok: true, status: 200, text: () => body };
  },
  Html: { parse: (t, u) => parseHtml(t, u) },
  Response: { success: (data, data2) => ({ code: 0, data, data2 }), error: m => ({ code: 1, data: m }) },
};
const play = (title, sub, from, to, no) => {
  film = { title, sub, nums: Array.from({ length: to - from + 1 }, (_, i) => from + i) };
  vm.runInNewContext(['../sources/avsubanimevietsub/src/config.js', '../lib/lib_common.js', '../lib/lib_generic.js', '../lib/lib_public.js', '../sources/avsubanimevietsub/src/chap.js'].map(read).join('\n'), context);
  const r = context.execute(`${SITE}/phim/x-a1/tap-${no}-1.html`);
  return r.code ? '' : r.data[0].data;
};
const cdn = s => `https://cdn.example/${s}.m3u8`;

assert.equal(play('Naruto', '', 1, 220, 7), cdn('naruto/7'));
assert.equal(play('One Piece - Đảo Hải Tặc', '', 1, 1204, 1100), cdn('op/1100'), 'both halves name the same film');
assert.equal(play('One Piece - Đảo Hải Tặc', '', 1, 1204, 1200), '', 'an episode the public data lacks is not replaced by another one');
assert.equal(play('Naruto - Shippuden', '', 1, 500, 7), '', 'one half alone is another film');
assert.equal(play('Mashle 2nd Season', '', 1, 12, 3), cdn('mashle2/3'), 'other names of the same season come from AniList');
assert.equal(play('Mashle 3rd Season', '', 1, 12, 3), '', 'season 3 never opens season 1 or 2');
assert.equal(play('Naruto', '', 221, 260, 221), '', 'different episode numbering');
assert.equal(play('Titan', '', 1, 25, 1), '', 'a series does not open the film of the same name');
assert.equal(play('Titan', '', 1, 1, 1), cdn('titan/full'));
console.log('OK avsub-match');
