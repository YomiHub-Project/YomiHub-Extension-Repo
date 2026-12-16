import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = new URL('../tools/docs/gen-readme.mjs', import.meta.url);
const readme = new URL('../README.md', import.meta.url);
const before = fs.readFileSync(readme, 'utf8');
const result = spawnSync(process.execPath, [fileURLToPath(script), '--stdout', '--preview-version', '0.1.3'], { encoding: 'utf8' });
assert.equal(result.status, 0, result.stderr);
assert.ok(result.stdout.startsWith('# YomiHub Extension Repo\n'));
assert.equal(fs.readFileSync(readme, 'utf8'), before, 'stdout must not rewrite README');
const section = result.stdout.split('### Bản dự kiến 0.1.3 / Planned 0.1.3 release')[1]?.split('\n---')[0];
assert.ok(section);
assert.match(section, /Chưa phát hành/);
const links = [...section.matchAll(/https:\/\/github\.com\/YomiHub-Project\/YomiHub-Extension-Repo\/releases\/download\/v0\.1\.3\/([^\s)]+)/g)].map(m => m[1]);
assert.equal(links.length, 11);
assert.equal(new Set(links).size, 11);
const expected = [
  ...['aidoku', 'aniyomi-apks', 'lnreader-ireader', 'mangayomi-yomihub', 'nekoyomi-novel-apks', 'tachiyomi-apks', 'vbook-leechtext']
    .map(suffix => `YomiHub-Extension-0.1.3-${suffix}.zip`),
  'index.json', 'index.min.json', 'plugin.json', 'plugins.min.json'
];
assert.deepEqual([...links].sort(), expected.sort());
if (!fs.existsSync(new URL('../data/test-results.json', import.meta.url))) {
  assert.match(result.stdout, /Chưa có dữ liệu kiểm thử \/ Test results unavailable/);
  assert.doesNotMatch(result.stdout, /0\/196 PASS/);
} else {
  const recorded = JSON.parse(fs.readFileSync(new URL('../data/test-results.json', import.meta.url), 'utf8'));
  if (recorded.date) assert.ok(result.stdout.includes(recorded.date.slice(0, 10)));
  assert.match(result.stdout, /Recorded results do not guarantee current availability/);
}
const invalid = spawnSync(process.execPath, [fileURLToPath(script), '--stdout', '--preview-version', 'bad'], { encoding: 'utf8' });
assert.notEqual(invalid.status, 0);
console.log('readme preview: PASS');
