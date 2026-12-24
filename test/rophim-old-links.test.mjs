// Titles saved by older RoPhim builds keep working on the new site layout.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { parseHtml } from '../runtime/dom.js';

const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const B = 'https://rophim.mobile';
const pages = {
  [B + '/phim-vision.html']: `<h1>Vision</h1>
    <a class="rp-ep-item" href="/xem-vision-55-tap-1.html?server=a">Tập 1</a>
    <a class="rp-ep-item" href="/xem-vision-55-tap-11.html?server=a">11</a>`,
  [B + '/phim-your-name.html']: '<h1>Your Name</h1><a class="rp-ep-item" href="/xem-your-name-7-tap-full.html">Full</a>',
};
const watch = '<div id="rpArtPlayer" data-server="VIP" data-m3u8="https://cdn.example/a.m3u8"></div>';
let requests = [];
const context = {
  load() {},
  fetch(url) {
    requests.push(url);
    const body = /\/xem-/.test(url) ? watch : pages[url];
    return { ok: !!body, status: body ? 200 : 404, html: () => parseHtml(body || '', url), text: () => body || '' };
  },
  Response: { success: (data, data2) => ({ code: 0, data, data2 }), error: m => ({ code: 1, data: m }) },
};
const run = (script, url) => {
  requests = [];
  vm.runInNewContext(['../sources/rophim/src/config.js', '../lib/lib_common.js', '../lib/lib_generic.js', `../sources/rophim/src/${script}.js`].map(read).join('\n'), context);
  return context.execute(url);
};

for (const link of ['https://rophim.me/phim/vision', 'https://www.rophimhd.com/phim/vision/', B + '/phim-vision.html']) {
  const detail = run('detail', link).data;
  assert.equal(detail.name, 'Vision', link);
  assert.equal(detail.link, /\/phim\//.test(link) ? B + '/phim-vision.html' : undefined);
  assert.equal(run('toc', link).data.length, 2, link);
}
for (const [link, episode] of [
  ['vision|tap-01', '/xem-vision-55-tap-1.html?server=a'],
  ['https://rophim.me/vision|tap-11', '/xem-vision-55-tap-11.html?server=a'],
  ['https://rophim.me/phim/vision/tap-1', '/xem-vision-55-tap-1.html?server=a'],
  ['your-name|full', '/xem-your-name-7-tap-full.html'],
  [B + '/xem-vision-55-tap-11.html?server=a', '/xem-vision-55-tap-11.html?server=a'],
]) {
  assert.deepEqual(Array.from(run('chap', link).data, s => ({ ...s })), [{ title: 'VIP', data: B + episode }], link);
}
assert.throws(() => run('chap', 'vision|tap-5'), /không còn tập/);
console.log('RoPhim old links: OK');
