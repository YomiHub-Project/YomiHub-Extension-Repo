load('config.js');
load('lib_common.js');
function execute(input, page) {
  var out = [];
  if (input === 'recent') {
    SN.api('action=query&list=recentchanges&rcnamespace=0&rclimit=500&rctype=edit%7Cnew&rcprop=title').query.recentchanges.forEach(function (c) {
      var s = SN.series(c.title);
      if (!SN.skip.test(s) && out.indexOf(s) < 0) out.push(s);
    });
  } else if (String(input).indexOf('cat:') === 0) {
    SN.api('action=query&list=categorymembers&cmnamespace=0&cmlimit=500&cmtitle=' + encodeURIComponent('Category:' + input.slice(4))).query.categorymembers.forEach(function (m) {
      var s = SN.key(m.title);
      if (!SN.skip.test(s) && !SN.part.test(s)) out.push(s);
    });
  } else {
    SN.api('action=parse&page=Sonako_Light_Novel&prop=links').parse.links.forEach(function (l) {
      var t = SN.key(l.title);
      if (l.ns === 0 && l.exists !== false && !SN.skip.test(t) && !SN.part.test(t)) out.push(t);
    });
  }
  return SN.slice(out, page);
}
