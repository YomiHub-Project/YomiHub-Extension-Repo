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
  DOMAIN: B, // bố cục rp-card của các tên miền cũ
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
  vm.runInNewContext(['../sources/rophim/src/config.js', '../lib/lib_common.js', '../lib/lib_generic.js', '../lib/lib_public.js', `../sources/rophim/src/${script}.js`].map(read).join('\n'), context);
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
  assert.deepEqual(Array.from(run('chap', from).data, s => ({ ...s })), [{ title: 'Vietsub', data: B + g1 }], from); // 0.1.6: trình phát nhúng không phát được trong ứng dụng nên không liệt kê
}
context.fetch = serve;
// 0.1.5: www.rophim.net (sw-item cards, episodes in the watch page's JSON, playback from public directories).
const N = 'https://www.rophim.net';
const ep = (n, slug, server) => `{\\"id\\":1,\\"raw_episode_id\\":2,\\"name\\":\\"${n}\\",\\"slug\\":\\"${slug}\\",\\"server\\":\\"${server}\\",\\"order_index\\":1}`;
const site = {
  [N + '/phim-le']: `<div class="sw-item"><a class="v-thumbnail" href="/phim/bat-tien"><img alt="Bát Tiên!" data-fallback-src="https://img.example/a.jpg" src="/images/placeholder.webp"></a><h4 class="item-title"><a href="/phim/bat-tien">Bát Tiên!</a></h4><h4 class="alias-title"><a href="/phim/bat-tien">All Wishes</a></h4></div>`,
  [N + '/phim/duo']: '<meta property="og:title" content="Duo"><meta name="keywords" content="Duo,The Duo,phim Duo,xem phim Duo">',
  [N + '/xem-phim/duo']: `<script>self.__next_f.push([1,"{\\"publish_year\\":2024,\\"episode\\":{\\"name\\":\\"Tập 2\\",\\"slug\\":\\"tap-2\\",\\"server\\":\\"Vietsub\\"},\\"episodes\\":[${[ep('Tập 1', 'tap-1', 'Vietsub'), ep('Tập 1', 'tap-1', 'Thuyết Minh'), ep('Tập 2', 'tap-2', 'Vietsub')].join(',')}]}"])</script>`,
};
context.DOMAIN = N;
context.fetch = url => ({ ok: !!site[url], status: site[url] ? 200 : 404, html: () => parseHtml(site[url] || '', url), text: () => site[url] || '' });
context.asked = null;
assert.deepEqual({ ...run('browse', 'Phim lẻ').data[0] }, { name: 'Bát Tiên!', link: N + '/phim/bat-tien', cover: 'https://img.example/a.jpg', description: 'All Wishes', host: N });
for (const link of [N + '/phim/duo', B + '/phim-duo.html', 'https://www.rophimhd.com/phim/duo']) {
  assert.equal(run('detail', link).data.name, 'Duo', link);
  assert.deepEqual(Array.from(run('toc', link).data, e => e.url), [N + '/xem-phim/duo?ep=tap-1', N + '/xem-phim/duo?ep=tap-2'], link);
}
for (const link of [N + '/xem-phim/duo?ep=tap-2', B + '/xem-duo-3-tap-2.html?server=a', 'duo|tap-02']) {
  vm.runInNewContext(['../sources/rophim/src/config.js', '../lib/lib_common.js', '../lib/lib_generic.js', '../lib/lib_public.js', '../sources/rophim/src/chap.js'].map(read).join('\n')
    + '\nPUB.servers = function (names, ep, opt) { asked = [names.join("/"), ep, opt.year].join(" "); return [{ title: "KKPhim", data: "https://x.example/a.m3u8" }]; };', context);
  assert.equal(context.execute(link).data.length, 1, link);
  assert.equal(context.asked, 'Duo/The Duo Tập 2 2024', link);
}
console.log('RoPhim old links: OK');

// 0.1.7.1: trang mới mở Tập 1 khi địa chỉ có số máy chủ; phải đổi sang địa chỉ đúng tập, không được phát nhầm.
{
  const old = context.fetch, page = n => `<h1>Xem phim Khỉ (Phần 2) Tập ${n}</h1><div id="rpArtPlayer" data-server="V" data-m3u8="https://cdn.example/${n}.m3u8"></div>`;
  let right = true, dom = context.DOMAIN; context.DOMAIN = B;
  context.fetch = url => { const m = /\/xem-khi-phan-2(-\d+)?-tap-(\d+)/.exec(url), body = m ? page(m[1] || !right ? 1 : m[2]) : ''; return { ok: !!body, status: body ? 200 : 404, html: () => parseHtml(body, url), text: () => body }; };
  assert.equal(run('chap', B + '/xem-khi-phan-2-0-tap-5.html').data[0].data, B + '/xem-khi-phan-2-tap-5.html');
  assert.equal(run('chap', B + '/xem-khi-phan-2-0-tap-1.html').data[0].data, B + '/xem-khi-phan-2-0-tap-1.html');
  assert.equal(run('chap', B + '/xem-khi-phan-2-tap-7.html').data[0].data, B + '/xem-khi-phan-2-tap-7.html');
  right = false; assert.throws(() => run('chap', B + '/xem-khi-phan-2-0-tap-5.html'), /nhầm tập/);
  context.fetch = old; context.DOMAIN = dom;
}
