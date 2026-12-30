import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { vbookDetail, vbookLib, vbookTrack } from '../tools/build/vbook-detail.mjs';

const run = (code, data, video) => {
  const c = vm.createContext({ Response: { success: d => ({ code: 0, data: d }) }, DATA: data });
  vm.runInContext(vbookDetail(code, video), c);
  return JSON.parse(JSON.stringify(c.execute('u')));
};
test('vBook detail: chuỗi thể loại thành đối tượng, đối tượng giữ nguyên', () => {
  const r = run('function execute(u) { return Response.success(DATA); }', { name: 'A', genres: ['Khoa  Học', '', null, { title: 'B', input: '/b', script: 'gen.js' }, { name: 'C' }] });
  assert.deepEqual(r.data.genres, [{ title: 'Khoa Học', input: 'Khoa Học', script: 'search.js' }, { title: 'B', input: '/b', script: 'gen.js' }, { title: 'C', input: 'C', script: 'search.js' }]);
  assert.equal('genres' in run('function execute(u) { return Response.success(DATA); }', { name: 'A' }).data, false);
});
test('vBook detail: thể loại gán sau khi gọi thư viện cũng được đổi', () => {
  const r = run('function execute(u) { var res = { code: 0, data: { name: "A" } }, gs = ["X"];\n  if (gs.length) res.data.genres = gs;\n  return res; }', {});
  assert.deepEqual(r.data.genres, [{ title: 'X', input: 'X', script: 'search.js' }]);
});
test('vBook detail: mọi nguồn vẫn đúng cú pháp sau khi đổi, không còn lối trả thẳng', () => {
  for (const id of fs.readdirSync('sources')) {
    const f = `sources/${id}/src/detail.js`;
    if (!fs.existsSync(f)) continue;
    const out = vbookDetail(fs.readFileSync(f, 'utf8'));
    new vm.Script(out, { filename: f });
    assert.equal((out.match(/Response\.success\(/g) || []).length <= 2, true, id);
    assert.equal(/res\.data\.genres = (?!VB_genres)/.test(out), false, id);
  }
});
test('vBook detail: phim khai báo type video, truyện thì không', () => {
  const code = 'function execute(u) { return Response.success(DATA); }';
  const v = run(code, { name: 'A' }, true).data;
  assert.equal(v.type + '/' + v.format, 'video/series');
  assert.equal(run(code, { name: 'A' }, false).data.type, undefined);
  const lib = fs.readFileSync('lib/lib_generic.js', 'utf8');
  assert.equal(vbookLib('lib_generic.js', lib, true).split("type: 'video', format: 'series'").length, 3);
  assert.equal(vbookLib('lib_generic.js', lib, false), lib);
  new vm.Script(vbookLib('lib_generic.js', lib, true));
});
test('vBook detail: mọi nguồn Phim đều trả qua detail.js hoặc X.detail', () => {
  for (const id of fs.readdirSync('sources')) {
    if (!fs.existsSync(`sources/${id}/plugin.json`) || JSON.parse(fs.readFileSync(`sources/${id}/plugin.json`, 'utf8')).metadata.type !== 'video') continue;
    const c = fs.readFileSync(`sources/${id}/src/detail.js`, 'utf8');
    assert.ok(/Response\.success\(|\bX\.detail\(/.test(c), id);
  }
});
test('vBook track: chỉ trả một luồng, không trả danh sách', () => {
  assert.match(vbookLib('lib_public.js', fs.readFileSync('lib/lib_public.js', 'utf8'), true), /Response\.success\(all\[0\]\)/);
  for (const id of ['bilibili', 'twitch', 'vtvgo']) {
    const out = vbookTrack(fs.readFileSync(`sources/${id}/src/track.js`, 'utf8'));
    assert.match(out, /Response\.success\(tracks\[0\]\)/);
    new vm.Script(out);
  }
});
