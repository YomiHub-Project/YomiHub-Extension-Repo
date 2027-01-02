import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const code = fs.readFileSync(new URL('../lib/lib_public.js', import.meta.url), 'utf8');
function load(pages) {
  const asked = [];
  const ctx = { sleep() {}, fetch: url => { asked.push(url); const k = Object.keys(pages).find(p => url.startsWith(p)); if (!k) throw new Error('down'); return { ok: true, text: () => JSON.stringify(pages[k]) }; } };
  vm.runInNewContext(code, ctx);
  ctx.PUB.asked = asked;
  return ctx.PUB;
}
const plain = x => JSON.parse(JSON.stringify(x));
const m3u8 = n => `https://cdn.example.com/${n}/index.m3u8`;
const kk = {
  'https://phimapi.com/v1/api/tim-kiem': { data: { items: [
    { name: 'Đảo Hải Tặc: Phim lẻ', origin_name: 'One Piece Film', slug: 'phim-le', year: 2022 },
    { name: 'Đảo Hải Tặc', origin_name: 'One Piece (Season 2)', slug: 'live', year: 2025 },
    { name: 'Đảo Hải Tặc', origin_name: 'One Piece', slug: 'one-piece', year: 1999 },
  ] } },
  'https://phimapi.com/phim/one-piece': { episodes: [
    { server_name: '#Hà Nội (Vietsub)', server_data: [{ name: 'Tập 1', link_m3u8: m3u8(1) }, { name: 'Tập 12', link_m3u8: m3u8(12) }] },
    { server_name: '#Hà Nội (Lồng Tiếng)', server_data: [{ name: 'Tập 1', link_m3u8: m3u8('lt1') }] },
  ] },
  'https://phimapi.com/phim/live': { episodes: [{ server_name: 'x', server_data: [{ name: 'Tập 12', link_m3u8: m3u8('wrong') }] }] },
};

const p = load(kk);
assert.equal(p.norm('Phim Đấu Phá Thương Khung (Phần 5) Vietsub'), 'dau pha thuong khung s5');
assert.equal(p.norm('Overlord 2nd Season'), p.norm('Overlord Season 02'));
assert.equal(p.norm('Tên Phim Phần 1'), 'ten phim');
assert.deepEqual([p.ep('Tập 012'), p.ep('[VIP] 7'), p.ep('Full'), p.ep('Tập đặc biệt')], [12, 7, 0, -1]);

// the year tells two films with the same title apart; the right episode, on every server that has it
assert.deepEqual(plain(p.servers(['Đảo Hải Tặc', 'One Piece'], 'Tập 12', { year: 1999 })), [{ title: 'KKPhim Hà Nội (Vietsub)', data: m3u8(12) }]);
assert.equal(p.servers(['One Piece'], 'Tập 1').length, 2);
// a missing episode, another film or an unknown episode is "not found", never something close
assert.equal(p.servers(['One Piece'], 'Tập 13').length, 0);
assert.equal(p.servers(['One Piece Fan Letter'], 'Tập 1').length, 0);
assert.equal(p.servers(['One Piece'], 'Tập đặc biệt').length, 0);

// flat lists, films in one part
const c = load({
  'https://anime-api.clubc.org/api/v1/search': { data: { movies: { data: [{ name: 'Your Name', origin_name: 'Kimi no Na wa', slug: 'your-name' }] } } },
  'https://anime-api.clubc.org/api/v1/movie/your-name': { data: { movie: { episodes: [{ name: 'Full', server: 'Vietsub', link: m3u8('yn') }] } } },
});
assert.deepEqual(plain(c.servers(['Kimi no Na wa.'], 'Tập 1')), [{ title: 'AnimeAPI Vietsub', data: m3u8('yn') }]);
assert.ok(c.asked.some(u => u.includes('phimapi.com')), 'a directory that is down does not stop the search');

// never the wrong film, season or episode
const film = (items, eps) => load({ 'https://phimapi.com/v1/api/tim-kiem': { data: { items } }, 'https://phimapi.com/phim/': { episodes: [{ server_name: 'S', server_data: eps }] } });
const E = (...n) => n.map(x => ({ name: x, link_m3u8: m3u8(x) }));
const naruto = [{ name: 'Naruto', origin_name: 'Naruto', slug: 'naruto', year: 2002 }];
assert.equal(film(naruto, E('Tập 1', 'Tập 2')).servers(['Naruto - Shippuden'], 1).length, 0, 'half a name');
assert.equal(film([{ name: 'Đảo Hải Tặc', origin_name: 'One Piece', slug: 'op', year: 1999 }], E('Tập 1', 'Tập 2')).servers(['One Piece - Đảo Hải Tặc'], 1).length, 1, 'both halves');
assert.equal(film([{ name: 'Overlord', origin_name: 'Overlord II', slug: 'o', year: 2018 }], E('Tập 1', 'Tập 2')).servers(['Overlord'], 1).length, 0, 'season only in the original name');
assert.equal(film(naruto, E('Tập 1', 'Tập 2')).servers(['Naruto Season 1 Part 2'], 1).length, 0, 'part 2');
assert.equal(film([naruto[0], { ...naruto[0], slug: 'n2', year: 2030 }], E('Tập 1', 'Tập 2')).servers(['Naruto'], 1).length, 0, 'same name, year unknown');
assert.equal(film(naruto, E('Tập 1', 'Tập 2')).servers(['Naruto'], 1, { first: 13, count: 12 }).length, 0, 'other numbering');
assert.equal(film(naruto, E('Full')).servers(['Naruto'], 1, { count: 12 }).length, 0, 'a film is not episode 1 of a series');
const items = (...n) => n.map(([name, origin_name, year, type], i) => ({ name, origin_name, year, type, slug: 'x' + i }));
const two = E('Tập 1', 'Tập 2');
const sacred = items(['Trò Chơi Thần Thánh (Phần 1)', 'Sacred Games (Season 1)', 2018], ['Trò Chơi Thần Thánh (Phần 2)', 'Sacred Games (Season 2)', 2019]);
assert.equal(film(sacred.slice(0, 1), two).servers(['Trò Chơi Thần Thánh', 'Sacred Games'], 1, { year: 2018 }).length, 1);
const asked2 = film(sacred, two); asked2.servers(['Trò Chơi Thần Thánh', 'Sacred Games'], 1, { year: 2019 });
assert.deepEqual(asked2.asked.filter(u => u.includes('/phim/')).map(u => u.slice(-3)), ['/x1'], 'the season of the very year on the page, not the year before');
assert.equal(film(items(['Hoa Vương', 'The Flower Of Queen', 2023]), two).servers(['Hoả Vượng', 'Dao of the Bizarre Immortal'], 1).length, 0, 'other tone marks, other word');
assert.equal(film(items(['Hỏa Vượng', 'x', 2023]), two).servers(['Hoả Vượng'], 1).length, 1, 'two spellings of one word');
assert.equal(film(items(['Tuyết Trung Hãn Đao Hành', 'Sword Snow Stride', 2021, 'series']), two).servers(['Tuyết Trung Hãn Đao Hành'], 1, { anime: true }).length, 0, 'live action');
assert.equal(film(items(['Người Tù Khổ Sai', 'Papillon', 2017]), E('Full')).servers(['Người Tù Khổ Sai'], 0, { years: [1973] }).length, 0, 'the text speaks of another year');
assert.equal(film(items(['Đấu La Đại Lục 2 (Tuyệt Thế Đường Môn)', 'Soul Land 2', 2023, 'hoathinh']), two).servers(['Đấu La Đại Lục 2: Tuyệt Thế Đường Môn'], 1, { anime: true }).length, 1, 'brackets');
assert.equal(film(items(['Đại Chúa Tể 3D', 'The Great Ruler', 2023]), two).servers(['Đại Chúa Tể (Bản Hoạt Hình 3D)'], 1).length, 1, '3D');
// VSMOV: items at the root, embed links that map to an open playlist
const v = load({ 'https://vsmov.com/api/tim-kiem': { items: [{ name: 'Vua', origin_name: 'King', slug: 'vua', year: 2020 }] }, 'https://vsmov.com/api/phim/vua': { movie: { type: 'series' }, episodes: [{ server_name: 'Vietsub\r\n     #1', server_data: [{ name: '1', link_embed: 'https://v8.streamvsmov.com/video/ab-1' }, { name: '2', link_embed: null }] }] } });
assert.deepEqual(plain(v.servers(['Vua', 'King'], 'Tập 1')), [{ title: 'VSMOV Vietsub #1', data: 'https://v8.streamvsmov.com/video/ab-1' }]);
assert.equal(v.servers(['Vua', 'King'], 'Tập 2').length, 0);
assert.equal(v.servers(['Vua', 'King'], 'Tập 1', { anime: true }).length, 0, 'not an animation');
assert.equal(v.track('https://example.com/video/1'), null);
const both = load({ 'https://phimapi.com/v1/api/tim-kiem': { data: { items: [{ name: 'Vua', origin_name: 'King', slug: 'vua', year: 2020 }] } }, 'https://phimapi.com/phim/vua': { movie: {}, episodes: [{ server_name: 'Vietsub #1', server_data: [{ name: '1', link_m3u8: 'https://kk.example/1.m3u8' }, { name: '2', link_m3u8: 'https://kk.example/2.m3u8' }] }] }, 'https://vsmov.com/api/tim-kiem': { items: [{ name: 'Vua', origin_name: 'King', slug: 'vua', year: 2020 }] }, 'https://vsmov.com/api/phim/vua': { movie: { type: 'series' }, episodes: [{ server_name: 'Vietsub #1', server_data: [{ name: '1', link_embed: 'https://v8.streamvsmov.com/video/ab-1' }, { name: '2', link_embed: 'https://v8.streamvsmov.com/video/ab-2' }] }] } });
assert.deepEqual(plain(both.servers(['Vua', 'King'], 'Tập 1')).map(s => s.title), ['VSMOV Vietsub #1', 'KKPhim Vietsub #1'], 'the directory without adverts first');
console.log('lib_public: OK');
