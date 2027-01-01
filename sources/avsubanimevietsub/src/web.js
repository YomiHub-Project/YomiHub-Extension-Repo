// 0.1.7.1: trang thật của phim và của từng tập trên AnimeVietsub. Phim lấy từ kho công khai (kho JSON, NguonC) không có địa chỉ trên trang, nên
// nút WebView từng mở trang 404. Cần lib_public.js và config.js.
function searchWord(name) {
  return encodeURIComponent(PUB.query(name || '').replace(/[^0-9A-Za-z\u00c0-\u1ef9]+/g, ' ').trim().split(' ').slice(0, 6).join('+')).replace(/%2B/g, '+');
}
function searchPage(names) {
  var q = searchWord(names[0]) || searchWord(names[1]);
  return q ? BASE_URL + '/tim-kiem/' + q + '/' : '';
}
// Chạy trong WebView của ứng dụng, trên chính trang AnimeVietsub: tìm theo các tên; đúng một phim khớp thì đọc luôn danh sách tập, để chỉ mở
// trang một lần. Trang đòi xác minh thì không trả gì; người dùng tự xác minh khi bấm WebView.
var PAGES_JS = "if(window.__yhp)return;window.__yhp=1;var Q=QQ,F=FF;function P(u){return fetch(u,{credentials:'include'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){return new DOMParser().parseFromString(t,'text/html')})}" +
  "function A(a){return String(a.getAttribute('href')||'').replace(/^https?:\\/\\/[^\\/]+/,'').replace(/[?#].*$/,'')}" +
  "function E(f,l){return P(f+'/xem-phim.html').then(function(d){var e=[];d.querySelectorAll('a[data-hash]').forEach(function(a){e.push([a.textContent.trim(),A(a)])});done(JSON.stringify({l:l,f:f,e:e}))})}" +
  "(F?E(F,[]):Promise.all(Q.map(function(q){return P('/tim-kiem/'+q+'/')})).then(function(ds){var l=[],s={};ds.forEach(function(d){d.querySelectorAll('.TPostMv').forEach(function(x){var a=x.querySelector('a[href*=\"/phim/\"]'),t=x.querySelector('.Title');if(!a||s[A(a)])return;s[A(a)]=1;l.push([(t||a).textContent.trim(),A(a)])})});" +
  "return l.length===1?E(l[0][1].replace(/\\/$/,''),l):done(JSON.stringify({l:l,f:'',e:[]}))}))['catch'](function(){window.__yhp=0});";
function webPages(words, film) {
  if (G.noweb) return null;
  var t = '';
  try { t = fetch(BASE_URL + '/', { webEval: PAGES_JS.replace('QQ', JSON.stringify(words)).replace('FF', JSON.stringify(film || '')), webTime: 12 }).text(); } catch (e) {}
  if (!t) { G.noweb = 1; return null; }
  try { return JSON.parse(t); } catch (e) { return null; }
}
function sitePath(x) { return String(x || '').replace(/\/$/, ''); }
// phim trong danh sách [tên, đường dẫn] khớp cả tên lẫn mùa; '' khi không có hoặc không chắc chắn
function pickFilm(k, l) {
  l = l.filter(function (x) { return isSite(x[1] + '/'); });
  function hit(cut) { return l.filter(function (x) { return PUB.same(k, { name: cut ? x[0].split(/\s*:\s/)[0] : x[0], origin_name: '' }, '') === k.season; }); }
  // "Kyouran Reijou Nia Liston: Byoujaku Reijou ni…": trang ghi cả phụ đề, chỉ nhận khi không có phim nào trùng cả tên
  var all = hit(0), one = all.length ? all : hit(1);
  // 0.1.7.2: AniList "Mahou Tsukai", trang "Mahoutsukai": cùng tên, chỉ khác chỗ cách chữ. Mùa vẫn phải đúng
  if (!one.length) {
    var tight = {}, key;
    for (key in k.map) if (key.slice(-1) !== '|' && PUB.base(key).length > 7) tight[PUB.base(key).replace(/ /g, '')] = 1;
    one = l.filter(function (x) { var y = PUB.norm(x[0]); return tight[PUB.base(y).replace(/ /g, '')] && PUB.season(y) === k.season; });
  }
  return one.length === 1 ? sitePath(one[0][1]) : '';
}
// "Ma Pháp Sư Thuộc Tính Nước (Mizu Zokusei no Mahoutsukai)": tên trong ngoặc là tên của phim, trang dùng chính tên này
function bracketNames(names) {
  var out = [];
  names.forEach(function (n) {
    var m = /^\s*\S.*?\(([^()]{8,})\)\s*$/.exec(String(n || '')), x = m ? m[1].trim() : '', y = PUB.norm(x);
    if (x && y.length > 7 && y.indexOf(' ') > 0 && !/^s\d+\b|\b(?:phan|mua|season|part|tap|movie|ova|live action|ban dien anh|uncensored|khong che)\b/.test(y)) out.push(x);
  });
  return out;
}
// { film: '/phim/…-a123', map: { số tập: '/tap-01-456.html' }, names }. no = tập đang cần (bỏ trống: cả danh sách, khi mở phim), count = số tập
// ứng dụng đang có. Nhớ lại nên mỗi phim chỉ hỏi trang một lần, và hỏi lại khi có tập mới. Trang không trả lời thì 30 phút sau mới hỏi lại.
function sitePages(id, names, no, count) {
  var out = { film: '', map: {}, names: names }, key = 'avs_web_' + id, saved = [], n = 0, now = Date.now(), r0 = '', i, j, r, e = null, l = [];
  try { saved = String(localStorage.getItem(key) || '').split('\n'); } catch (x) {}
  if (/^\/phim\//.test(saved[0])) {
    out.film = saved[0];
    for (i = 1; i < saved.length; i++) { var kv = saved[i].split(' '); if (kv[1] && !out.map[kv[0]]) { out.map[kv[0]] = kv[1]; n++; } }
  }
  if (n && (no === undefined ? n >= (count || 0) : out.map[no])) return out;
  try { r = +localStorage.getItem(key + '_t') || 0; } catch (x) { r = 0; }
  try { r0 = String(localStorage.getItem(key + '_n') || ''); } catch (x) {}
  if (r0) out.names = [r0].concat(names); // tên Nhật đã tìm được lần trước, cho trang tìm kiếm
  if (r > now - 1800000 && r <= now) return out;
  try {
    var own = bracketNames(names), k = PUB.keys(names.concat(own)), ask = [];
    if (!out.film) {
      // kho JSON ghi tên Việt và tên Anh, trang ghi tên Nhật (romaji): lấy tên Nhật ở AniList, hỏi tên Nhật trước
      var al = PUB.aliases(k, 0).names.filter(function (x) { return !k.map[PUB.norm(x)] && PUB.norm(x).length > 2 && /^[\x20-\x7e\u00c0-\u1ef9]+$/.test(x); }).slice(0, 2);
      for (j = 0; j < al.length; j++) { k.map[PUB.norm(al[j])] = 1; PUB.learn(k, al[j], PUB.norm(al[j])); }
      al = own.concat(al);
      ask = al.concat(k.ask.slice(0, 2));
      if (al.length) { out.names = al.slice(0, 1).concat(names); localStorage.setItem(key + '_n', al[0]); }
    }
    var words = ask.map(searchWord).filter(function (w, i, a) { return w.length > 2 && a.indexOf(w) === i; }).slice(0, 4);
    // ứng dụng vào thẳng được trang (tên miền tuỳ chỉnh, mạng không bị chặn)
    try {
      for (i = 0; i < words.length && !out.film; i++) out.film = pickFilm(k, siteItems(siteDoc('/tim-kiem/' + words[i] + '/')).map(function (x) { return [x.name, pathOf(x.link)]; }));
      if (out.film) e = pageEps(out.film);
    } catch (x) { e = null; }
    if (!e || !e.length) {
      var w = webPages(words, out.film);
      if (w) {
        if (!out.film) out.film = pickFilm(k, w.l || []);
        if (out.film && sitePath(w.f) !== out.film) w = webPages([], out.film);
        e = (w && w.e) || [];
      }
    }
    for (j = 0, l = [out.film]; out.film && e && j < e.length; j++) {
      var num = PUB.ep(e[j][0]);
      if (e[j][1].indexOf(out.film + '/') !== 0) continue;
      var rest = e[j][1].slice(out.film.length);
      if (l.length < 400) l.push(num + ' ' + rest);
      if (!out.map[num]) out.map[num] = rest;
    }
    if (l.length > 1) localStorage.setItem(key, l.join('\n'));
    // chưa đủ (trang không trả lời, hoặc trang cũng chưa có tập đó): nghỉ một lúc rồi mới hỏi lại
    if (l.length < 2 || (no === undefined ? l.length - 1 < (count || 0) : !out.map[no])) localStorage.setItem(key + '_t', String(now));
  } catch (x) {}
  return out;
}
// Tập lấy thêm từ NguonC mang mã phim của NguonC: dùng lại trang đã tìm được cho mã của kho chính, nếu không tập đó mở trang tìm kiếm
// (gặp thật 01/01/2027 với "Seitokai ni mo Ana wa Aru!" tập 12).
function sameFilm(from, to) {
  try {
    ['', '_n', '_t'].forEach(function (x) { var v = localStorage.getItem('avs_web_' + from + x); if (v) localStorage.setItem('avs_web_' + to + x, String(v)); });
  } catch (e) {}
}
function pageEps(film) {
  var els = siteDoc(film + '/xem-phim.html').select('a[data-hash]'), out = [];
  for (var j = 0; j < els.size(); j++) out.push([String(els.get(j).text() || ''), pathOf(els.get(j).attr('href'))]);
  return out;
}
// địa chỉ cho nút WebView: đúng trang phim / đúng trang tập; biết phim mà chưa biết tập → trang xem của phim; chưa biết phim → trang tìm kiếm
function filmWeb(w) { return w.film ? BASE_URL + w.film + '/' : searchPage(w.names); }
function epWeb(w, name) {
  var at = w.film && w.map[PUB.ep(String(name).replace(/^\[[^\]]*\]\s*/, ''))];
  return at ? BASE_URL + w.film + at : w.film ? BASE_URL + w.film + '/xem-phim.html' : searchPage(w.names);
}
