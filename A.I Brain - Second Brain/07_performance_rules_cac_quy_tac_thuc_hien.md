# 07 – Các quy tắc thực hiện (bắt buộc)

Bổ sung cho `AGENTS.md`; khi hai nơi khác nhau thì làm theo quy tắc chặt hơn và báo chủ dự án.

## Mã nguồn & dữ liệu
1. Nguồn chỉ sửa trong `sources/<id>/` (hoặc `data/specs.manual.json` + `tools/gen/gen_sources.py`). **Không sửa tay `repo/`.**
2. Tăng `version` nguồn mỗi khi sửa; sửa `lib/`/`runtime/` thì tăng mọi nguồn dùng chung; tăng `package.json` mỗi lần phát hành (xem 03).
3. Nguồn chết **không xoá**: ghi `data/status.json` → `dead`. `blocked`/`login`/`protected`/`api` chỉ để README ghi chú.
4. Không đổi `locale`, ID nguồn hay tên gói APK khi chưa được chủ dự án đồng ý (đổi là sinh APK trùng, xem 04-C).
5. Không sửa repo khác (YomiHub-Project…) trừ khi chủ dự án yêu cầu rõ.
6. Logo: dùng `tools/gen/make_icons.py`, không dùng dịch vụ favicon của Google làm biểu tượng chính.
7. Không chạy lệnh dọn/ghi đè hàng loạt (`git checkout -- …`, `git clean`, xoá thư mục) khi chưa kiểm phạm vi. Thứ cần bỏ thì chuyển vào `_to_delete/` hoặc `_work/_old/`.
8. Sau khi tác nhân bị ngắt giữa chừng: chạy `one.mjs`/`run-tests --replay` cho các nguồn đã đổi trước khi dựng.

## Chính sách nội dung
9. Không đưa thuật toán ký chống bot (a_bogus, X-Bogus…) vào tiện ích; việc ký để máy chủ riêng của người dùng làm (Douyin_TikTok_Download_API).
10. Không dùng `demo.douyin.wtf` hay dịch vụ demo của dự án khác làm máy chủ cho app.
11. Không vượt DRM, không giải CAPTCHA/Cloudflare thay người dùng; không vượt cảnh báo bảo mật (Play Protect chặn IReader).
12. Nguồn 18+ phải có `nsfw: true` để app ẩn theo cài đặt của người dùng.

## Bảo mật
13. Không commit khoá ký APK (`android/*.jks`, `android/keystore.properties`, `*.cer`). Mất khoá = người dùng Aniyomi/Nekoyomi phải gỡ và cài lại tiện ích.
14. Không ghi token, mật khẩu, tài khoản vào ghi chú, log chia sẻ, Second Brain hay GitHub. Token GitHub chỉ lấy lúc chạy từ Git Credential Manager.

## Kiểm thử
15. Không báo "hoạt động" cho nguồn chưa qua `run-tests.mjs`; ghi rõ trạng thái trong README.
16. Không chấp nhận "đạt" khi chưa có log/ảnh/video thật (xem 05).
17. Kiểm trên điện thoại thật: ghi cài đặt máy trước, trả lại đúng như cũ sau; cài đè app chỉ khi chủ dự án cho phép.

## Phát hành
18. Push `main` và tạo GitHub Release chỉ sau khi chủ dự án xác nhận rõ trong chat. Commit cục bộ thì được.
19. Lời nhắn commit ghi đúng phiên bản Extension Repo; dòng `Claude-Session:` là của phiên hiện tại.

## Ghi chép & báo cáo
20. Đọc toàn bộ Second Brain (00–19) + `AGENTS.md` + `TECHNICAL_UPDATE_NOTES.md` trước khi làm.
21. Tóm tắt yêu cầu bằng tiếng Việt và xin xác nhận trước khi làm một bản mới.
22. Sau mỗi đợt cập nhật ghi `TECHNICAL_UPDATE_NOTES.md` (hạng mục, lỗi, tệp/dòng sửa, công cụ, kết quả kiểm thử, ngày) — không xoá lịch sử thất bại.
23. Báo cáo chủ dự án bằng tiếng Việt, ngắn; nói rõ việc chủ dự án phải tự làm (bấm runner, cắm điện thoại, xác nhận phát hành…).
24. Cuối mỗi phiên: thêm mục vào nhật ký (12), cập nhật mục D của 11, tắt tác vụ nền (runner, điều khiển điện thoại `quit`, lịch hẹn, Antigravity).

## Điều phối Google Antigravity (chủ dự án đặt 26/11/2026)
25. **Mọi lệnh gửi tới Google Antigravity đều phải bắt đầu bằng `/swarm`** (kể cả lời giao việc, trả lời câu hỏi, nhắc hạn chót, yêu cầu báo cáo). Không gửi tin nhắn thường không có `/swarm`.
26. **(Nhắc lại 04/12/2026, chủ dự án) Mọi yêu cầu giao cho Google Antigravity đều bắt đầu bằng lệnh `/swarm`** — giao việc, bổ sung, đợt mới, nhắc hạn: gõ `/swarm` → chọn gợi ý "swarm" → End → Ctrl+V → Enter.
27. **(0.1.1)** Không giải xáo trộn ảnh (canvas/ReaderScramble), Turnstile hay "chapter guard" của trang; trang chỉ cho thành viên → báo lỗi `ĐĂNG NHẬP`/`CLOUDFLARE` rõ ràng để người dùng tự đăng nhập/xác minh trong WebView của app.
28. **(0.1.1)** Khi đọc trang đã đăng nhập của chủ dự án bằng Claude in Chrome: không trích cookie/token/mật khẩu, không lưu HTML trang thành viên vào kho; chỉ lấy cấu trúc (selector, đường dẫn).
29. **(Chủ dự án, 04/12/2026 23:28) Luôn kiểm tra kỹ nguồn Anime47 và AVSub – AnimeVietsub (AnimeVietsubOnline)** ở MỌI bản cập nhật: chạy `run-tests --only anime47,avsubanimevietsub --stream`, kiểm sâu trình phát AVSub (nhiều phim, tập đầu/giữa/cuối, Vietsub/Thuyết Minh/Lồng Tiếng, tua, chuyển tập, Resume) và kiểm trên thiết bị thật (Aniyomi + YomiHub, ghi ảnh/video). Anime47 hiện bắt đăng nhập (API 401 `PRIVATE_MODE`) → mỗi bản phải xác nhận lại còn đúng không và tìm tên miền/API công khai mới.

## Dọn tệp trên máy (chủ dự án đặt 25/12/2026)
30. **Cái gì phải xoá thì đẩy lên GitHub trước, đối chiếu xong rồi mới xoá.** Áp dụng cho tệp kiểm thử, ghi chú và kết quả của tác nhân, bản sao kho, worktree cũ.
    - Kiểm cả tệp chưa theo dõi và tệp bị `.gitignore`, không chỉ commit: worktree của tác nhân thường có ghi chú và kết quả thử không nằm trong git.
    - Tệp thô, ảnh và video gốc, ghi chú tác nhân: kho riêng tư `YomiHub-Project/YomiHub-Private-Test-Evidence`, thư mục `extension-repo/`. Kiểm kho còn riêng tư trước khi đẩy. Kho công khai chỉ nhận ảnh và video đã lọc trong `tests/test app/<phiên bản>/`.
    - Không đẩy mật khẩu, token, cookie, khoá ký, kể cả vào kho riêng tư. Che địa chỉ IP, email, số máy trong nhật ký.
    - So số tệp và mã băm giữa GitHub và máy, đưa danh sách cho chủ dự án duyệt, rồi mới xoá.
    - Gỡ liên kết (junction) trỏ vào `_work\deps` trước khi xoá worktree, nếu không sẽ xoá luôn thư viện của dự án.
    - Luôn giữ khoá ký, `keystore.properties`, tệp Excel, NOTES. Khoá ký cần có bản sao ở ngoài máy.
31. **(Chủ dự án, 25/12/2026) Video phải phát bằng trình phát của ứng dụng, không qua WebView.**

## WebView của tập phim (chủ dự án đặt 01/01/2027)
32. **(Chủ dự án, 01/01/2027) Khi thử xem các tập phim, phải mở cả WebView của từng tập được thử và xem có đúng trang không:** đúng phim, đúng phần, đúng tập, không ra 404, trang chủ hay phim khác. Sai thì sửa nguồn rồi thử lại.

## Âm thanh khi thử (chủ dự án đặt 02/01/2027)
33. **(Chủ dự án, 02/01/2027) Khi thử trên Note 9 hoặc máy tính: chỉ thử khi đã tắt âm thanh, hoặc đặt âm lượng ở mức thấp nhất.** Áp dụng cho mọi tác nhân (Claude, Antigravity, Copilot).
    - Trước khi mở ứng dụng: điện thoại và máy ảo `adb shell media volume --stream 3 --set 0`, đọc lại bằng `--get` để chắc là 0; máy tính tắt tiếng Windows, `ffplay`/`mpv` thêm `-an` hoặc `--mute=yes`.
    - Kiểm lại âm lượng sau khi khởi động lại máy hoặc đổi thiết bị phát.
    - Cần biết phim có tiếng hay không: xem rãnh âm thanh trong nhật ký trình phát hoặc `ffprobe`, không nghe bằng loa.
    - Ghi lại mức âm lượng ban đầu, thử xong thì trả về như cũ.
