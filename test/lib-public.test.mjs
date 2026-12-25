import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const code = fs.readFileSync(new URL('../lib/lib_public.js', import.meta.url), 'utf8');
function load(pages) {
  const asked = [];
  const ctx = { fetch: url => { asked.push(url); const k = Object.keys(pages).find(p => url.startsWith(p)); if (!k) throw new Error('down'); return { ok: true, text: () => JSON.stringify(pages[k]) }; } };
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
assert.ok(c.asked.some(u => u.includes('ophim1.com')), 'a directory that is down does not stop the search');
console.log('lib_public: OK');
