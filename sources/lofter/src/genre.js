load('config.js');
function execute() {
  var list = [
    ["排行榜", "/paihang/[{p}.html]"],
    ["最新更新", "/zuixin/[{p}.html]"],
    ["完结小说", "/wanjie/[{p}.html]"],
    ["玄幻小说", "/xuanhuan/[{p}.html]"],
    ["仙侠小说", "/xianxia/[{p}.html]"],
    ["都市小说", "/dushi/[{p}.html]"],
    ["历史小说", "/lishi/[{p}.html]"],
    ["军事小说", "/junshi/[{p}.html]"],
    ["科幻小说", "/kehuan/[{p}.html]"],
    ["言情小说", "/yanqing/[{p}.html]"]
  ];
  return Response.success(list.map(function (x) {
    return { title: x[0], input: x[1], script: "browse.js" };
  }));
}
