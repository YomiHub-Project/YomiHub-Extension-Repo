import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { parseHtml } from '../runtime/dom.js';

const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const BASE = 'https://weebcentral.com';

const card = (id, title) =>
  `<article class="bg-base-300 flex"><a href="/series/${id}"><img src="https://img.example/${id}.jpg"></a><div class="truncate text-white">${title}</div></article>`;

function runSearch(key, page, filters, responder) {
  const calls = [];
  const context = {
    load() {},
    Html: { parse: (h, u) => parseHtml(h, u || BASE) },
    fetch(url) {
      calls.push(url);
      const html = responder ? responder(url, calls.length) : card('1', 'Result');
      return {
        ok: true,
        status: 200,
        html: () => parseHtml(html, url),
        text: () => html,
      };
    },
    Response: {
      success: (data, data2) => ({ code: 0, data, data2 }),
      error: m => ({ code: 1, data: m }),
    },
  };
  const code = [
    '../sources/weebcentral/src/config.js',
    '../lib/lib_common.js',
    '../lib/lib_generic.js',
    '../sources/weebcentral/src/search.js',
  ]
    .map(read)
    .join('\n');
  vm.runInNewContext(code, context);
  const res = context.execute(key, page, filters);
  return { res, calls };
}

test('normalizes tilde (~) in search query', () => {
  const { res, calls } = runSearch('One~Piece', 1);
  assert.equal(res.code, 0);
  assert.equal(res.data.length, 1);
  assert.ok(calls[0].includes('/search/data?text=One%20Piece&'), `unexpected url: ${calls[0]}`);
});

test('normalizes apostrophe (\') in search query', () => {
  const { res, calls } = runSearch("JoJo's Bizarre Adventure", 1);
  assert.equal(res.code, 0);
  assert.ok(
    calls[0].includes('/search/data?text=JoJo%20s%20Bizarre%20Adventure&'),
    `unexpected url: ${calls[0]}`
  );
});

test('normalizes combined ~ and \' plus curly quotes, backtick, and fullwidth tilde', () => {
  const { calls: c1 } = runSearch("Frieren ~Beyond Journey's End~", 1);
  assert.ok(
    c1[0].includes('/search/data?text=Frieren%20Beyond%20Journey%20s%20End&'),
    `unexpected url: ${c1[0]}`
  );

  const { calls: c2 } = runSearch('Komi\uFF5ECan\u2019t \u2018Talk\u2019 `Now`', 1);
  assert.ok(
    c2[0].includes('/search/data?text=Komi%20Can%20t%20Talk%20Now&'),
    `unexpected url: ${c2[0]}`
  );
});

test('falls back to first 3 normalized words when page 1 has no results', () => {
  const { res, calls } = runSearch("Frieren ~Beyond Journey's End~", 1, null, (_url, idx) =>
    idx === 1 ? '<div></div>' : card('frieren', "Frieren: Beyond Journey's End")
  );
  assert.equal(res.code, 0);
  assert.equal(res.data.length, 1);
  assert.equal(calls.length, 2);
  assert.ok(calls[0].includes('text=Frieren%20Beyond%20Journey%20s%20End&'));
  assert.ok(calls[1].includes('text=Frieren%20Beyond%20Journey&'));
});

test('handles /search/data? URL pagination and filters', () => {
  const { res: r1, calls: c1 } = runSearch(
    BASE + '/search/data?text=&sort=Popularity&limit=10&offset=0',
    2,
    null,
    () => card('p2', 'Page 2') + '<button hx-get="/search/data?offset=64">More</button>'
  );
  assert.equal(r1.code, 0);
  assert.equal(r1.data2, '3');
  assert.ok(c1[0].includes('limit=32&offset=32'), `unexpected url: ${c1[0]}`);

  const { res: r2, calls: c2 } = runSearch('', 1, {
    genres: ['Action'],
    status: 'ongoing',
    sort: 'popular',
  });
  assert.equal(r2.code, 0);
  assert.ok(c2[0].includes('included_tag=Action'));
  assert.ok(c2[0].includes('included_status=Ongoing'));
  assert.ok(c2[0].includes('sort=Popularity'));
});
