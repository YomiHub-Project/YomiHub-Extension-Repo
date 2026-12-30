load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  if (C.isUrl(key)) return X.search(key, page);
  var res = X.search(key, page);
  if (res && res.code === 0 && res.data && res.data.length) return res;
  if (C.page(page) === 1) {
    var clean = String(key || '').replace(/[-–—:()\[\]]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (clean && clean !== key) {
      var r2 = X.search(clean, page);
      if (r2 && r2.code === 0 && r2.data && r2.data.length) return r2;
    }
    var words = (clean || String(key || '')).trim().split(/\s+/);
    if (words.length > 3) {
      var r3 = X.search(words.slice(0, 3).join(' '), page);
      if (r3 && r3.code === 0 && r3.data && r3.data.length) return r3;
    }
    if (words.length >= 2 && words[0].length >= 3) {
      var r4 = X.search(words[0], page);
      if (r4 && r4.code === 0 && r4.data && r4.data.length) return r4;
    }
  }
  return res;
}
