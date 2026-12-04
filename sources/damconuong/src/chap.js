load('config.js');
load('lib_common.js');
load('lib_generic.js');
// 0.1.1: thành viên đã đăng nhập nhận ảnh thường (img.chapter-img); khách nhận 403 "Yêu cầu đăng nhập" hoặc ảnh bị xáo
// thành dải ghép trên canvas (ReaderScramble). Tiện ích không giải xáo trộn → báo người dùng đăng nhập trong WebView của app
// (cookie WebView dùng chung với trình tải của Aniyomi/Nekoyomi/Mangayomi/YomiHub/vBook).
function execute(url) {
    var r = C.get(url, G.req);
    var t = (r && r.text()) || '';
    if (!/<img[^>]+chapter-img/i.test(t)) {
        return Response.error('ĐĂNG NHẬP: Dâm Cô Nương chỉ hiện ảnh chương cho thành viên. Mở nguồn bằng WebView trong ứng dụng, đăng nhập tài khoản của bạn rồi tải lại.');
    }
    return X.pages(url);
}
