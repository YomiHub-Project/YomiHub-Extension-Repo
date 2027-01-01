# 14 – Tri thức dự án

Những điều cần biết để hiểu dự án mà không phải đọc hết lịch sử. Chi tiết kỹ thuật ở 01 và 04.

## Dự án là gì
- **YomiHub Extension Repo**: kho tiện ích xem phim, đọc truyện tranh và tiểu thuyết. Mỗi trang web được viết một lần, máy dựng thành định dạng của 9 ứng dụng.
- Chủ dự án: Kiritokmn. Kho công khai: `YomiHub-Project/YomiHub-Extension-Repo`, nhánh `main`. Giấy phép GPL-3.0.
- Tên cũ là *Kiritokmn Extension Repo*, đổi từ bản 0.1.0 (26/11/2026). Ghi chú cũ còn dùng tên này.
- Danh sách nguồn do chủ dự án quản lý trong bảng *Project Extension Repo*, sheet *Extension Repo Main*.

## Số liệu bản 0.1.7.1 (01/01/2027)
| Mục | Số |
|---|---|
| Nguồn | 197: Phim 45, Truyện tranh 37, Tiểu thuyết 115 |
| Đạt trên mạng thật | 126/197: Phim 27/45, Truyện tranh 28/37, Tiểu thuyết 71/115 |
| Aidoku | 152 gói (không có Phim), mô phỏng đạt 96/152 |
| Trạng thái trong `data/status.json` | ngừng 14, bị chặn 8, cần đăng nhập 12, có bảo vệ 42, dùng API 5 |

Số đạt thay đổi theo ngày vì phụ thuộc trang web và nhà mạng. So hai bản thì phải đo cùng ngày.

## Vì sao một nguồn không chạy
1. **Trang ngừng hoạt động.** Giữ nguồn, ghi vào `dead`; tên tự thêm "(Ngừng hoạt động)".
2. **Trang đổi tên miền hoặc giao diện.** Sửa được; đổi `DOMAIN` nhưng giữ địa chỉ cũ trong lịch sử.
3. **Trang đòi đăng nhập hoặc xác minh** (Cloudflare, CAPTCHA). Không vượt; báo rõ để người dùng tự làm trong WebView.
4. **Nhà mạng chặn** (RoPhim, đôi lúc MotPhim). Cần VPN; không phải lỗi mã.
5. **Trình phát của trang được bảo vệ.** Tìm phim ở kho công khai (KKPhim, VSMOV, AnimeAPI); không có thì báo rõ.
6. **Lỗi của ứng dụng.** Né trong tiện ích nếu được, nếu không thì ghi cách xử lý (xem 18).

## Nguồn cần để ý
- **AVSub (`avsubanimevietsub`)**: `animevietsub.zone` trả 403 cho máy PC nhưng có lúc cho điện thoại vào. Vì vậy có hai đường đọc: trang thật và danh sách phim công khai. Phải thử cả hai. *Dark Summoner to Dekiteiru* hiện đủ 12 tập nhưng chưa phát được trong ứng dụng.
- **Anime47**: đòi đăng nhập; phim được ghép từ kho công khai.
- **RoPhim**: `rophim3.homes` vào được từ mạng Việt Nam; `www.rophim.net` bị nhà mạng chặn.
- **LOFTER**: tên và logo là LOFTER nhưng nguồn đang đọc `www.sudugu520.com`.
- **Dailymotion**: có danh sách, video chưa phát được.
- **YouTube**: phần lớn video không phát được trong ứng dụng vì YouTube chỉ cho tải từng đoạn nhỏ.

## Điều không được đổi tuỳ tiện
ID nguồn, `locale`, tên gói APK và khoá ký. Đổi một trong các mục này làm người dùng mất liên kết với thư viện, bị APK trùng hoặc phải gỡ cài lại.

## Từ hay gặp
- **Nguồn**: một trang web được hỗ trợ. **Tiện ích**: gói của nguồn đó cho một ứng dụng.
- **Đạt**: qua đủ chuỗi `run-tests` trên mạng thật, với phim thì luồng phải trả dữ liệu.
- **Kho phim công khai**: danh mục phim có luồng phát trực tiếp, dùng khi trình phát của trang không đọc được.
- **Shorts**: nguồn video ngắn, hiện ở mục riêng trên YomiHub.

- **AVSub từ 0.1.6.2**: thêm đường thứ ba là máy chủ `yhweb:` (cả trang xem), chỉ trả khi YomiHub xin bằng `#web`.

Cập nhật: 01/01/2027 (bản 0.1.7.1).
