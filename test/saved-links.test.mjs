// 0.1.7: links saved by older builds (left domains, old paths, no domain) and streams without a domain.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { parseHtml } from '../runtime/dom.js';
import { VBookEngine } from '../runtime/engine.js';

const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const runner = (id, pages) => {
  const context = {
    load() {}, sleep() {},
    Html: { parse: h => parseHtml(h, '') },
    fetch(url, o) {
      const body = pages[(o && o.method === 'POST' ? 'POST ' + o.body + ' ' : '') + url];
      return { ok: !!body, status: body ? 200 : 404, url, html: () => parseHtml(body || '', url), text: () => body || '' };
    },
    Response: { success: (data, data2) => ({ code: 0, data, data2 }), error: m => ({ code: 1, data: m }) },
  };
  return (script, arg, extra = '') => {
    vm.runInNewContext([`../sources/${id}/src/config.js`, '../lib/lib_common.js', '../lib/lib_generic.js', '../lib/lib_public.js', `../sources/${id}/src/${script}.js`].map(read).join('\n') + extra, context);
    return context.execute(arg);
  };
};

// Phimmoi: /movie/<phim>/ and /xem-phim/<phim>/tap-N-sv-K/ of the old layout
const P = 'https://phimmoiw.org.uk';
const film = '<h1>Phim A</h1><p>Film A</p><span>2025</span>' + ['Tap 1', 'Tap 2'].map((n, i) => `{"id":${i + 1},"movie_id":9,"server":"Vietsub","name":"${n}","slug":"tap-${i + 1}"}`).join(',');
const pm = runner('phimmoi', { [P + '/phim/phim-a']: film });
for (const link of ['https://phimmoii.mom/movie/phim-a/', P + '/movie/phim-a', P + '/phim/phim-a', 'phim-a']) {
  const d = pm('detail', link).data;
  assert.equal(d.name, 'Phim A', link);
  assert.deepEqual(Array.from(pm('toc', link).data, e => e.url), [P + '/phim/phim-a/tap-1#1', P + '/phim/phim-a/tap-2#2'], link);
}
const stub = '\nPUB.servers = function (names, ep, opt) { return [{ title: names.join("/") + " " + ep + " " + opt.year, data: "https://x.example/a.m3u8" }]; };';
for (const link of [P + '/phim/phim-a/tap-2#2', 'https://phimmoii.mom/xem-phim/phim-a/tap-2-sv-1/']) assert.equal(pm('chap', link, stub).data[0].title, 'Phim A/Film A tap-2 2025', link);
assert.equal(pm('chap', 'phim-a|2|https://phimmoii.mom/xem-phim/phim-a/tap-2-sv-0/', stub).data[0].title, 'Phim A/Film A 2 2025');

// SexVietTop: path only, every server listed, "/m3u8/…" gets the site's domain
const S = 'https://sexvietchill.com', api = sv => `POST id=7&server=${sv} ${S}/api/player`;
const sv = runner('sexviettop', {
  [S + '/a.html']: '<title>A</title><div id="video" data-video-id="7"></div><a data-server-id="1"></a><a data-server-id="2"></a>',
  [api(1)]: JSON.stringify({ data: { type: 'jwplayer', sources: [{ file: '/m3u8/abc/index.m3u8?expires=1' }] } }),
  [api(2)]: JSON.stringify({ data: { type: 'jwplayer', sources: [{ file: 'https://cdn.example/b.m3u8' }] } }),
});
assert.equal(sv('detail', '/a.html').data.name, 'A');
assert.equal(sv('toc', '/a.html').data[0].url, S + '/a.html');
const servers = Array.from(sv('chap', '/a.html').data, s => s.data);
assert.deepEqual(servers, [S + '/a.html#sv=1', S + '/a.html#sv=2']);
assert.deepEqual(servers.map(s => sv('track', s).data.data), [S + '/m3u8/abc/index.m3u8?expires=1', 'https://cdn.example/b.m3u8']);

// Engine: DOMAIN.moved and links without a domain, for every source
const asked = [];
const engine = new VBookEngine({
  meta: { source: 'https://new.example', type: 'video', config: { DOMAIN: { default: 'https://new.example', values: ['https://new.example'], moved: { 'https://old.example': 'https://new.example' } } } },
  scripts: { detail: async env => async url => { await env.fetch(url); return { code: 0, data: { name: url } }; } },
  host: { config: () => '', log() {} },
  env: { fetch: async url => { asked.push(url); return { ok: true, status: 200 }; } },
});
for (const link of ['https://old.example/p/1', 'https://www.old.example/p/1', '/p/1', 'https://new.example/p/1']) {
  const d = await engine.detail(link);
  assert.equal(asked.pop(), 'https://new.example/p/1', link);
  assert.equal(d.url, 'https://new.example/p/1', link);
}
console.log('Saved links: OK');
