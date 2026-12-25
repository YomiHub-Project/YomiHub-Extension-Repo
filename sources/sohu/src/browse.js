load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(input, page) {
  var r = X.browse(input, page);
  if (r && r.code === 0 && (input === 'Mới cập nhật' || input === '/')) {
    r.data2 = '';
  }
  return r;
}
