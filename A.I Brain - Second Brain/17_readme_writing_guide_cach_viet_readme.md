# 17 – Hướng dẫn viết README

## Nguyên tắc
1. `README.md` ở gốc kho do `tools/docs/gen-readme.mjs` sinh ra. **Không sửa tay**: lần chạy sau sẽ mất. Muốn đổi thì sửa script hoặc dữ liệu đầu vào.
2. Theo mẫu *Standard* của The Documentation Compendium, tiêu đề song ngữ Việt / Anh.
3. Chỉ ghi điều đã kiểm. Nguồn chưa qua `run-tests` không được ghi là hoạt động. Thiếu dữ liệu thì ghi "chưa có dữ liệu", không ghi 0.
4. Viết cho người dùng: cài thế nào, có gì mới, nguồn nào dùng được. Chi tiết kỹ thuật để ở `TECHNICAL_UPDATE_NOTES.md`.

## Phần nào lấy từ đâu
| Phần README | Lấy từ |
|---|---|
| Phiên bản, liên kết Release | `package.json` |
| Điểm mới | mục đầu tiên của `CHANGELOG.md` |
| Bảng tải về, dung lượng | tệp trong `Output/` trên máy |
| Danh mục nguồn, tên miền | `data/sources.json` |
| Trạng thái, ngày kiểm | `data/test-results.json`, `data/status.json`, `data/cloudflare.json` |
| Giới thiệu, cài đặt, kiến trúc | viết trong `gen-readme.mjs` |

## Các bước
1. Viết mục mới ở đầu `CHANGELOG.md`: mỗi dòng một thay đổi, nói người dùng thấy gì khác, nêu tên nguồn hoặc ứng dụng.
2. Chạy `run-tests` và để kết quả trong `data/test-results.json`.
3. Chạy `node tools/build/make-output.mjs`, rồi `node tools/docs/gen-readme.mjs`.
4. Xem trước bản sau mà không ghi tệp: `node tools/docs/gen-readme.mjs --stdout --preview-version 0.1.6`.
5. Kiểm: `node --test test/readme-preview.test.mjs`; mở README trên GitHub; thử liên kết cài đặt và đủ 11 liên kết Release.

## Cách viết
- Câu ngắn, từ thông dụng. Giữ nguyên tên ứng dụng, tên nút, đường dẫn.
- Ghi cả giới hạn: cần VPN, cần đăng nhập, chưa thử trên máy thật.
- Số nguồn, số APK lấy từ biến trong script. **Còn sót số viết cứng** trong `gen-readme.mjs` (ví dụ "196 nguồn", "anime/ (44)", `APK_REV = 2`, `BRIDGE_REV = 5`): sửa khi có dịp cập nhật script.
- Không đưa thông tin cá nhân, đường dẫn máy, khoá hay token.

## README của thư mục kiểm thử
`tests/test app/<phiên bản>/README.md` viết tay: bảng gồm tệp, ứng dụng, nguồn, kết quả, và mục "Chưa thử được".

Cập nhật: 30/12/2026.
