load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  var res = X.search(key, page);
  if (res && res.code === 0 && res.data && !C.isUrl(key)) {
    res.data = res.data.filter(function (it) {
      return it && it.link && !/\?post_type=truyen&p=\d+/i.test(String(it.link));
    });
  }
  return res;
}
