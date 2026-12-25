load('config.js');
function execute() {
  var list = [
    ["玄幻", "/list/1-{p}.html"],
    ["修真", "/list/2-{p}.html"],
    ["言情", "/list/3-{p}.html"],
    ["武侠", "/list/4-{p}.html"],
    ["都市", "/list/5-{p}.html"],
    ["科幻", "/list/6-{p}.html"],
    ["网游", "/list/7-{p}.html"],
    ["恐怖", "/list/8-{p}.html"],
    ["耽美", "/list/9-{p}.html"],
    ["历史", "/list/10-{p}.html"],
    ["高辣", "/list/11-{p}.html"],
    ["同人", "/list/12-{p}.html"],
    ["腹黑", "/list/13-{p}.html"],
    ["种田", "/list/14-{p}.html"],
    ["高干", "/list/15-{p}.html"],
    ["其他", "/list/16-{p}.html"],
    ["百合", "/list/17-{p}.html"]
  ];
  return Response.success(list.map(function (x) {
    return { title: x[0], input: x[1], script: "browse.js" };
  }));
}
