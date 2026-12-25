load('config.js');
load('lib_common.js');
// chapter pages are named freely ("Akuma Koujo 1-01", "Campione SS 1"): same first word as the series plus a number
var NUMBERED = /\d|minh_?h[oọ]a|mở_?đầu|lời_|ngoại_|phụ_/i;
var INFO = /Quy_chuẩn|Đăng_k[ýí]|Registration|cập_nhật|Updates?$|Poll$|nhân_vật|Thuật_ngữ/i;
function execute(url) {
  var r = SN.parse(url, 'text'), title = SN.key(r.title), list = [], seen = {}, volume = '', word = title.toLowerCase().split(/[^0-9a-zà-ỹđ]+/)[0];
  var doc = Html.parse(r.text, BASE_URL);
  doc.select('.navbox, .toc').remove();
  var els = doc.select('h2, h3, h4, a[href]');
  for (var i = 0; i < els.size(); i++) {
    var e = els.get(i), href = e.attr('href');
    if (!href) { volume = e.text().replace(/\[.*?\]/g, '').trim(); continue; }
    if (!/^(?:https?:\/\/sonako\.fandom\.com)?\/(?:vi\/)?wiki\//.test(href) || /redlink=1|action=/.test(href)) continue;
    var t = SN.title(href), name = e.text().trim();
    if (!name || seen[t] || t === title || SN.skip.test(t)) continue;
    if (INFO.test(t) || !(SN.part.test(t) || (t.toLowerCase().indexOf(word) === 0 && NUMBERED.test(t.slice(word.length))))) continue;
    seen[t] = 1;
    list.push({ name: volume ? volume + ' – ' + name : name, url: SN.link(t), host: BASE_URL });
  }
  return Response.success(list);
}
