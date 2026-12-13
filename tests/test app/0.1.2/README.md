# Ảnh & video kiểm thử — v0.1.2 (13/12/2026)

Bằng chứng kiểm thử bản 0.1.2. Không có màn hình đăng nhập hay thông tin tài khoản.
Chi tiết kết quả: `TECHNICAL_UPDATE_NOTES.md` → mục "13/12/2026 — Bản 0.1.2" và `_work/NOTES_0.1.2_progress.md`.

## `note9/` — Samsung Galaxy Note9 (Android 10), Claude điều khiển qua adb

| Tệp | App | Nội dung | Kết quả |
|---|---|---|---|
| `01_aniyomi_rec.mp4`, `01a`–`01i` | Aniyomi | AVSub v13: tìm "Yasei no Last Boss… 2nd Season" và "Slime Movie 2", chi tiết, danh sách tập, phát Tập 08 có phụ đề, Resume 0:49 → mở lại tiếp 00:59 | ✅ |
| `01j`–`01l` | Aniyomi | NguonC: danh sách, chi tiết, phát Tập 10 có phụ đề (qua Http2Bridge) | ✅ |
| `02_nekoyomi_rec.mp4`, `02_nekoyomi_search_rec.mp4`, `02a`–`02i` | Nekoyomi | Tab Manga chỉ truyện tranh, tab Novel chỉ tiểu thuyết; TruyenQQ: danh sách, chi tiết 948 chương, đọc trang 1/5–2/5, tìm "Kaguhara-san no Fetish Note" | ✅ |
| `03_mangayomi_rec.mp4`, `03a`–`03e` | Mangayomi | Update all → Truyện QQ 0.5.32; tìm "Kaguhara-san no Fetish Note" | ✅ |
| `04_yomihub_rec.mp4`, `04a`–`04j` | YomiHub 0.7.1 | Cập nhật tất cả; AVSub tìm "Yasei…2nd Season", chi tiết 10 tập, phát Tập 09 (khung phát đen do app chặn chụp màn hình) | ✅ |
| `04_yomihub_motphim_rec.mp4`, `04k`–`04o` | YomiHub 0.7.1 | MotPhim: danh sách, 68 tập; phát ✗ do trình phát YomiHub chưa hỗ trợ luồng chỉ mở được qua HTTP/2 (đã báo lỗi phía app) | ⚠️ app |
| `05_lnreader_rec.mp4`, `05a`–`05e` | LNReader 2.1.x | Update all plugin; Bàn Long "Long Tàng" 208 chương, đọc Chương 01; tìm mở rộng "Long Tang" | ✅ |
| `06_vbook_rec.mp4`, `06a`–`06f` | vBook | XTruyen: khám phá, tìm "Thon Phe", chi tiết + mục lục 7069 chương, đọc Chương 1 | ✅ |
| `07_leechtext_rec.mp4`, `07a` | LeechText 2.0.0 | App văng ngay khi mở (ClassNotFoundException ComposeEnvironment — lỗi app) | ❌ app |

IReader: chưa cài được trên Note9 (Play Protect chặn — không vượt). Aidoku: kiểm bằng aidoku-sim (không có thiết bị iOS).
