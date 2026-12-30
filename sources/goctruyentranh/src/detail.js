load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var res = X.detail(url);
  if (res && res.code === 0 && res.data && res.data.name) {
    res.data.name = String(res.data.name).replace(/\s*\[Tới Chương[^\]]*\]\s*-\s*Goc\s*Truyen\s*Tranh\s*$/i, '').replace(/\s*-\s*Goc\s*Truyen\s*Tranh\s*$/i, '').trim() || res.data.name;
  }
  return res;
}
