load('config.js');
function execute() {
  var list = [
    ["最新更新", "/booklists/update/[{p}.html]"],
    ["熱門排行", "/booklists/rank/[{p}.html]"],
    ["新書入庫", "/booklists/newrelease/[{p}.html]"],
    ["全本小說", "/booklists/finish/[{p}.html]"],
    ["仙俠武俠", "/booklists/2/[{p}.html]"],
    ["玄幻奇幻", "/booklists/8/[{p}.html]"],
    ["都市言情", "/booklists/3/[{p}.html]"],
    ["穿越重生", "/booklists/4/[{p}.html]"],
    ["魔法異界", "/booklists/1/[{p}.html]"],
    ["游戲競技", "/booklists/6/[{p}.html]"],
    ["懸疑靈異", "/booklists/5/[{p}.html]"],
    ["日輕小說", "/booklists/9/[{p}.html]"],
    ["動漫同人", "/booklists/14/[{p}.html]"],
    ["軍事紀實", "/booklists/10/[{p}.html]"],
    ["歷史名著", "/booklists/11/[{p}.html]"]
  ];
  return Response.success(list.map(function (x) {
    return { title: x[0], input: x[1], script: "browse.js" };
  }));
}
