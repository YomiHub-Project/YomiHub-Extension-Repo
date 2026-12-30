# 18 – Tính năng ứng dụng

Chín ứng dụng dùng kho này: đọc được gì, kho hỗ trợ gì, giới hạn nào đã gặp. Phiên bản đã thử xem 16. Đường dẫn kho và cách cài xem `README.md`.

## A. So sánh nhanh
| Ứng dụng | Nền tảng | Phim | Truyện tranh | Tiểu thuyết | Định dạng tiện ích |
|---|---|---|---|---|---|
| Aniyomi | Android | có | có | không | APK từng nguồn |
| Nekoyomi | Android | không | có | có | APK từng nguồn |
| Mangayomi | Android, iOS, máy tính | có | có | có | JavaScript |
| YomiHub | Android, máy tính | có | có | có | JavaScript và gói vBook |
| LNReader | Android | không | không | có | JavaScript |
| IReader | Android, máy tính | không | không | có | chung với LNReader |
| vBook | Android | gói có sẵn | có | có | zip vBook |
| LeechText | Android | gói có sẵn | có | có | chung với vBook |
| Aidoku | iOS, iPadOS, macOS | không | có | có | gói `.aix` |

"Gói có sẵn": kho có đóng gói nguồn Phim cho ứng dụng nhưng phần phát phim ở đó chưa được kiểm ở bản 0.1.5.

## B. Tính năng kho mang tới các ứng dụng
- **Tìm kiếm, danh sách, thể loại thật của từng trang.** Bộ lọc tối đa 10 mục; nguồn không hỗ trợ mục nào thì mục đó không có tác dụng hoặc không hiện.
- **Đổi tên miền** trong cài đặt nguồn, tự chuyển sang tên miền dự phòng khi trang chính hỏng, thử lại tên miền chính sau 12 giờ. Thư viện và lịch sử được giữ.
- **Phim phát bằng trình phát của ứng dụng**, không qua WebView. Không có luồng phát thì báo rõ.
- **Xem tiếp** đúng mốc đã dừng: đã thử trên Aniyomi và YomiHub.
- **Báo lỗi đúng nguyên nhân**: cần đăng nhập, cần xác minh, trang quá tải, trang ngừng.
- **Mỗi nguồn một tên và một icon** theo logo của trang, có nhãn Phim, Truyện hoặc Tiểu thuyết; nguồn 18+ có đánh dấu.

## C. Ghi chú từng ứng dụng
### Aniyomi
- Có mục phim và truyện riêng; tải tập phim để xem khi không có mạng (đã thử trên máy ảo Android 14).
- Danh sách tập được lưu lại: kéo xuống để cập nhật sau khi tiện ích đổi.
- Muốn cài tiện ích từ trong ứng dụng thì phải cấp quyền cài đặt ở Duyệt > Anime Extensions.
- Thư mục tải bị xoá thì phải chọn lại trong ứng dụng.

### Nekoyomi
- Truyện tranh và tiểu thuyết dùng hai kho riêng (`repo/manga/`, `repo/novel/`).

### Mangayomi
- **Android 10 trở xuống:** trình đọc của bản 0.9.97 không mở được ảnh truyện. Tiện ích tự né; khi đó chế độ lật trang không phóng to được. Cài đặt nguồn có ba lựa chọn: Tự động, Luôn bật, Tắt.
- **Phim đen hình:** xoá dòng `glsl-shaders=""` trong `Mangayomi/mpv/mpv.conf` rồi mở lại ứng dụng.
- Kho gốc của ứng dụng đã đóng nên không có nơi báo lỗi.

### YomiHub
- Nhận nguồn video ngắn vào mục Shorts; có bản nguồn riêng trong `sources-yomihub/`.
- Có chỉ mục riêng cho Samsung TV (`anime_index.json`, `repo/tv/`); chưa chạy trên TV thật.
- Báo lỗi ứng dụng ở mục Issues của `YomiHub-Project/YomiHub-Project`.
- Nút Quay lại trong trình phát có thể đưa về màn hình chính.

### LNReader và IReader
- Dùng chung một kho plugin. LNReader phải bật Tiếng Việt trong cài đặt ngôn ngữ thì nguồn mới hiện.
- IReader bị Play Protect chặn cài trên máy thử; không vượt cảnh báo này.

### vBook và LeechText
- vBook không có đủ hàm như bộ kiểm trên PC (ví dụ `Element.is`, `ownText`). Lỗi này từng làm nhiều nguồn trống từ 0.0.1 tới 0.1.4. Mỗi bản phải chạy `run-tests.mjs --vbook`.
- vBook cài thẳng được tệp zip từ thư mục Downloads để thử trước khi đẩy lên.
- LeechText 2.0.0 từng tự đóng khi mở; đó là lỗi của ứng dụng.

### Aidoku
- Có 152 nguồn truyện và tiểu thuyết, cần Aidoku từ 0.8.3. Mới chạy mô phỏng, chưa thử trên iPhone.

## D. Còn phải thử
IReader, LeechText, Aidoku trên máy thật; phát phim trên Samsung TV; Dailymotion; RoPhim qua VPN.

Cập nhật: 30/12/2026 (bản 0.1.5).
