load('config.js');
load('dm.js');
function execute() {
  var t = [['Thịnh hành', 'sort=trending'], ['Tiếng Việt', 'sort=trending&languages=vi'], ['Mới nhất', 'sort=recent'], ['Âm nhạc', 'channel=music&sort=visited-week'], ['Tin tức', 'channel=news&sort=visited-week'], ['Thể thao', 'channel=sport&sort=visited-week'], ['Trò chơi', 'channel=videogames&sort=visited-week']];
  return Response.success(t.map(function (x) { return { title: x[0], input: x[1], script: 'gen.js' }; }));
}
