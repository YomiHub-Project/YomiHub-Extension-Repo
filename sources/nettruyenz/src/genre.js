load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute() {
  var result = X.genre(), seen = {};
  result.data = result.data.filter(function (genre) {
    if (seen[genre.input]) return false;
    seen[genre.input] = true;
    return true;
  });
  return result;
}
