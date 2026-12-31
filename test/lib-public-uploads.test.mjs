// bilibili.tv uploads: only the exact film, episode and language; short names only when no other film shares them.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const code = fs.readFileSync(new URL('../lib/lib_public.js', import.meta.url), 'utf8');
const films = {
  nia: [{ name: 'Tiểu Thư Cuồng Loạn Nia Liston', origin_name: 'Nia Liston: The Merciless Maiden' }],
  sao: [{ name: 'Đao Kiếm Thần Vực', origin_name: 'Sword Art Online' }, { name: 'Đao Kiếm Thần Vực: Alicization', origin_name: 'Sword Art Online: Alicization' }],
};
const load = list => new Function('fetch', 'sleep', code + ';return PUB')(() => ({ ok: true, status: 200, text: () => JSON.stringify({ items: list }) }), () => {});
function check(list, names) { const P = load(list), k = P.keys(names); k.head = P.head(k); return (t, d, n) => P.biliSame(k, t, d, n); }
const nia = check(films.nia, ['Tiểu Thư Cuồng Loạn Nia Liston', 'Nia Liston: The Merciless Maiden']);
test('the right episode in Vietnamese', () => {
  assert.equal(nia('Tiểu thư cuồng loạn Nia Liston - Tập 10', '24:00', 10), true);
  assert.equal(nia('Nia Liston - Tập 12 (Vietsub)', '24:03', 12), true);
  assert.equal(nia('Nia Liston - Tập 02 (Vietsub)', '24:03', 2), true);
});
test('another episode, language, film, season, clip or range', () => {
  assert.equal(nia('Nia Liston - Tập 12 (Vietsub)', '24:03', 1), false);
  assert.equal(nia('EP 12 - Nia Liston: The Merciless Maiden Sub Indo', '24:05', 12), false);
  assert.equal(nia('Nàng Tiểu Thư Và Chàng Vệ Sĩ - Tập 12 (Vietsub)', '23:41', 12), false);
  assert.equal(nia('Nia Liston Phần 2 - Tập 10', '24:00', 10), false);
  assert.equal(nia('Nia Liston - Tập 10', '3:10', 10), false);
  assert.equal(nia('Nia Liston Tập 1-9', '47:39', 1), false);
  assert.equal(nia('Tóm tắt Nia Liston - Tập 9', '15:50', 9), false);
});
test('"Sword Art Online" is not used for "Sword Art Online: Alicization"', () => {
  const sao = check(films.sao, ['Đao Kiếm Thần Vực: Alicization', 'Sword Art Online: Alicization']);
  assert.equal(sao('Sword Art Online - Tập 5', '23:40', 5), false);
  assert.equal(sao('Sword Art Online: Alicization - Tập 5', '23:40', 5), true);
});
test('subtitles become WebVTT that decodes back to Vietnamese', () => {
  const P = load([]), t = 'WEBVTT\n\n' + P.clock(4) + ' --> ' + P.clock(3667.167) + '\nSao? Rạp xiếc đó ư?\n\n';
  assert.match(t, /00:00:04\.000 --> 01:01:07\.167/);
  assert.equal(Buffer.from(P.b64(t), 'base64').toString(), t);
  const tail = fs.readFileSync(new URL('../hosts/mangayomi.tail.js', import.meta.url), 'utf8');
  const fn = new Function(tail.slice(tail.indexOf('function vbSubText')) + ';return vbSubText')();
  for (const x of [t, t + 'a', t + 'ab']) assert.equal(fn({ file: 'data:text/vtt;base64,' + P.b64(x), label: 'v' }).file, x);
  assert.equal(fn({ file: 'https://a/b.vtt', label: 'v' }).file, 'https://a/b.vtt');
});
test('bilibili.tv: a failed address look-up is asked again, a refusal is not', () => {
  const run = answers => { let n = 0; const P = new Function('fetch', 'sleep', code + ';return PUB')(() => { const a = answers[Math.min(n++, answers.length - 1)]; if (a === 0) throw new Error('unknown host'); return { ok: a === 200, status: a, text: () => '{"data":{"x":1}}' }; }, () => {}); const d = P.biliGet('/a?b=1'); return [d.x || 0, n, P.down || '']; };
  assert.deepEqual(run([0, 200]), [1, 2, '']);
  assert.deepEqual(run([0]), [0, 6, 'bilibili.tv']);
  assert.deepEqual(run([0, 0, 0, 0, 200]), [1, 5, '']);
  assert.deepEqual(run([502]), [0, 3, 'bilibili.tv']);
  assert.deepEqual(run([412]), [0, 1, 'bilibili.tv']);
  assert.deepEqual(run([404]), [0, 1, '']);
});

test('an upload whose uploader skipped the episode before it is not used when there is another', () => {
  const P = load([]), t = (by, n, v) => ({ by, title: 'BiliBili' + (v || ''), data: by + n });
  const up = { ep: { 10: [t('a', 10), t('b', 10, ' Vietsub')], 8: [t('a', 8), t('b', 8, ' Vietsub')] }, by: { a: { 5: 1, 6: 1, 7: 1, 8: 1, 10: 1 }, b: { 2: 1, 8: 1, 10: 1, 11: 1 } } };
  assert.deepEqual(P.biliPick(up, 10).map(x => x.data), ['b10']);
  assert.deepEqual(P.biliPick(up, 8).map(x => x.data), ['b8', 'a8']);
  up.ep[10].pop();
  assert.equal(P.biliPick(up, 10)[0].title, 'BiliBili (số tập có thể lệch)');
  assert.deepEqual(P.biliPick(up, 3), []);
});
test('bilibili.tv: a file with picture and sound together is offered last, for the download button', () => {
  const web = { video: [{ stream_info: { desc_words: '720P' }, video_resource: { url: 'https://a/v.m4s?x=1', codecs: 'avc1' } }], audio_resource: [{ url: 'https://a/s.m4s' }] };
  const run = html5 => new Function('fetch', 'sleep', 'Response', code + ';return PUB')(u => ({ ok: true, status: 200, text: () => JSON.stringify({ data: /subtitle/.test(u) ? {} : { playurl: /platform=html5/.test(u) ? html5 : web } }) }), () => {}, { success: x => x, error: x => x }).biliTrack('1');
  const l = run({ video: [{ stream_info: { desc_words: '360P' }, video_resource: { url: 'https://a/m.mp4?x=1' } }] });
  assert.deepEqual(l.map(x => [x.quality, !!x.audios]), [['720P', true], ['360P (tải về)', false]]);
  assert.equal(run(null).length, 1);
});
