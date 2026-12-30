load('config.js');
function execute() {
  return Response.success([
    { title: "精品短篇", input: BASE_URL + "/library?cid=3&sid=0", script: "search.js" },
    { title: "網絡熱文", input: BASE_URL + "/library?cid=38&sid=0", script: "search.js" },
    { title: "會員短篇", input: BASE_URL + "/library?cid=89&sid=0", script: "search.js" },
    { title: "耽美短篇", input: BASE_URL + "/library?cid=2&sid=0", script: "search.js" }
  ]);
}
