load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var r = X.detail(url);
  if (r && r.data && !r.data.author) {
    var doc = C.html(url, G.req);
    var txt = String(doc.text() || '').replace(/\u00a0/g, ' ');
    var m = /作\s*者[：:]\s*([^\s|\/]{1,24})/.exec(txt);
    if (m) r.data.author = m[1].trim();
  }
  return r;
}
