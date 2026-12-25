import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = p => fs.readFileSync(new URL(p, import.meta.url), 'utf8');

for (const id of ['jjwxctangiang', 'jjwxcrepoduongden']) {
  const seenUrls = [];
  const doc = {
    select(sel) {
      if (sel.includes('onebook.php')) {
        const items = [
          {
            attr: k => k === 'href' ? 'onebook.php?novelid=4136456' : '',
            text: () => '穿越修仙界',
            parent: () => ({ parent: () => ({ select: () => ({ first: () => ({ text: () => '测试作者' }) }) }), select: () => ({ first: () => null }) })
          },
          {
            attr: k => k === 'href' ? 'onebook.php?novelid=4136456&chapterid=1' : '',
            text: () => 'dup',
            parent: () => null
          }
        ];
        return { size: () => items.length, get: i => items[i] };
      }
      return { size: () => 0, get: () => null };
    }
  };
  const ctx = {
    TextDecoder,
    load() {},
    C: {
      isUrl: () => false,
      page: p => parseInt(p || '1', 10) || 1,
      fix: u => u.startsWith('http') ? u : 'https://www.jjwxc.net/' + u.replace(/^\/+/, ''),
      next: (ok, p) => ok ? String(p + 1) : '',
      html(url) { seenUrls.push(url); return doc; }
    },
    X: { search() { throw new Error('should not call X.search'); } },
    Response: { success: (data, data2) => ({ code: 0, data, data2 }), error: m => ({ code: 1, m }) }
  };
  vm.runInNewContext([
    read(`../sources/${id}/src/config.js`),
    read(`../sources/${id}/src/search.js`)
  ].join('\n'), ctx);

  const r1 = ctx.execute('修仙', 1);
  assert.equal(seenUrls.at(-1), 'https://www.jjwxc.net/search.php?kw=%D0%DE%CF%C9&t=1', `${id} must GBK-encode 修仙`);
  assert.equal(r1.data.length, 1);
  assert.equal(r1.data[0].name, '穿越修仙界');
  assert.equal(r1.data[0].description, '测试作者');

  ctx.execute('总裁', 1);
  assert.equal(seenUrls.at(-1), 'https://www.jjwxc.net/search.php?kw=%D7%DC%B2%C3&t=1', `${id} must GBK-encode 总裁`);
}
console.log('JJWXC GBK search: OK');
