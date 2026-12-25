load('config.js');
function execute() {
  var list = [
    ["书库", "/l_c_0_0_0_0_{p}.html"],
    ["轻小说", "/l_c_101_0_0_0_{p}.html"],
    ["玄幻", "/l_c_102_0_0_0_{p}.html"],
    ["仙侠", "/l_c_105_0_0_0_{p}.html"],
    ["都市", "/l_c_106_0_0_0_{p}.html"],
    ["短篇", "/l_c_114_0_0_0_{p}.html"],
    ["同人", "/l_c_115_0_0_0_{p}.html"]
  ];
  return Response.success(list.map(function (x) {
    return { title: x[0], input: x[1], script: "browse.js" };
  }));
}
