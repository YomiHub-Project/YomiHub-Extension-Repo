load('crypto.js');
load('config.js');
load('lib_common.js');
load('lib_generic.js');

function decryptGated(raw, pageUrl) {
  var m = /var\s+InitMangaEncryptedChapter\s*=\s*(\{[^}]+\})/.exec(raw);
  if (!m) return '';
  var o;
  try { o = JSON.parse(m[1]); } catch (e) { return ''; }
  if (!o || !o.ciphertext) return '';
  if (o.mode !== 'gated') return X.initManga(raw);
  var restMatch = /var\s+InitMangaData\s*=\s*\{[^}]*"restUrl"\s*:\s*"([^"]+)"/.exec(raw);
  var nonceMatch = /var\s+InitMangaData\s*=\s*\{[^}]*"nonce"\s*:\s*"([^"]+)"/.exec(raw);
  var restUrl = restMatch ? restMatch[1].replace(/\\\//g, '/') : (BASE_URL + '/wp-json/initmanga/v1');
  var headers = {
    'Content-Type': 'application/json',
    'Referer': pageUrl,
    'Origin': BASE_URL
  };
  if (nonceMatch && nonceMatch[1]) headers['X-WP-Nonce'] = nonceMatch[1];
  var kr = fetch(restUrl + '/chapter-key', {
    method: 'POST',
    headers: headers,
    body: JSON.stringify({
      chapter_id: o.cid,
      epoch: o.e,
      grant: o.g,
      verdict: 'pass',
      score: 0,
      codes: [],
      challenge_token: ''
    })
  });
  if (!kr || !kr.ok) return '';
  var kj;
  try { kj = kr.json(); } catch (e) { return ''; }
  if (!kj || !kj.key) return '';
  try {
    return CryptoJS.AES.decrypt(
      { ciphertext: CryptoJS.enc.Base64.parse(o.ciphertext) },
      CryptoJS.enc.Hex.parse(kj.key),
      { iv: CryptoJS.enc.Hex.parse(o.iv), mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 }
    ).toString(CryptoJS.enc.Utf8);
  } catch (e) {
    return '';
  }
}

function execute(url) {
  var r = C.check(C.get(url, G.req), url);
  var bb = r.text() || '';
  var dec = decryptGated(bb, url);
  if (dec) {
    var doc = Html.parse('<div id="imc-dec">' + dec + '</div>', url);
    var out = [];
    var cv = doc.select('#imc-dec canvas[data-enc]');
    for (var ci = 0; ci < cv.size(); ci++) {
      var cu = CryptoJS.enc.Latin1.stringify(CryptoJS.enc.Base64.parse(cv.get(ci).attr('data-enc'))).split('').reverse().join('');
      if (cu && !(C.isAdBannerImg && C.isAdBannerImg(cu)) && out.indexOf(cu) < 0) out.push(cu);
    }
    var imgs = doc.select('#imc-dec img');
    for (var i = 0; i < imgs.size(); i++) {
      var s = C.img(imgs.get(i));
      if (s && !(C.isAdBannerImg && C.isAdBannerImg(s)) && out.indexOf(s) < 0) out.push(s);
    }
    if (out.length) return Response.success(out);
  }
  return X.pages(url);
}
