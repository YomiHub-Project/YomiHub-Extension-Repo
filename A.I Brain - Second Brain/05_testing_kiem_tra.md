# 05 – Quy trình kiểm tra

## Nguyên tắc
- Không báo "đạt" khi chưa có kết quả `run-tests` hoặc chưa có ảnh/video thật trên app. Người kiểm phải tự mở ảnh/video, không chỉ đọc báo cáo của tác nhân.
- "Có link phát" chưa phải "phát được": nguồn Phim phải qua bước `stream` hoặc phát thật trên app.
- Kết quả bản trước đã cũ: luôn đo lại trên mạng thật đầu mỗi bản.

## 1. Kiểm thử tự động (Node)
| Lệnh | Dùng khi |
|---|---|
| `node tools/test/run-tests.mjs --conc 8 --dns 1.1.1.1,8.8.8.8` | Đo toàn bộ 196 nguồn (khoảng 6 phút), ghi `test-results.json` |
| `… --record <dir> --only a,b` / `--replay <dir>` | Ghi trang thật trên Windows / chạy lại y hệt trên máy đám mây |
| `… --stream` | Thêm bước `stream`: tải thử vài KB luồng phát, thử cả HTTP/2 |
| `… --out <file>` | Ghi kết quả ra tệp riêng |
| `node tools/test/one.mjs <id>` | Xem từng bước một nguồn kèm URL |
| `node tools/test/streamcheck.mjs <id…>` / `streamprobe.mjs` | Tải thử link phát kèm header |
| `node tools/test/aidoku-sim.mjs --all --conc 6` | Mô phỏng adapter Aidoku (cùng JS chạy trong JavaScriptCore) |
| `node test/domain-switch.test.mjs` | Kiểm đổi tên miền (12/12 từ 0.0.6) |
| `node test/filter-extension.test.mjs` | Kiểm tra 10 bộ lọc chuẩn Filter Extension, Rhino ES5, Mangayomi, LNReader, Aidoku, cleanAds, cleanDevTools, sniff, videos depth 3 (từ 0.0.9, 9/9 test suites PASS) |
| `node .build/test/<id>.mjs` | Kiểm nhanh một nguồn đã dựng (Antigravity dùng, 18/11) |
| `tools/test/Http2BridgeTest.kt` | Test JVM cầu nối HTTP/2 (18/18; cách chạy ở đầu tệp) |

Kết quả qua các bản (mạng thật): 0.0.4: 60 · 0.0.5: 66 · 0.0.6: 69 · 0.0.7: 77/196 · 0.0.8: 94/196 · **0.0.9: 100/196 PASS** (59 Novel, 20 Anime, 21 Manga). Aidoku-sim: 0.0.6: 63/152 · 0.0.8: 74/152 · **0.0.9: 81/152 PASS**. Unit tests: 12/12 domain-switch, 9/9 filter-extension PASS 100%.

## 2. Điều khiển thiết bị từ máy ảo Linux
- `_work/phone4.ps1` (máy ảo Android) / `_work/phone5.ps1` (Galaxy Note9): chạy qua runner bằng job một dòng `& '...\_work\phone5.ps1'` (**không** dùng Start-Process lồng trong job vì tiến trình con bị mất). Đọc lệnh từ `_work/phone_cmd.txt`; sau mỗi lô lệnh chụp `shots/phone_now.png` + `ui_now.xml`. Tắt bằng lệnh `quit`.
- Gửi lệnh: `~/pc.sh` / `~/pc5.sh "lệnh1" "lệnh2"…` → chờ `snap`, in chữ + toạ độ từ `ui_now.xml`. Log có CRLF, đếm `snap` phải `tr -d '\r'`.
- Lệnh: `launch <gói>`, `stop <gói>`, `text "Chữ đúng"`, `textc "chứa"`, `seek "Tên nguồn"` (cuộn tìm rồi chạm), `rowtapc "chữ" X` (chạm nút cùng hàng, ví dụ nút Cài ở x=985), `tap X Y`, `swipe`, `type <chữ>`, `key 4` (Back), `url <deeplink> <gói>`, `shot <tên>`, `rec <tên>` / `recstop` (screenrecord, mỗi đoạn 170 giây).
- `ui_now.xml` bị cũ (uiautomator không dump được trình phát mpv và vài màn hình) → stage `phone_now.png` về xem ảnh.
- Nút ← của app (79,136) đáng tin hơn `key 4` khi đang mở bàn phím.
- Trước chuỗi chạm: chụp màn hình kiểm trước — hộp thoại hệ thống (Google xác minh đăng nhập) có thể đè lên app.

## 3. Thiết bị
- **Máy ảo** `Medium_Phone_API_37.0` (x86_64, 1080×2400): khởi động `_work/emu_start.ps1` (khoảng 45 giây). APK x86_64 của các app ở `_work/apks/`.
- **Galaxy Note9** `SM-N960N`, Android 10, 1440×2960, adb `<số máy Note 9>`. Xiaomi 15T cắm cùng lúc không hiện trong `adb devices` (chưa bật gỡ lỗi USB).
  - **Trước khi kiểm**: ghi cài đặt máy vào `shots/v<ver>/phone_settings_before.txt` (xoay màn hình, độ sáng, hoạt ảnh, giữ màn hình sáng). **Sau khi kiểm**: trả lại đúng như cũ.
  - Aniyomi giữ màn hình ngang khi thoát trình phát → trong lúc kiểm khoá dọc (`accelerometer_rotation 0`, `user_rotation 0`), xong bật lại `accelerometer_rotation 1`.
  - `adb install` 81 APK: 7 phút (cài mới) đến 880 giây (cài đè). Log job chỉ ghi khi xong; xem tiến độ bằng job khác đếm `pm list packages | Select-String kiri`.
  - Cài APK qua adb trên máy thật: Aniyomi không hỏi "Trust" nhưng gắn **LỖI THỜI** nếu kho trên GitHub chưa có gói đó (hết sau khi phát hành).

## 4. Thiết lập lần đầu từng app
- **Aniyomi / Nekoyomi**: Next → *Select a folder* → Documents → USE THIS FOLDER → ALLOW → Next → Get started. Extensions: bấm **Trust** cho từng APK (máy ảo cài bằng adb là "UNTRUSTED"). Sources → Filter (1006,147) → bật Global / Tiếng Việt / 中文.
- **Mangayomi**: kéo xuống **từ đầu danh sách** Extensions để làm mới → *Update all*. Danh sách "chưa cài" có thể hiện phiên bản cũ; mục đã cài thì đúng. Chưa thấy bản mới → xoá cache jsDelivr.
- **YomiHub**: "Cập nhật tất cả" trong kho. Danh sách tiện ích gộp nhiều kho, không có ô tìm.
- **LNReader**: theme → Complete. Thêm kho bằng deep link `lnreader://repo/add?url=<plugins.min.json>`. ⋮ → Browse Settings → Languages → bật **Tiếng Việt**.
- **vBook**: Library → ⋮ → Repository manager → `+` → dán URL `repo/plugin.json` → OK (đừng bấm ESC). Nút ⬇ bên phải mỗi kho là **xoá kho**. vBook 1.1.54 bắt cập nhật 1.1.57 mới cho cài tiện ích.
- **IReader 2.0.26**: Play Protect chặn cài ("Đã chặn ứng dụng có hại") — không vượt cảnh báo bảo mật; IReader dùng chung gói plugin với LNReader.
- **LeechText 2.0.0**: app tự dừng khi mở (`ClassNotFoundException: org.jetbrains.compose.resources.ComposeEnvironment`) — lỗi bản dựng của app.
- **Aidoku**: không có iPhone → kiểm bằng `aidoku-sim`.

## 5. Kịch bản kiểm từng tính năng
- **Phát video**: danh sách → chi tiết → phát; tua bằng `swipe` chậm (800 ms) từ nút tròn của thanh tua mpv (chạm không tua được).
- **Rãnh tiếng**: đang phát → chạm giữa màn hình → biểu tượng ♪ góc trên phải → phải có "#1: Âm thanh gốc".
- **Resume A Video**: phát khoảng 20 giây → Back → tập hiện `m:ss/tổng`, nút đổi thành "Tiếp tục" → mở lại phát tiếp đúng mốc.
- **Đổi tên miền**: mở cài đặt nguồn → có "Tên miền" (danh sách) + "Tên miền tuỳ chỉnh"; đổi rồi tải lại danh sách.
- **Tên + logo riêng** (APK): Aniyomi/Nekoyomi → Extensions hiện đúng tên, logo, ngôn ngữ, nhãn 18+ từng nguồn.

## 6. Bằng chứng
- Ảnh/video lưu ở `_work/shots/v<ver>/` (`v003` … `v008`), kèm `phone_settings_before.txt`. Liệt kê tên tệp trong `TECHNICAL_UPDATE_NOTES.md`.
- 0.0.7: 19 ảnh + 6 video (mỗi app 1 video 0,5–1 MB) — chủ yếu là màn hình chính/duyệt.
- 0.0.8 (kiểm thử lại tương tác, xác minh trực quan 100% trên Galaxy Note9 SM-N960N, Android 10 — bài học: **TUYỆT ĐỐI KHÔNG chạy script ADB mù không xem ảnh**, đợt 1 chạy khi màn hình khoá / "Bảo vệ tránh chạm vô tình" đã phải huỷ và làm lại):
  - 81/81 APK 0.0.8 + `avsubanimevietsub-v14.1008.apk` cài đặt thành công; cài đặt máy lưu ở `phone_settings_before.txt` và trả lại nguyên trạng sau khi kiểm.
  - **8 video screenrecord (.mp4, `ftypmp42`)** + **44 ảnh chụp màn hình (.png)** đã được kiểm định trực quan từng tệp tại `_work/shots/v008/`:
    - `01_aniyomi_browse_rec.mp4` (6.2 MB, 02:49) & `01_aniyomi_rec.mp4` (19.6 MB, 01:37) + `01a..01i`: Aniyomi duyệt nguồn, tuỳ chỉnh `Tên miền / Custom domain` (Anime47), NguonC phát HLS `PlayerActivity` (`00:40/23:19`) và lưu Resume (`Đã xem: 0:43/23:19`).
    - `07_avsub_inapp_play_rec.mp4` (25.8 MB, 02:33) + `07a..07e`: **AVSub – AnimeVietsub v14.1008** phát trực tiếp `[Vietsub] Tập 01` (*Đảo Hải Tặc*, `00:54/24:14`) bằng trình phát nội bộ Aniyomi, không mở WebView/web.
    - `02_nekoyomi_rec.mp4` (6.0 MB, 01:48) + `02a..02f`: Nekoyomi chỉ có Manga (gồm `E Hentai` đa ngôn ngữ), TruyenQQ mở & vuốt đọc trang 1/9 → 2/9 sắc nét.
    - `03_mangayomi_rec.mp4` (24.0 MB, 02:44) + `03a..03i`: Mangayomi duyệt TruyenQQ & Twitch thành công (ghi nhận trung thực: bản tiện ích cũ `0.0.3`/`0.0.6` cài sẵn trên máy lỗi ảnh TruyenQQ & quay vòng VOD Twitch 6h, cần *Update all* sau Release).
    - `04_yomihub_rec.mp4` (20.7 MB, 02:49) + `04a..04d`: YomiHub duyệt Manga/Video, VTVgo tải VTV1–VTV4 (bản cài trên máy chưa bật tab đáy Shorts riêng).
    - `05_lnreader_rec.mp4` (14.1 MB, 02:51) + `05a..05e`: LNReader duyệt `Bàn Long`, mở chi tiết & đọc chương *Ô Long Sơn tu hành bút ký* mượt.
    - `06_vbook_leechtext_rec.mp4` (1.8 MB, 00:41) + `06a..06c`: vBook `v1.1.57` hiển thị Thư viện 25 nguồn; LeechText `2.0.0` tự dừng khi mở trên Android 10 (lỗi app).
  - Kết quả kiểm thử mạng thật: **94/196 PASS** (+17 nguồn so với 0.0.7) + `avsubanimevietsub` v14.1008 PASS 100% (`--stream`). Aidoku đạt 74/152 PASS.
- 0.0.9 (kiểm thử thực tế toàn diện trên Galaxy Note9 SM-N960N, Android 10, xác minh trực quan 100%):
  - Cài đặt thành công toàn bộ **196/196 APKs** (44 Anime + 37 Manga + 115 Novel) qua lệnh tuần tự `adb install -r`.
  - **6 video screenrecord (.mp4)** + **50+ ảnh chụp màn hình (.png)** lưu tại `_work/shots/v009/`, đã kiểm tra trực quan từng ảnh:
    - `01_aniyomi_rec.mp4` (9.6 MB) + ảnh `01a..01k`, `01_filter_extension_*.png`: Aniyomi tách kho Anime, cài đặt `DOMAIN_CUSTOM`, hiển thị đầy đủ 10 bộ lọc Filter Extension, phát video trực tiếp qua `PlayerActivity` nội bộ (không webview), OSD tua và Resume.
    - `02_nekoyomi_rec.mp4` (6.6 MB) + ảnh `02a..02h`: Nekoyomi tách riêng 3 kho (Anime, Manga, Novel sources), đọc Manga TruyenQQ vuốt mượt mà, duyệt Novel.
    - `03_mangayomi_rec.mp4` (171 KB) + ảnh `03a..03e`: Mangayomi duyệt Manga/Anime/Novel, duyệt nguồn Twitch/TruyenQQ, bộ lọc.
    - `04_yomihub_rec.mp4` (1.7 MB) + ảnh `04a..04d`: YomiHub giao diện Dark Violet, 6 tab đáy, Shorts video dọc.
    - `05_lnreader_rec.mp4` (1.8 MB) + ảnh `05a..05e`: LNReader duyệt Bàn Long, đọc chữ tiếng Việt *Ô Long Sơn tu hành bút ký* (1094 chương).
    - `06_vbook_leechtext_rec.mp4` (2.6 MB) + ảnh `06a..06c`: vBook v1.1.57 mở mượt mà hiển thị 25 nguồn thư viện; LeechText 2.0.0 crash do lỗi ComposeEnvironment của app.
  - Kết quả kiểm thử: **100/196 PASS** mạng thật (tăng +6 PASS so với 0.0.8); Aidoku-sim: **81/152 PASS** (tăng +7); Unit tests: 12/12 domain-switch và 9/9 filter-extension PASS 100%. Đã khôi phục cài đặt gốc Note9 theo `phone_settings_before.txt`.

## Bổ sung 0.1.1 (04/12/2026)
- `build_all.ps1` thêm bước 3c `tools/test/yhtest.mjs` (29 nguồn YomiHub viết tay → `data/yomihub-test-results.json`) + `tools/test/mgtest.mjs` (bản Mangayomi/YomiHub của mọi nguồn PASS → `data/mangayomi-test-results.json`) và bước 3d `tools/test/category-check.mjs` (→ `data/category-check.json`).
- Gỡ lỗi nguồn trên máy đám mây: `run-tests --only <id> --record _work/v011/rec` trên Windows → tar → `device_stage_files` → `run-tests --replay` trên máy đám mây (đám mây không vào được trang nguồn). `one.mjs` không in gì khi chạy qua runner — dùng run-tests/record thay thế.
- Kiểm song song `--conc 8` làm NguonC (streamc) dao động; chạy riêng thì PASS → luôn chạy lại riêng các nguồn lệch trước khi kết luận.
- Log PowerShell `*>` là UTF-16; dùng `2>&1 | Out-File -Encoding utf8` cho log cần đọc từ máy ảo Linux.
- **Bắt buộc mỗi bản (chủ dự án 04/12/2026):** kiểm kỹ Anime47 và AVSub – AnimeVietsub (xem quy tắc 29 trong 07): tự động `--stream` + kiểm sâu trình phát + thiết bị thật.

- **(0.1.2) Kiểm tìm kiếm bằng từ khoá thật:** `tools/test/search-check.mjs` đọc cặp nguồn/từ khoá từ JSON UTF-8 (tránh PowerShell làm hỏng dấu), chạy tìm → chi tiết → chương/tập → nội dung/luồng. Chủ dự án yêu cầu (13/12) kiểm tìm kiếm trên **mọi app** mỗi bản.
- **(0.1.2) Aidoku dựng trên đám mây** sau khi build_all xong: giải nén `aidoku_*.tgz` vào `repo/aidoku`, gỡ gói phiên bản cũ không còn trong tgz, chạy lại `aidoku-sim --all`, rồi `make-output` + `gen-readme` trước khi commit.
- **(0.1.3)** Đo 16/12: mạng thật 124/197, Aidoku 99/152, yhtest 14/29, mgtest 121/124. Note9: Aniyomi AnimeHay + AVSub phát, Anime47 cần đăng nhập. Ứng dụng đọc kho từ GitHub (LNReader, YomiHub, Mangayomi, vBook) chỉ kiểm được **sau khi push**; Aniyomi/Nekoyomi kiểm trước bằng `adb install -r -d repo/apk/*.apk`. Trợ giúp thiết bị: `_work/v013/ph13.ps1` (`-s <serial> -tag note9|emu`) + `_work/v013/job.sh`.
- **(0.1.4)** Trước khi thử nguồn vừa gộp phải dựng lại: lần thử đầu của đợt 2 chạy trên bản dựng cũ nên không tính. Số liệu do tác nhân khác báo phải đo lại trước khi ghi.
- **(0.1.4)** `run-tests` từng tính đạt nhầm khi chương chỉ trả câu thông báo ngắn "mở bằng WebView" (allin1, stvappvi ở 0.1.3). Chương quá ngắn phải đọc lại nội dung trước khi tính đạt.
- **(0.1.4)** Aniyomi trên Note9 chưa có quyền cài tiện ích từ trong app: chủ dự án cấp ở Duyệt > Anime Extensions, tác nhân không tự cấp.

## Bổ sung 0.1.5 (30/12/2026)
- `run-tests.mjs --vbook`: chỉ cho nguồn dùng các hàm vBook thật sự có. Chạy cùng lượt thường trước mỗi bản phát hành.
- vBook trên máy: ⋮ → "Thêm extension" cài thẳng tệp zip trong Downloads (hiện chữ DEBUG), không cần đẩy lên GitHub trước.
- Mangayomi trên máy: `mangayomi://add-repo?repo_name=…&manga_url=http://127.0.0.1:<cổng>/m.json` cùng `adb reverse` để thử tệp chưa đẩy. App nhớ danh sách trang của chương đã mở, nên mỗi lần thử phải đổi địa chỉ truyện.
- `node tools/test/tabs-check.mjs id1,id2 --conc 8`: mở từng mục, trang 2 và 2 thể loại đầu; báo mục trống, trùng, lỗi. `run-tests` chỉ thử mục đầu tiên nên không thấy các lỗi này.
- **Không chạy phép thử khi `build-all` còn đang chạy:** `.build/` và `repo/` bị xoá rồi ghi lại dần, kết quả sẽ sai. Chờ dòng `built 197/197 sources`.
- Chạy nhiều lượt liên tiếp có thể bị CDN chặn tạm (Faloo trả 302 kèm `Ws-Action: cc`). Đó không phải lỗi của nguồn.
- Trên YomiHub, nút Quay lại trong trình phát có thể đưa về màn hình chính. Đóng hẳn ứng dụng rồi mở lại trước bước tiếp theo.

## Bổ sung 0.1.6 (30/12/2026)
- Mở thẳng tìm kiếm của một nguồn: Aniyomi `am start -a eu.kanade.tachiyomi.ANIMESEARCH --es query '…' --es filter <gói tiện ích>`; Nekoyomi dùng `eu.kanade.tachiyomi.SEARCH` với `DeepLinkMangaActivity`. Truyện chữ trong Nekoyomi phải mở từ Duyệt → Novel sources.
- Thử gói Mangayomi chưa đẩy: đổi `id` và tên nguồn trong kho thử. Để nguyên `id` thì app gắn nguồn đang cài của chủ dự án sang kho thử. Thử xong gỡ nguồn, gỡ kho ở More → Settings → Browse.
- Điều khiển điện thoại bằng adb: đọc lại màn hình trước mỗi lần chạm. Chạm theo toạ độ nhớ sẵn từng mở nhầm hộp gỡ nguồn của chủ dự án (đã bấm Cancel) và mở nhầm máy ảnh.
- Chỉ quay màn hình khi đã ở trong app, và xem khung hình rải đều trước khi đưa lên kho công khai.

## Bổ sung 0.1.6.1 (30/12/2026)
- Mất ADB khi đang thử: không bỏ bước thử, làm theo mục "Mất kết nối ADB" ở `02_…` cho tới khi nối được.
- Máy chủ thử cho Mangayomi/YomiHub phải gửi `Content-Type: text/plain; charset=utf-8` như GitHub. Thiếu `charset`, Mangayomi đọc tệp thành Latin-1: chữ Việt trong mã hỏng, nguồn vẫn chạy nhưng sai (AVSub hiện 8/12 tập).
- Sau khi cập nhật nguồn, trang phim trong Mangayomi vẫn là dữ liệu cũ. Kéo xuống để tải lại rồi mới kết luận.
- Bản chính thức phải có số phiên bản cao hơn bản trong kho thử, nếu không máy của chủ dự án kẹt ở bản thử.
- Đếm phiên bản: khi chỉ `hosts/*.tail.js` hoặc `tools/build` đổi thì phiên bản nguồn không tự tăng. Phải tăng `MG_FILM_REV`, `MG_REV` hoặc `VB_REV`.
- Thử nguồn Phim trên vBook cần bản vBook có trình phát video. Bản 1.1.57 không có.
- Tệp tải về phải kiểm bằng ffmpeg (có dòng Audio) và mở khi tắt mạng, không chỉ nhìn dấu tích.

## Bổ sung 0.1.6.2 (31/12/2026)
- Nhắc của chủ dự án: đọc lại toàn bộ A.I Brain của kho này trước khi phát hành, kể cả khi phiên bắt đầu từ dự án YomiHub.
- Bốn phép thử không phụ thuộc nhau, chạy song song trong khoảng 1 phút: `node --test test/*.test.mjs`, `python test/make_icons_test.py`, `run-tests --only anime47,avsubanimevietsub --stream --out …`, `run-tests --vbook --only … --out …`.
- Tìm trong Aniyomi có thể ra một hoặc hai kết quả tuỳ lúc; chỉ một kết quả thì ứng dụng mở thẳng trang phim. Đọc màn hình trước khi chạm.
- Ảnh chụp trên điện thoại thật không đưa vào `tests/` của kho công khai; lưu ở kho riêng tư.

## Bổ sung 0.1.7 (01/01/2027)
- `run-tests`, `tabs-check`, `aidoku-sim` đọc `.build/`: sửa trong `sources/` phải `node tools/build/build-all.mjs --only <id>` rồi mới đo.
- Không `import` `build-all.mjs` để xem hàm: nó dựng lại toàn bộ kho ngay.
- Thử tự đổi trình phát: dựng hai bản sao của một nguồn, một bản hỏng luồng có sẵn, một bản hỏng trang web, rồi xem ứng dụng tự chuyển.
- Dò quảng cáo trước phim: mở trang xem bằng Chrome ẩn, ghi `duration` của thẻ video; dưới 2 phút là quảng cáo.
- TV Samsung giả lập (Tizen Studio) từ chối gói khi chứng chỉ không ghi mã của máy giả lập; muốn dùng phải thêm mã đó vào chứng chỉ Samsung (cần chủ dự án đăng nhập).
- `run-tests` chỉ mở chương hoặc tập đầu. Chạy thêm `node tools/test/deep-check.mjs --in <kết quả run-tests>` để mở chương 2, giữa, cuối: MeDocTruyen từng được tính là đạt dù từ chương 2 trang đòi đăng nhập.
- Sau khi dựng APK, so SHA-256 của `android/*/build/outputs` với `repo/*/apk`: bước chép có thể dừng giữa chừng khi tệp bị giữ.
- Điện thoại của chủ dự án cài sẵn cả 197 APK của kho. Muốn thử nguồn nào thì cài đúng tệp đó, đừng lặp theo `pm list packages`.
- Menu của ứng dụng là cửa sổ riêng, tên được dịch theo ngôn ngữ máy ("Cửa sổ bật lên"); chốt kiểm ứng dụng phải tính cả trường hợp này.
- LNReader chỉ nhận kho có địa chỉ kết thúc bằng `plugins.min.json`. vBook: "Thêm extension" nhận thẳng tệp `.zip` và hiện ở nhóm Debug.
- Hai mục trang chủ trùng nhau chưa chắc là lỗi tiện ích: XemPhimGi trả cùng một danh sách cho "Phim lẻ" và "Phim bộ".
- **Thử trên Windows bằng bản chạy riêng (01/01/2027):** bản giải nén dùng chung `Documents\YomiHub` với bản đã cài. Cần chủ dự án đồng ý, rồi: kiểm YomiHub không chạy → ghi danh sách tệp kèm dung lượng, giờ sửa → đổi tên thư mục → thử → đóng → trả tên → so lại từng tệp.
- **Thư mục trống chưa chắc là dữ liệu trống:** không thấy `Documents\YomiHub`, ứng dụng tự chép từ `Documents\Mangayomi`, kể cả phiên đăng nhập (đã làm mới phiên MyAnimeList thật). Tạo sẵn `YomiHub\databases` rỗng và tệp `migrated_from_mangayomi.txt` trước khi mở.
- **Quay cửa sổ ứng dụng bằng `PrintWindow` (cờ 2)**, không chụp vùng màn hình: cửa sổ khác nằm đè sẽ lọt vào video. Xem lại từng video trước khi đăng.
- **Trước khi cài APK thử lên máy của chủ dự án, ghi rõ tên từng gói.** Vòng lặp theo `pm list packages` ngày 01/01/2027 đã cập nhật nhầm 29 tiện ích lên bản chưa phát hành. Nguồn sửa sau đó phải tăng `version`, nếu không máy không nhận bản sửa.
- Mỗi lần phát hành, mở thật ít nhất một máy chủ "(web)" của nguồn vừa đổi tên miền: `run-tests` không thấy lỗi màn hình đen.

## Bổ sung 0.1.7.1 (01/01/2027)
- Mỗi bản phải kiểm WebView của từng tập với bốn phim sau (trang trên animevietsub.zone, số tập ngày 01/01/2027):
  - Shinja Zero: `/phim/shinja-zero-no-megami-sama-to-hajimeru-isekai-kouryaku-a6137/` (12)
  - Nia Liston: `/phim/kyouran-reijou-nia-liston-byoujaku-reijou-ni-tensei-shita-kamigoroshi-no-bujin-no-karei-naru-musouroku-a6122/` (12, trang xếp tập 10 đứng đầu)
  - Dark Summoner: `/phim/dark-summoner-to-dekiteiru-a6142/` (7)
  - Seitokai ni mo Ana wa Aru!: `/phim/seitokai-ni-mo-ana-wa-aru-a6109/` (12)
- **Cách kiểm WebView (quy tắc 32 trong 07), cho mọi nguồn Phim, kể cả khi trình phát có sẵn đã phát được:**
  1. Với mỗi phim thử, mở WebView từ trang phim và từ trình phát của tập đầu, giữa, cuối.
  2. So tên phim và số tập trên trang với ứng dụng.
  3. Ghi địa chỉ và kết quả, chụp ảnh làm bằng chứng.
  - Ví dụ: AVSub 0.1.7 phát được phim nhưng WebView ra 404.
- Bài thử tự động: `test/avsub-page.test.mjs`, dữ liệu `test/fixtures/avsub-pages.json`.
- Không chạy hai lượt `npm run build` cùng lúc: cả hai ghi vào `repo/`.
- Trong trình phát YomiHub, quả cầu bấm lần một đổi sang máy chủ "(web)", bấm lần hai hiện trang gốc. Trên AnimeVietsub, tập đang xem có màu đỏ.
- DU và DU #2 nhảy giây, không có hình trên Note 9; chọn HDX(ADS) một lần trên trang rồi mới thử.
- Trang Rổ Phim bị quảng cáo che; kiểm đúng tập bằng cách so cảnh giữa luồng trực tiếp và máy chủ web.
- Nguồn đạt ở lần trước mà lần này 404 thì chạy lại riêng nguồn đó trước khi sửa (HiHiPhim 01/01/2027: chạy lại đạt).
- Giả lập TV với tệp mới mà không đụng nhánh TV: chép `tizen/ext`, `tizen/service`, `sources.mjs` ra thư mục tạm, chép đè `repo/tv`, thêm `package.json` có `"type":"commonjs"` (thiếu thì báo "bridge did not start"). Nguồn trượt thì chạy lại riêng trước khi kết luận.
- Phim 18+: chỉ chụp dải thời gian, không lưu khung hình phim.
- Gỡ bản thử khỏi điện thoại: trong tab Tiện ích, chỉ bấm vào dòng nằm dưới mục "Đã cài đặt". Bản trong kho mà chưa cài cũng hiện cùng tên, bấm vào có thể cài lại. Gỡ hết tiện ích rồi mới xoá kho thử; thẻ kho ghi số tiện ích đã cài, phải không còn bản nào.

## Bổ sung 0.1.8 (02/01/2027) – bài kiểm tra phát video lấy từ YomiHub
- Chủ dự án yêu cầu đưa các bài kiểm tra phát video của YomiHub vào quy trình này và kiểm với nội dung tương tự trên Aniyomi, Mangayomi, Nekoyomi. Kế hoạch: `tests/PLAYBACK_TEST_PLAN.md` (P1 đến P12, mẫu phim, giới hạn).
- `node --import ./tools/test/dnspre.mjs tools/test/playback-check.mjs` mở tập đầu và tập giữa của mọi nguồn theo từng ứng dụng: luồng ở đầu, 30, 60, 90% độ dài, quảng cáo bị cắt đúng số giây, có đủ luồng và WebView, phụ đề đọc được. `build_all.ps1` chạy ở bước 3e.
- "Có địa chỉ luồng" không có nghĩa là xem được. Kết quả từ công cụ không thay cho việc mở ứng dụng: nó không nghe tiếng, không biết đúng phim hay không.
