load('config.js');
function execute() {
  var list = [
    ["SFW", "/reels/sfw"],
    ["Blowjob", "/reels/blowjob"],
    ["MILF", "/reels/milf"],
    ["POV", "/reels/pov"],
    ["Teen 18+", "/reels/teen-18"],
    ["Anal", "/reels/anal"],
    ["Lesbian", "/reels/lesbian"],
    ["Big Cock", "/reels/big-cock"],
    ["Amateur", "/reels/amateur"],
    ["Big Boobs", "/reels/big-boobs"],
    ["Deepthroat", "/reels/deepthroat"],
    ["Petite", "/reels/petite"],
    ["Small Boobs", "/reels/small-boobs"],
    ["OnlyFans Models", "/reels/onlyfans"],
    ["Tit Fucking", "/reels/tit-fucking"],
    ["Pornstar", "/reels/pornstar"]
  ];
  return Response.success(list.map(function (g) {
    return { title: g[0], input: BASE_URL + g[1], script: "search.js" };
  }));
}
