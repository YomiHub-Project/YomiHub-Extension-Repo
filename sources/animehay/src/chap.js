load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');
// 0.1.6: đủ máy chủ: nhóm dịch khác của cùng tập và các kho phim công khai còn lại
function filmOf(slug) { return apiData('movie/' + slug).movie; }
function execute(url) { return Response.success(PUB.film('ahay_recent', 'AnimeHay', url)); }
