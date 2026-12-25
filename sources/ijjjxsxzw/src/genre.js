load('config.js');
function execute() {
  var list = [
    ["穿越小说", "/txt/chuanyue/[index_{p}.html]"],
    ["重生小说", "/txt/chongshengxiaoshuo/[index_{p}.html]"],
    ["古代架空", "/txt/lsjs/[index_{p}.html]"],
    ["现代言情", "/txt/young/[index_{p}.html]"],
    ["总裁豪门", "/txt/qinggan/[index_{p}.html]"],
    ["仙侠幻想", "/txt/wuxia/[index_{p}.html]"],
    ["同人衍生", "/txt/tongrenxiaoshuo/[index_{p}.html]"],
    ["无限流", "/txt/wuxianliu/[index_{p}.html]"],
    ["耽于纯美", "/txt/dmtr/[index_{p}.html]"],
    ["GL百合", "/txt/glbh/[index_{p}.html]"],
    ["玄幻魔法", "/txt/xuanhuan/[index_{p}.html]"],
    ["都市异能", "/txt/dushi/[index_{p}.html]"],
    ["历史军事", "/txt/tiexue/[index_{p}.html]"],
    ["网游小说", "/txt/juben/[index_{p}.html]"],
    ["惊悚悬疑", "/txt/kongbu/[index_{p}.html]"],
    ["文学名著", "/txt/gdmz/[index_{p}.html]"]
  ];
  return Response.success(list.map(function (x) {
    return { title: x[0], input: x[1], script: "browse.js" };
  }));
}
