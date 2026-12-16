load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  var result = X.search(key, page);
  if (result && Array.isArray(result.data)) {
    result.data.forEach(function (item) {
      item.link = item.link.replace(
        /^(https?:\/\/ncode\.syosetu\.com)\/novelview\/infotop\/ncode\/(n\d+[a-z]+)\/?$/i,
        '$1/$2/'
      );
    });
  }
  return result;
}
