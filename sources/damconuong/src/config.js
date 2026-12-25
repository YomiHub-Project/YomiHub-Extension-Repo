var BASE_URL = "https://damconuong.cafe";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
// 0.1.1 (04/12/2026): trang đổi giao diện (Tailwind/Alpine). Đọc cấu trúc bằng trình duyệt Cốc Cốc đã đăng nhập của chủ dự án.
// Danh sách/tìm kiếm công khai; trang truyện + chương trả 403 khi CHƯA đăng nhập → người dùng đăng nhập qua WebView của app
// (cookie dùng chung với trình tải của app); lib_common báo lỗi "ĐĂNG NHẬP" rõ ràng thay vì "HTTP 403".
var G = {
 "tabs": {
  "Mới cập nhật": "/tim-kiem?sort=-updated_at[&page={p}]",
  "Truyện mới": "/tim-kiem?sort=-created_at[&page={p}]",
  "Top ngày": "/tim-kiem?sort=-views_day[&page={p}]",
  "Top tuần": "/tim-kiem?sort=-views_week[&page={p}]",
  "Xem nhiều nhất": "/tim-kiem?sort=-views[&page={p}]"
 },
 "search": "/tim-kiem?filter%5Bname%5D={q}[&page={p}]",
 "genre": "a[href*='/the-loai/']",
 "genrePage": "/tim-kiem",
 "item": ".manga-vertical",
 "title": "h3 a || h3 || img@alt",
 "cover": "img.cover@img || img@img",
 "pageSize": 20,
 "d_title": "section.md-hero h1 || h1",
 "d_cover": "section.md-hero img@img || meta[property=og:image]@content",
 "d_status": "section.md-hero .md-badge-done, section.md-hero .md-badge-ongoing",
 "d_author": "section.md-hero a.md-chip[href*=tac-gia]",
 "d_genres": "section.md-hero a.md-chip[href*=the-loai]",
 "ch_list": "a.md-ch",
 "ch_name": ".md-ch-title",
 "ch_reverse": true,
 "pages": "img.chapter-img"
};
