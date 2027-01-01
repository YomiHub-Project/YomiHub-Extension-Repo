# 16 – Danh sách phiên bản ứng dụng

Cập nhật tệp này ở mỗi bản phát hành.

## A. Ứng dụng dùng để kiểm thử
Phiên bản đọc từ Galaxy Note 9 (Android 10) ngày 30/12/2026.

| Ứng dụng | Phiên bản | Gói Android | Tình trạng với kho 0.1.5 |
|---|---|---|---|
| Aniyomi | 0.18.2.1 | `xyz.jmir.tachiyomi.mi` | Đã thử, phát được |
| Nekoyomi | 0.20.6 | `app.nekoyomi` | Đã thử, đọc được |
| Mangayomi | 0.9.97 | `com.kodjodevf.mangayomi` | Truyện đọc được; phim phải sửa `mpv.conf` (xem 18) |
| YomiHub | 0.7.5 | `com.yomihub.app` | Đã thử, phát được |
| LNReader | 2.1.4 | `com.rajarsheechatterjee.LNReader` | Đã thử, đọc được |
| vBook | 1.1.57 | `com.vbook.app` | Đã thử, đọc được sau khi sửa lỗi gọi hàm |
| LeechText | 2.0.0 | `dev.haipham22.leechtext` | Chưa thử lại; các bản trước ứng dụng tự đóng khi mở |
| IReader | 2.0.26 (ghi ở bản trước) | không cài | Chưa thử; Play Protect chặn cài |
| Aidoku | cần từ 0.8.3 | iOS, iPadOS, macOS | Chỉ mô phỏng trên PC |

## B. Phiên bản của kho
Ngày theo giờ Việt Nam. Commit là commit mà nhãn phiên bản trỏ tới; tệp Release có thể được thay sau đó.

| Bản | Phát hành | Commit | Số nguồn | Đạt trên mạng thật |
|---|---|---|---|---|
| 0.0.1 | 04/11/2026 | `ec2e5dfc` | 196 | 57 |
| 0.0.2 | 08/11/2026 | `22a9ab54` | 196 | 57 |
| 0.0.3 | 08/11/2026 | `687e576d` | 196 | 63 |
| 0.0.4 | 13/11/2026 | `d3e3ef3a` | 196 | 60 |
| 0.0.5 | 13/11/2026 | `88360b57` | 196 | 66 |
| 0.0.6 | 16/11/2026 | `32e29cfa` | 196 | 69 |
| 0.0.7 | 18/11/2026 | `3af87a37` | 196 | 77 |
| 0.0.8 | 23/11/2026 | `0a28119e` | 196 | 94 |
| 0.0.9 | 24/11/2026 | `44d1e5da` | 196 | 100 |
| 0.1.0 | 26/11/2026 | `edef0ae5` | 196 | 94 |
| 0.1.1 | 05/12/2026 | `0b8a4c0d` | 196 | 122 |
| 0.1.2 | 14/12/2026 | `2bf0b477` | 196 | 127 |
| 0.1.3 | 16/12/2026 | `4176b071` | 197 | 124 |
| 0.1.4 | 25/12/2026 | `17d902eb` | 197 | 127 (đo lại 30/12: 124) |
| 0.1.5 | 30/12/2026 | `efe7f9d3` | 197 | 126 (đo lại cuối ngày: 124) |
| 0.1.6 | 30/12/2026 | `0f11ce59` | 197 | 125 |
| 0.1.6.1 | 30/12/2026 | `ce8f1a1e` | 197 | 123 |
| 0.1.6.2 | 31/12/2026 | `985d11c6` | 197 | 125 |
| 0.1.7 | 01/01/2027 | `d4991252` | 197 | 124 |
| **0.1.7.1** | 01/01/2027 | `858cf9c3` | 197 | 126 |
| **0.1.7.2** | 02/01/2027 | (commit phát hành) | 197 | 127 |

## C. Số phiên bản bên trong
| Mục | Giá trị ở 0.1.7.2 | Khi nào tăng |
|---|---|---|
| `package.json` | 0.1.7.2 | Mỗi lần phát hành |
| `version` trong `sources/<id>/plugin.json` | riêng từng nguồn | Mỗi lần sửa nguồn; sửa `lib/`, `runtime/` thì tăng mọi nguồn dùng chung |
| `APK_REV` (`tools/build/build-all.mjs`) | 4 | Khi đổi phần chung của APK. `versionCode` = 1000 × `APK_REV` + phiên bản nguồn |
| `BRIDGE_REV` (`tools/build/aidoku-build.mjs`) | 10 | Khi đổi cầu nối hoặc máy chạy Aidoku |
| `VB_REV` (`tools/build/build-all.mjs`) | 2 | Khi chỉ đổi phần `lib/` mà vBook dùng |

Ví dụ: AVSub phiên bản 21 có APK `14.4021`.

Bản 0.1.7.2: AVSub 25 (bản YomiHub 0.7.12), các nguồn khác như 0.1.7.1. Bản 0.1.7.1: AVSub 24, AnimeHay 9, HiHiPhim 19, Rổ Phim 19, MotPhim 17, NguonC 21, Phim4K 14, HotPhim 19, BLVietsub 18, HayChill 16, GuPhim 17, Valvrareteam 22; nguồn riêng của YomiHub 0.7.11.
