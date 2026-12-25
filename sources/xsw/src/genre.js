load('config.js');
function execute() {
  var list = [
    ["玄幻", "/library/4ZyXBmkpBKE0CZre8xpWft[/{p}].html"],
    ["都市", "/library/2gr4z5Jz9ZNM1NLXrJORkN[/{p}].html"],
    ["遊戲", "/library/4vINQfiwMRl0Kl1fB3ihZt[/{p}].html"],
    ["歷史", "/library/9WnLjlGrA2WzBYwdH9nRx[/{p}].html"],
    ["奇幻", "/library/1MlyhP24PsZBlLfJDFqoqA[/{p}].html"],
    ["體育", "/library/1RgQeN9n69lr7osC8JqSbo[/{p}].html"],
    ["言情", "/library/UmyEUPcEoKK6p2oAcoUSC[/{p}].html"],
    ["諸天無限", "/library/3QhTcsMkxFzF1YDLzO48oc[/{p}].html"],
    ["科幻", "/library/7dG222CnytPNTX5EtjGxCC[/{p}].html"],
    ["輕小說", "/library/1nENalPqLsPaObjhtw3Gpf[/{p}].html"],
    ["仙俠", "/library/1atwJtoBJ6G7Jyb6FDlPtT[/{p}].html"],
    ["穿越", "/library/24S6D6q7GI2NbHaHpWfWdO[/{p}].html"],
    ["懸疑", "/library/4bAvYg9ZmMQ9CuvQqPVcG8[/{p}].html"],
    ["重生", "/library/1Ce9LrTxPyHhrQ2gW2F52y[/{p}].html"],
    ["軍事", "/library/5lIKnscgjyDeHoxgM85ygm[/{p}].html"],
    ["人氣榜", "/ranking/hits[/{p}].html"],
    ["全本", "/full[/{p}].html"]
  ];
  return Response.success(list.map(function (x) {
    return { title: x[0], input: x[1], script: "browse.js" };
  }));
}
