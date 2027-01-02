// 0.1.8: máy chủ của chính trang ghi rõ loại tiếng lấy từ tiêu đề phim
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

for (const id of ['hotphim', 'xemphimgi']) {
  const src = fs.readFileSync(new URL(`../sources/${id}/src/chap.js`, import.meta.url), 'utf8');
  const run = (h1, page) => {
    const list = a => ({ size: () => a.length, get: i => a[i], first: () => a[0] || null });
    const el = t => ({ text: () => t, attr: () => '', tagName: () => 'h1' });
    const doc = { select: q => list(/h1/.test(q) ? [el(h1)] : []) };
    const ctx = {
      load: () => {}, G: {}, Html: { parse: () => doc }, Response: { success: d => d, error: m => m },
      C: { fix: u => u, get: () => ({ text: () => page }), check: r => r, html: () => doc },
      X: { sniff: () => '', servers: () => null },
      PUB: { pageYear: () => 0, years: () => [], add: (out, names) => { ctx.names = names; out.push({ title: 'KKPhim Vietsub #1', data: 'k' }); } },
    };
    vm.runInNewContext(src, ctx);
    return { titles: Array.from(ctx.execute('https://x.example/phim-a/tap-1'), s => s.title), names: ctx.names };
  };
  const page = id === 'hotphim' ? "var videoSource = 'https://cdn.example/a.m3u8'" : 'var all_sources = ["https://cdn.example/a.m3u8"];';
  const own = id === 'hotphim' ? 'HotPhim (HLS)' : 'XemPhimGi #1';
  test(`${id}: the page's own server carries the voice of the heading`, () => {
    assert.deepEqual(run('Phim A Vietsub [12/12]', page).titles, [own + ' Vietsub', 'KKPhim Vietsub #1']);
    assert.deepEqual(run('Phim A Thuyết Minh [Full]', page).titles, [own + ' Thuyết minh', 'KKPhim Vietsub #1']);
    assert.equal(run('Phim A Thuyết Minh [Full]', page).names[0], 'A');
  });
  test(`${id}: no voice or two voices in the heading: no guess`, () => {
    for (const h of ['Phim A', 'Phim A Vietsub + Thuyết Minh [Full]']) assert.equal(run(h, page).titles[0], own);
  });
}
