// The old default www.rophimhd.com answers 200 with a landing page that lists no film, so the
// engine's mirror fallback never leaves it: a saved choice of it must open rophim.mobile.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { VBookEngine } from '../runtime/engine.js';

const plugin = JSON.parse(fs.readFileSync(new URL('../sources/rophim/plugin.json', import.meta.url), 'utf8'));
const meta = { id: 'rophim', source: plugin.metadata.source, config: plugin.config, configDefaults: { DOMAIN: plugin.config.DOMAIN.default } };
const engine = cfg => new VBookEngine({ meta, scripts: {}, env: { fetch: () => ({ ok: true, status: 200 }) }, host: { config: k => cfg[k] ?? null } });

assert.equal(engine({}).base, 'https://rophim.mobile');
for (const old of ['https://www.rophimhd.com', 'https://www.rophimhd.com/', 'https://www.rophim.info']) {
  assert.equal(engine({ DOMAIN: old }).base, 'https://rophim.mobile', old);
}
assert.equal(engine({ DOMAIN: 'https://rophim789.com' }).base, 'https://rophim789.com');
assert.equal(engine({ DOMAIN_CUSTOM: 'https://www.rophimhd.com' }).base, 'https://www.rophimhd.com');
const tried = engine({}).mirrorAlternatives('https://rophim.mobile/rophim/').map(a => a.origin);
assert.ok(tried.length > 0 && !tried.includes('https://www.rophimhd.com'), 'the landing page is never a fallback');
console.log('RoPhim domain tests passed');
