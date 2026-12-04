# Ảnh & video kiểm thử — v0.1.1 (04–05/12/2026)

Bằng chứng kiểm thử bản 0.1.1. Không có màn hình đăng nhập hay thông tin tài khoản (đã rà từng ảnh trước khi đưa lên).
Chi tiết kết quả: `TECHNICAL_UPDATE_NOTES.md` → mục "04/12/2026 — Bản 0.1.1" → *Kiểm thử trên thiết bị*.

## `note9/` — Samsung Galaxy Note9 (Android 10), Claude điều khiển qua adb

| Tệp | App | Nội dung | Kết quả |
|---|---|---|---|
| `01_aniyomi_rec.mp4`, `01*.png` | Aniyomi | NguonC: danh sách, bộ lọc 10 ô, chi tiết, phát Tập 2, Resume 01:13 → 01:23 | ✅ |
| `02_avsub_aniyomi_rec.mp4`, `02*.png` | Aniyomi | AVSub – AnimeVietsub: phát, chuyển tập, Resume | ✅ |
| `03_nekoyomi_rec.mp4`, `03*.png` | Nekoyomi | Tab Truyện tranh / Tiểu thuyết tách đúng loại; TruyenGG đọc, XTruyen đọc | ✅ |
| `04_yomihub_rec.mp4`, `04*.png` | YomiHub | Cập nhật AVSub 0.6.8, danh sách, tập, phát (khung phát đen do app chặn chụp màn hình) | ✅ |
| `05_vbook_leechtext_rec.mp4`, `00*`, `05*.png` | vBook 1.1.57 / LeechText | Thêm kho (25 → 221), cài + đọc XTruyen; LeechText văng (lỗi app) | ✅ / ❌ app |
| `06_aniyomi_rophim_motphim_rec.mp4`, `06*.png` | Aniyomi | RoPhim danh sách/chi tiết; phát đứng 00:00 do DNS nhà mạng chặn CDN `a.kvp726.com` (bật DNS riêng tư của Android) | ⚠️ mạng |

## `emulator/` — Máy ảo Android (Google Antigravity `@emu`)

| Tệp | App | Nội dung | Kết quả |
|---|---|---|---|
| `e01`–`e21`, `e01/e02/e03*.mp4` | Mangayomi 0.9.95 | 3 kho tách mục; TruyenGG (10 ô lọc, đọc); RoPhim phát; XTruyen đọc | ✅ |
| `e22`–`e30`, `e04_lnreader_novels.mp4` | LNReader | Kho chỉ có Tiểu thuyết; XTruyen, NovelPhoenix đọc | ✅ |
| `e31`–`e47`, `e05`–`e08*.mp4` | Aniyomi | RoPhim Tập 16, MotPhim (Server 1), NextPhim phát; Xôi Lạc mở trình phát (trận chưa bắt đầu) | ✅ |
