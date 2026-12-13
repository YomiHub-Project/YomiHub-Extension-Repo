load('config.js');
load('lib_common.js');
load('lib_generic.js');

function svtSlug(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[àáạảãâầấậẩẫăằắặẳẵ]/g, 'a')
    .replace(/[èéẹẻẽêềếệểễ]/g, 'e')
    .replace(/[ìíịỉĩ]/g, 'i')
    .replace(/[òóọỏõôồốộổỗơờớợởỡ]/g, 'o')
    .replace(/[ùúụủũưừứựửữ]/g, 'u')
    .replace(/[ỳýỵỷỹ]/g, 'y')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function execute(key, page) {
  var raw = String(key || '').trim();
  var slug = svtSlug(raw);
  if (!slug) return X.browse('/[trang/{p}/]', page);
  var res = X.browse('/search/' + slug + '/[trang/{p}/]', page);
  if (res && res.code === 0 && res.data && res.data.length) return res;
  var words = slug.split('-');
  if (words.length > 3) {
    res = X.browse('/search/' + words.slice(0, 3).join('-') + '/[trang/{p}/]', page);
    if (res && res.code === 0 && res.data && res.data.length) return res;
  }
  if (words.length > 2) {
    res = X.browse('/search/' + words.slice(0, 2).join('-') + '/[trang/{p}/]', page);
    if (res && res.code === 0 && res.data && res.data.length) return res;
  }
  return res;
}
