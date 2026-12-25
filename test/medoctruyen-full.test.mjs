import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = p => fs.readFileSync(new URL(p, import.meta.url), 'utf8');

function makeEnv(fetchImpl) {
  const ctx = {
    load() {},
    sleep() {},
    fetch: fetchImpl,
    Html: { parse: () => { throw new Error('unexpected Html.parse'); } },
    Response: {
      success: (data, data2) => ({ code: 0, data, data2 }),
      error: message => ({ code: 1, message }),
    },
  };
  return ctx;
}

function loadSource(ctx, file) {
  vm.runInNewContext([
    read('../sources/medoctruyen/src/config.js'),
    read('../lib/lib_common.js'),
    read('../lib/lib_generic.js'),
    read('../sources/medoctruyen/src/' + file),
  ].join('\n'), ctx);
  return ctx;
}

// 1) browse: uses /api/stories (never homepage HTML/logo)
{
  const urls = [];
  const ctx = loadSource(makeEnv(url => {
    urls.push(String(url));
    return {
      ok: true,
      status: 200,
      json: () => ({
        data: [{ slug: 'truyen-a', title_translated: 'Truyện A', cover_url: 'https://cdn.example/a.jpg', author_translated: 'TG A' }],
        pagination: { total_pages: 3 },
      }),
    };
  }), 'browse.js');
  const r1 = ctx.execute('Mới cập nhật', 1);
  assert.equal(r1.code, 0);
  assert.equal(urls[0], 'https://medoctruyen.vn/api/stories?page=1&page_size=20');
  assert.equal(r1.data[0].name, 'Truyện A');
  assert.equal(r1.data[0].link, 'https://medoctruyen.vn/truyen-a');
  assert.equal(r1.data[0].cover, 'https://cdn.example/a.jpg');
  assert.equal(r1.data2, '2');
  const rMale = ctx.execute('Truyện nam', 2);
  assert.equal(urls[1], 'https://medoctruyen.vn/api/stories?page=2&page_size=20&audience=male');
  assert.equal(rMale.data2, '3');
}

// 2) genre: filters type === 'genre' and maps to /browse?genre=<slug>
{
  const ctx = loadSource(makeEnv(() => ({
    ok: true,
    status: 200,
    json: () => ({
      data: [
        { name: 'Huyền Huyễn', slug: 'huyen-huyen', type: 'genre' },
        { name: 'Tiên Hiệp', slug: 'tien-hiep', type: 'genre' },
        { name: 'Lãnh Đạm', slug: 'lanh-dam', type: 'personality' },
      ],
    }),
  })), 'genre.js');
  const r = ctx.execute();
  assert.equal(r.code, 0);
  assert.equal(r.data.length, 2);
  assert.equal(r.data[0].input, 'https://medoctruyen.vn/browse?genre=huyen-huyen');
  assert.equal(r.data[0].script, 'search.js');
}

// 3) search: handles both query and genre URL
{
  const urls = [];
  const ctx = loadSource(makeEnv(url => {
    urls.push(String(url));
    return {
      ok: true,
      status: 200,
      json: () => ({
        data: [{ slug: 'tien-nhan', title_translated: 'Tiên Nhân', cover_url: 'https://cdn.example/t.jpg', author_translated: 'TG' }],
        pagination: { total_pages: 1 },
      }),
    };
  }), 'search.js');
  const rUrl = ctx.execute('https://medoctruyen.vn/browse?genre=tien-hiep', 1);
  assert.equal(rUrl.code, 0);
  assert.equal(urls[0], 'https://medoctruyen.vn/api/stories?genre=tien-hiep&page=1&page_size=20');
  assert.equal(rUrl.data[0].name, 'Tiên Nhân');
}

// 4) detail: uses /api/stories/by-slug/{slug}
{
  const urls = [];
  const ctx = loadSource(makeEnv(url => {
    urls.push(String(url));
    return {
      ok: true,
      status: 200,
      json: () => ({
        data: {
          id: 'STORY1',
          slug: 'nhat-pham',
          title_translated: 'Nhất Phẩm',
          author_translated: 'Tam Giới',
          cover_url: 'https://cdn.example/np.jpg',
          description: 'Dòng 1\nDòng 2',
          completed_at: null,
          latest_chapter_number: 440,
          genres: [{ name: 'Cổ Đại', slug: 'co-dai' }],
        },
      }),
    };
  }), 'detail.js');
  const r = ctx.execute('https://medoctruyen.vn/nhat-pham');
  assert.equal(r.code, 0);
  assert.equal(urls[0], 'https://medoctruyen.vn/api/stories/by-slug/nhat-pham');
  assert.equal(r.data.name, 'Nhất Phẩm');
  assert.equal(r.data.author, 'Tam Giới');
  assert.equal(r.data.ongoing, true);
  assert.equal(r.data.genres.length, 1);
  assert.match(r.data.description, /<p>Dòng 1<\/p>/);
}

// 5) toc: paginates all pages and marks locked VIP chapters
{
  const urls = [];
  const ctx = loadSource(makeEnv(url => {
    const u = String(url);
    urls.push(u);
    if (u.includes('/by-slug/')) {
      return { ok: true, status: 200, json: () => ({ data: { id: 'SID123', slug: 'truyen-a' } }) };
    }
    if (u.includes('page=1')) {
      return {
        ok: true,
        status: 200,
        json: () => ({
          data: [
            { id: 101, chapter_number: 1, title: 'Mở đầu', is_vip: false, is_free: true },
            { id: 102, chapter_number: 2, title: 'Tiếp theo', is_vip: true, is_free: false },
          ],
          pagination: { total_pages: 2 },
        }),
      };
    }
    return {
      ok: true,
      status: 200,
      json: () => ({
        data: [{ id: 103, chapter_number: 3, title: 'Kết', is_vip: false, is_free: true }],
        pagination: { total_pages: 2 },
      }),
    };
  }), 'toc.js');
  const r = ctx.execute('https://medoctruyen.vn/truyen-a');
  assert.equal(r.code, 0);
  assert.equal(r.data.length, 3);
  assert.equal(r.data[0].name, 'Chương 1: Mở đầu');
  assert.equal(r.data[0].pay, false);
  assert.match(r.data[1].name, /🔒$/);
  assert.equal(r.data[1].pay, true);
  assert.equal(r.data[2].url, 'https://medoctruyen.vn/truyen-a/chuong-3?sid=SID123&cid=103');
  assert.equal(urls.length, 3);
}

// 6) chap: API fallback, 429 rate-limit message, and locked chapter error
{
  const emptyHtml = { size: () => 0 };
  const makeDoc = () => ({ select: () => ({ ...emptyHtml, first: () => null }) });

  let mode = 'ok';
  const ctx = loadSource(makeEnv(url => {
    const u = String(url);
    if (!u.includes('/api/')) return { ok: true, status: 200, html: makeDoc };
    if (mode === '429') return { ok: false, status: 429 };
    if (mode === 'locked') return { ok: true, status: 200, json: () => ({ data: { is_locked: true, lock_reason: 'vip', content: '' } }) };
    return { ok: true, status: 200, json: () => ({ data: { chapter_number: 1, title: 'Đầu', is_locked: false, content: 'Đoạn một.\n\nĐoạn hai.' } }) };
  }), 'chap.js');

  const ok = ctx.execute('https://medoctruyen.vn/truyen-a/chuong-1?sid=S1&cid=C1');
  assert.equal(ok.code, 0);
  assert.match(ok.data, /<p>Đoạn một\.<\/p>/);
  assert.match(ok.data, /<p>Đoạn hai\.<\/p>/);

  mode = '429';
  const rl = ctx.execute('https://medoctruyen.vn/truyen-a/chuong-1?sid=S1&cid=C1');
  assert.equal(rl.code, 1);
  assert.match(rl.message, /429/);

  mode = 'locked';
  const lk = ctx.execute('https://medoctruyen.vn/truyen-a/chuong-1?sid=S1&cid=C1');
  assert.equal(lk.code, 1);
  assert.match(lk.message, /khoá/);
}

console.log('Mê Đọc Truyện full regression test: OK');
