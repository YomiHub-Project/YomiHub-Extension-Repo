import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

for (const id of ['tiktok', 'douyin']) {
  const source = fs.readFileSync(new URL(`../sources/${id}/src/svx.js`, import.meta.url), 'utf8');
  const calls = [];
  let replies = [];
  const storage = { getItem: () => null, setItem: () => {} };
  const ctx = {
    SV: { qs: () => '', cfg: () => '', server: () => 'https://server.example', page: () => 1, region: () => 'VN' },
    cacheStorage: storage, localStorage: storage, sleep: () => {},
    fetch: url => {
      calls.push(url);
      const r = replies.shift();
      assert.ok(r, 'unexpected extra request');
      return { status: r.status, json: () => r.json ?? {}, text: () => r.text ?? '' };
    },
    Response: { success: x => x }
  };
  vm.runInNewContext(source, ctx);
  const sv = ctx.SV;

  for (const [status, text, code] of [[403, 'Just a moment', 'CF'], [503, 'Just a moment', 'CF'], [403, '', 'BLOCKED'], [401, '', 'BLOCKED'], [429, '', 'LIMIT']]) {
    calls.length = 0;
    replies = [{ status, text, json: { code: 0, data: {} } }];
    assert.throws(() => sv.twSearch('test', 1), e => e.svCode === code);
    assert.equal(calls.length, 1, `${id}: stop search on ${code}`);
  }
  calls.length = 0;
  sv.server = () => '';
  replies = [{ status: 200, json: { msg: 'Free Api Limit' } }];
  assert.throws(() => sv.ttList('feed', '1'), e => e.svCode === 'LIMIT');
  assert.equal(calls.length, 1, `${id}: do not fall back after rate limit`);

  calls.length = 0;
  replies = [{ status: 403 }];
  assert.throws(() => sv.twTagId('test'), e => e.svCode === 'BLOCKED');
  assert.equal(calls.length, 1, `${id}: stop hashtag lookup on 403`);

  sv.server = () => 'https://server.example';
  for (const code of ['UPSTREAM_RISK_CONTROL', 'SIGNING_FAILED', 'RATE_LIMITED']) {
    calls.length = 0;
    replies = [{ status: 200, json: { success: false, error: { code, retryable: true } } }];
    assert.throws(() => sv.dtk('test', {}), e => e.svCode === code);
    assert.equal(calls.length, 1, `${id}: do not retry ${code}`);
  }
  calls.length = 0;
  replies = [{ status: 403, json: { success: false, error: { code: 'INTERNAL', retryable: true } } }];
  assert.throws(() => sv.dtk('test', {}), e => e.svCode === 'HTTP 403');
  assert.equal(calls.length, 1, `${id}: do not retry an HTTP 403`);
  calls.length = 0;
  replies = [
    { status: 202, json: { success: true, data: { task_id: 'task', state: 'running' } } },
    { status: 403, json: { error: { code: 'INTERNAL', retryable: true } } }
  ];
  assert.throws(() => sv.dtk('test', {}), e => e.svCode === 'HTTP 403');
  assert.equal(calls.length, 2, `${id}: stop polling when access is denied`);

  calls.length = 0;
  replies = [
    { status: 502, json: {} },
    { status: 200, json: { success: true, data: { value: 1 } } }
  ];
  assert.equal(sv.dtk('test', {}).data.value, 1);
  assert.equal(calls.length, 2, `${id}: retain retry for ordinary gateway error`);
}

{
  const search = fs.readFileSync(new URL('../sources/tiktok/src/search.js', import.meta.url), 'utf8');
  let code = '', fallbacks = 0;
  const ctx = {
    load: () => {}, BASE_URL: 'https://www.tiktok.com',
    SV: {
      videoId: () => '', page: () => 1, server: () => 'https://server.example',
      dtk: () => { const e = new Error(code); e.svCode = code; throw e; },
      twSearch: () => { fallbacks++; return 'fallback'; }
    }
  };
  vm.runInNewContext(search, ctx);
  for (code of ['IDENTITY_LOGIN_REQUIRED', 'UPSTREAM_RISK_CONTROL', 'HTTP 403', 'RATE_LIMITED']) {
    assert.throws(() => ctx.execute('test', '1'), e => e.svCode === code);
    assert.equal(fallbacks, 0, `TikTok search must not bypass ${code}`);
  }
  code = 'NETWORK';
  assert.equal(ctx.execute('test', '1'), 'fallback');
  assert.equal(fallbacks, 1);
  ctx.SV.twSearch = () => { const e = new Error('CF'); e.svCode = 'CF'; throw e; };
  assert.throws(() => ctx.execute('test', '1'), e => e.svCode === 'CF');
}
console.log('shortvideo blocked responses: PASS');
