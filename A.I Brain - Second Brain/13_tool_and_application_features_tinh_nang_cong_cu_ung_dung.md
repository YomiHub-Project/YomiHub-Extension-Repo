# 13 – Tính năng của công cụ và ứng dụng hỗ trợ

Công cụ nào làm được gì, dùng khi nào và giới hạn ở đâu. Cách cài đặt, đường dẫn máy xem 06. Tính năng của 9 ứng dụng đọc truyện, xem phim xem 18.

## A. Công cụ trong kho
| Công cụ | Làm được gì | Dùng khi |
|---|---|---|
| `tools/build/build-all.mjs` | Dựng cả kho từ `sources/` ra `repo/`: vBook, Mangayomi, YomiHub, LNReader, mã nguồn APK | Sau mọi thay đổi ở `sources/`, `lib/`, `runtime/`, `hosts/`. Không chạy phép thử khi nó chưa xong |
| `android/build_apks.ps1` | Dựng và ký 197 APK, rồi tạo chỉ mục APK | Sau `build-all` |
| `tools/build/aidoku-build.mjs --jobs N` | Dựng 152 gói `.aix` ngay trên Windows | Khi đổi truyện, tiểu thuyết, engine hoặc icon. Chạy `tools/gen/aidoku_icons.py` trước nếu đổi icon |
| `tools/build/make-output.mjs` | Đóng 7 gói zip và 4 chỉ mục vào `Output/` | Trước khi phát hành |
| `tools/docs/gen-readme.mjs` | Sinh `README.md` từ dữ liệu | Sau `make-output` (xem 17) |
| `tools/win/publish.ps1` | Đẩy mã, tạo Release hoặc thay tệp Release, đối chiếu. `PUB_NO_COMMIT=1` bỏ qua bước git | Phát hành (xem 03) |
| `tools/test/one.mjs <id> --step search\|chapters\|read` | Chạy một bước của một nguồn trên mạng thật | Đang sửa một nguồn |
| `tools/test/run-tests.mjs` | Thử cả chuỗi danh sách, tìm, chi tiết, chương, nội dung. `--stream` kiểm luồng phim, `--vbook` chỉ cho dùng hàm vBook có thật, `--only`, `--out` | Sau khi sửa và trước khi phát hành |
| `tools/test/search-check.mjs` | Tìm bằng từ khoá thật rồi đọc tới nội dung | Có báo lỗi tìm kiếm |
| `tools/test/tabs-check.mjs` | Mở từng mục, trang 2 và 2 thể loại đầu | Kiểm mục trống, mục trùng |
| `tools/test/category-check.mjs` | Kiểm nguồn nằm đúng mục Phim, Truyện tranh, Tiểu thuyết ở mọi ứng dụng | Sau khi dựng |
| `tools/test/mgtest.mjs`, `yhtest.mjs` | Thử bản Mangayomi/YomiHub và nguồn viết tay của YomiHub trên PC | Trước khi phát hành |
| `tools/test/aidoku-sim.mjs` | Mô phỏng Aidoku trên PC | Chưa có iPhone để thử |
| `node --test test/*.test.mjs`, `python test/make_icons_test.py` | Bài kiểm thử mã, không cần mạng; bài thứ hai kiểm icon | Sau mỗi lần sửa |

Muốn chạy nhanh: chia `run-tests --only` thành vài nhóm chạy song song, mỗi nhóm ghi `--out` ra tệp riêng để không đè `test-results.json`.

## B. Phần mềm và dịch vụ
| Công cụ | Làm được gì | Giới hạn đã gặp |
|---|---|---|
| Claude in Chrome (Cốc Cốc) | Đọc trang thật bằng trình duyệt của chủ dự án, kể cả trang đã đăng nhập | Chỉ lấy cấu trúc trang; không trích cookie, token, mật khẩu |
| adb và Galaxy Note 9 | Cài APK, mở tìm kiếm bằng intent, chụp và quay màn hình | Máy chạy Android 10. Trả lại cài đặt sau khi thử |
| Máy ảo Android | Thử khi không có điện thoại, thử Android mới | Không thay được máy thật |
| Google Antigravity | Sửa và thử nhiều nguồn cùng lúc | Mọi lệnh bắt đầu bằng `/swarm`. Có hạn mức. Phải kiểm lại kết quả |
| GitHub Copilot | Sửa mã trong bản sao riêng của kho | Ở 0.1.5 app đòi duyệt từng lệnh nên không sửa được nguồn nào |
| GitHub Releases, raw.githubusercontent.com | Chứa bản phát hành; ứng dụng đọc kho từ đây | Ứng dụng chỉ thấy thay đổi sau khi đẩy lên |

## C. Mở nhanh tìm kiếm trong Aniyomi bằng adb
```bash
adb shell "am start -n xyz.jmir.tachiyomi.mi/eu.kanade.tachiyomi.ui.main.MainActivity -a eu.kanade.tachiyomi.ANIMESEARCH --es query 'tên phim' --es filter eu.kanade.tachiyomi.animeextension.vi.kiri<id>"
```
Phải bọc cả lệnh trong dấu nháy kép, nếu không adb cắt tên phim ở dấu cách. Aniyomi giữ danh sách tập đã lưu: kéo xuống để tải lại rồi mới kết luận.

Cập nhật: 30/12/2026 (bản 0.1.5).
