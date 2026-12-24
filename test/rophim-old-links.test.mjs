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

// Two server groups list the same episodes: one entry each, first group's link, both servers on the watch page.
const g1 = '/xem-duo-1-tap-01.html?server=Vietsub', g2 = '/xem-duo-2-tap-1.html?server=Vietsub&#43;%231';
pages[B + '/phim-duo.html'] = `<h1>Duo</h1><div data-srv-panel="srv-0"><a class="rp-ep-item" href="${g1}"><span>Tập 01</span></a></div>
  <div data-srv-panel="srv-1" hidden><a class="rp-ep-item" href="${g2}"><span>Tập 01</span></a><a class="rp-ep-item" href="/xem-duo-3-tap-2.html">Tập 02</a></div>`;
assert.deepEqual(Array.from(run('toc', B + '/phim-duo.html').data, e => e.url), [B + g1, B + '/xem-duo-3-tap-2.html']);
const tabs = on => [['Vietsub', g1], ['Vietsub #1', g2]].map(([n, h], i) => `<a href="${h}" class="rp-srv-btn${i === on ? ' is-active' : ''}" data-srv-name="${n}">${n}</a>`).join('');
const embed = 'https://embed1.streamc.xyz/embed.php?hash=x';
const serve = context.fetch;
context.fetch = url => {
  const body = /duo-1/.test(url) ? tabs(0) + `<div id="rpArtPlayer" data-server="Vietsub" data-m3u8="https://cdn.example/a.m3u8" data-alt-sources='[{"server":"Vietsub #1","embed":"${embed}"}]'></div>`
    : tabs(1) + `<div id="rpEmbedStage"><iframe src="${embed}"></iframe></div>`;
  return { ok: true, status: 200, html: () => parseHtml(body, url), text: () => body };
};
for (const from of [B + g1, B + '/xem-duo-2-tap-1.html?server=Vietsub+%231']) {
  assert.deepEqual(Array.from(run('chap', from).data, s => ({ ...s })), [{ title: 'Vietsub', data: B + g1 }, { title: 'Vietsub #1', data: embed }], from);
}
context.fetch = serve;
console.log('RoPhim old links: OK');
