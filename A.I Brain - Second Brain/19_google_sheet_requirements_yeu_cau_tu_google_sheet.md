# Yêu cầu trong bảng tính "Project Extension Repo"

Nội dung cả 5 trang của bảng tính, đọc ngày 01/01/2027. Mục đích: phiên sau biết chủ dự án muốn gì mà không phải đọc lại từ đầu.

**Cách dùng**
- Bảng tính là bản gốc và có thể đã đổi. Khi bắt đầu một bản mới, mở lại bảng tính, so với tệp này, ghi dòng mới hoặc dòng đổi vào đây kèm ngày.
- Cột "Tình trạng" lấy từ lần rà của bản 0.1.7 (bảng ở `TECHNICAL_UPDATE_NOTES.md`, phần 0.1.7). "Đạt" là đã thử ở bản đó, không có nghĩa là đúng với mọi trang và mọi máy.
- Không ghi liên kết của bảng tính hay tài khoản vào kho công khai. Cần liên kết thì hỏi chủ dự án.

## 1. Danh sách trang
| Trang | Nội dung | Ở mục |
|---|---|---|
| Feature Check | Một dòng: kiểm tra các mục trong trang Update rồi làm theo | 2 |
| Update | 21 yêu cầu (dòng 2–22) | 2 |
| Extension Repo Main | Danh sách nguồn: tên, địa chỉ, ngôn ngữ, 18+, Short Video | 3 |
| Tham Khảo | Tiện ích vBook của cộng đồng để tham khảo: loại, 18+, liên kết GitHub và tệp zip | 4 |
| Filter Extension | Bố cục bộ lọc | 5 |

## 2. Update: 21 yêu cầu
Số là số dòng của bảng tính ngày 01/01/2027.

| Dòng | Yêu cầu | Tình trạng |
|---|---|---|
| 2 | Một kho tiện ích dùng được cho Aniyomi, Nekoyomi, Mangayomi, YomiHub, LNReader, IReader, vBook, LeechText; cài đặt chính lấy từ Extension Repo Main; có liên kết kho cho từng ứng dụng | Đạt. IReader và LeechText chưa thử trên máy |
| 3 | Tối ưu và đưa mã của DevTools Project, Tampermonkey Project, Video Downloader, Tiyo vào dự án | Có trong mã (chặn quảng cáo, dò luồng, bộ lọc); chưa đối chiếu lại ở 0.1.7 |
| 4 | Tiện ích Truyện tranh, Phim, Tiểu thuyết chỉ hiện ở đúng mục của mình; hiện ở mục khác là lỗi | Đạt (`category-check`) |
| 5 | Sửa tìm kiếm của Phim và Truyện tranh, nhất là AVSub và TruyenQQ | Đạt |
| 6 | Phim, nhất là Anime47 và AVSub, phải nhận đủ tập và tải được video | Một phần: Anime47 cần đăng nhập; tập chỉ có trên trang web không tải được |
| 7 | AVSub: phân tích luồng của DU, DU #2, HDX(ADS) và máy chủ khác, đưa vào trình phát của tiện ích | Một phần: luồng có mã theo từng đoạn, không lấy ra. YomiHub xem qua máy chủ "(web)" |
| 8 | Cập nhật các cài đặt mới được đẩy lên GitHub | Việc lặp lại mỗi bản |
| 9 | Nguồn đánh dấu Short Video phải chạy với mục Short Video của YomiHub; nguồn nhiều tên miền phải hỗ trợ và đổi được giữa tất cả | Đạt (11 nguồn Short Video) |
| 10 | Đưa Resume A Video vào nguồn Phim: xem tiếp đúng chỗ đã thoát | Đạt |
| 11 | Cài đặt đổi tên miền trong tiện ích | Đạt |
| 12 | Đưa mã TikTok & Douyin Project vào hai nguồn TikTok, Douyin | Một phần: tìm kiếm TikTok bị Cloudflare chặn; Douyin cần máy chủ riêng của người dùng |
| 13 | Đưa mã Get Video URL & Download Video Project vào nguồn Phim | Một phần: luồng mã hoá hoặc có chữ ký không lấy |
| 14 | Logo của từng trang làm logo tiện ích, phân biệt được trên mọi ứng dụng | Đạt |
| 15 | Mọi tiện ích có đủ bộ lọc như trang Filter Extension | Đạt, có giới hạn ở trang không hỗ trợ lọc |
| 16 | Nguồn Phim phải nhận đủ luồng và máy chủ của từng tập | Một phần |
| 17 | Phát WebView ngay trong trình phát của ứng dụng, giao diện và cài đặt giống hệt trình phát có sẵn; video tải xuống được; dùng cách lấy video của Picture-in-Picture; chặn quảng cáo bằng AdBlock, uBlock Origin, uBlock, Tampermonkey | Phần của ứng dụng: YomiHub 0.7.6 đã có trình phát web và tự đổi hai chiều |
| 18 | Khi mở video WebView, chỉ hiện vòng xoay của trình phát; video sẵn sàng mới hiện | Phần của ứng dụng: có trong YomiHub 0.7.6 |
| 19 | Mọi video phim phát bằng trình phát có sẵn, không qua web hay WebView | Không làm được hết: trang mã hoá, chữ ký, đăng nhập hoặc Cloudflare thì không vượt |
| 20 | Biểu tượng theo ảnh YomiHub Extensions trong kho Yomi-Logo | Đạt cho ảnh của kho; từng nguồn giữ logo riêng theo dòng 14 |
| 21 | README theo mẫu Standard của The Documentation Compendium | Đạt |
| 22 | Hoàn thiện việc dở của bản trước | Việc lặp lại mỗi bản, xem mục D của tệp 11 |

Dự án được nêu ở dòng 17 để tham khảo: Aidoku, Anikku, Aniyomi, Kotatsu, Miyomi, Mangayomi, MiHon, MiHon Proxy Server, Nekoyomi, Tachimanga, Zenbu, LNReader, vBook, IReader, Tachiyomi, LeechText, Yomikiru, Yomihon, Zenshin, Nyora, Nuvio, Houdoku, Tiyo, Akat, Video Short Scroll, DevTools, Widget, VLC, Webview Video Player, AdBlock, uBlock Origin, Chromium, Firefox.

Dòng 17 và 19 kéo về hai phía (phát WebView trong trình phát, và không dùng WebView). Cách đang làm: luồng có sẵn đứng trước, máy chủ "(web)" đứng cuối, hỏng thì tự đổi.

## 3. Extension Repo Main
- Ba phần: Phim, Truyện tranh, Tiểu thuyết. Một nguồn có thể chiếm nhiều dòng; dòng không có số thứ tự là địa chỉ thêm của nguồn ở trên.
- Lần đọc 01/01/2027: 277 dòng, không có địa chỉ nào thiếu trong kho. Dữ liệu chép ở `data/sources.json`.

## 4. Tham Khảo
Dùng để xem cách người khác đọc một trang. Trước khi lấy mã, xem bản quyền và tình trạng kho.

## 5. Filter Extension
- Nút: Đặt Lại, Nạp Bộ Lọc, Đánh Dấu, Bộ Lọc.
- Ô: Sắp Xếp, Tình Trạng, Danh Mục, Phân Loại Nội Dung, Quốc Gia Phát Hành, Năm Phát Hành, Tìm Theo, Đánh Giá, Bản Dịch, Thể Loại.

## 6. Yêu cầu nói trong chat, không có trong bảng tính
- Tizen TV là bắt buộc; trình phát WebView và trình phát có sẵn tự đổi qua lại; WebView mở đúng trang của phim và tập. Ghi ở tệp 15 và quy tắc 32 trong tệp 07.
