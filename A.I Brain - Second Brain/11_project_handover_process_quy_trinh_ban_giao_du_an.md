# 11 – Quy trình bàn giao dự án

Áp dụng khi: kết thúc một phiên bản, kết thúc phiên làm việc (hết hạn mức, máy ngủ, mất kết nối máy, chuyển sang tác nhân/phiên khác), hoặc bàn giao cho chủ dự án.

## A. Bàn giao cuối phiên (giữa chừng một phiên bản)
1. **Dừng an toàn**: không để job dựng/cài APK chạy dở mà không ghi lại; tắt điều khiển điện thoại bằng `quit`; trả lại cài đặt Note9 theo `phone_settings_before.txt`.
2. **Ghi trạng thái** vào `TECHNICAL_UPDATE_NOTES.md` (mục bản đang làm): đã xong (tệp sửa, kết quả kiểm thử, bằng chứng), đang dở (dừng ở bước nào, job nào trong `_work/run/q/`), chưa làm; tác nhân/Antigravity đang chạy và tệp NOTES của chúng.
3. **Thêm một mục vào `12_session log_nhat_ky_phien_lam_viec.md`** và cập nhật mục D bên dưới.
4. **Lưu mã**: commit cục bộ (hoặc patch `git diff --binary` nếu không commit được). Nếu kết nối máy có thể rớt, lưu bản bàn giao/patch vào Claude Project (như `claude/0.0.5-patch.diff`, `claude/0.0.5-fix1.diff` ở 0.0.5).
5. **Tắt tác vụ nền**: lịch hẹn kiểm tra, Antigravity theo dõi; ghi lại nếu cố ý để runner chạy tiếp.
6. **Báo chủ dự án** (tiếng Việt): đang ở đâu, phiên sau bắt đầu từ đâu, việc chủ dự án cần làm (bật runner, cắm điện thoại, xác nhận phát hành…).

## B. Bàn giao một phiên bản (sau phát hành)
- [ ] `package.json`, `version` nguồn đã tăng; `repo/` dựng lại; 197 APK; Aidoku 152 gói (nếu engine đổi).
- [ ] `run-tests` toàn bộ trên mạng thật, số đạt ghi vào notes + README.
- [ ] Kiểm thiết bị có ảnh/video trong `_work/shots/v<ver>/`; cài đặt điện thoại đã trả lại.
- [ ] GitHub: `main` local = remote; Release `v<ver>` đủ tệp (7 zip + 4 json); link trong README trả 200/302; cache jsDelivr đã xoá nếu cần.
- [ ] `TECHNICAL_UPDATE_NOTES.md` (dòng "Trạng thái hiện tại" + bảng chi tiết + "Việc cần làm ở bản sau"), `CHANGELOG.md`, README.
- [ ] Second Brain: bài học (04), kiểm thử (05), công cụ (06), quy tắc (07), điều phối (09), nhật ký (12), mục D dưới đây.
- [ ] Báo cáo cuối: đã phát hành gì, kết quả kiểm, việc còn mở, việc chủ dự án cần tự làm.

## C. Nhận bàn giao (phiên/tác nhân mới)
1. Đọc Second Brain 00 → 19, `AGENTS.md`, mục "Trạng thái hiện tại" + mục bản mới nhất của `TECHNICAL_UPDATE_NOTES.md`.
2. Đọc mục mới nhất của 12 và mục D dưới đây.
3. Kiểm thực tế: `git status -sb`, `git log -5`; `_work/run/heartbeat.txt` (runner còn sống?), job mới nhất trong `_work/run/o/`; `_work/NOTES_*.md` mới nhất; `Output/publish.log` (UTF-16).
4. Tóm tắt trạng thái cho chủ dự án rồi tiếp tục từ việc dở dang đầu tiên.

## D09. Trạng thái 01/01/2027 — v0.1.7.1 (Claude, Antigravity)
- Release: https://github.com/YomiHub-Project/YomiHub-Extension-Repo/releases/tag/v0.1.7.1
- Mạng thật 126/197 (Phim 27/45, Truyện tranh 28/37, Tiểu thuyết 71/115); 94/94 kiểm thử mã; giả lập TV 28/41. Bản 0.1.7 cùng ngày: xem 12 và `TECHNICAL_UPDATE_NOTES.md`.
- Việc cho YomiHub: bỏ danh sách HLS có đoạn là tệp ảnh khi dò luồng trong trang (HihiSex); thêm mục riêng cho DU, DU #2, HDX(ADS) của AVSub.
- Chưa rõ nguyên nhân DU, DU #2 không có hình trên Note 9. Chưa thử TV Samsung thật và Windows.
- Nhánh TV còn nhúng nguồn 0.1.7: cần đồng bộ AVSub, Rổ Phim, MotPhim, Phim4K.
- Valvrareteam: báo rõ khi chương bị khoá quyền.

## D08. Trạng thái 31/12/2026 — v0.1.6.2 (Claude)
- Release: https://github.com/YomiHub-Project/YomiHub-Extension-Repo/releases/tag/v0.1.6.2
- Mạng thật 125/197 (Phim 31/45, Truyện tranh 26/37, Tiểu thuyết 68/115); 64/64 kiểm thử mã. 16 nguồn Phim có sửa đo lại đạt 15/16, HHPanda hỏng vì kho vsmov.com không trả lời.
- Note 9, Aniyomi: Nia Liston tập 12 mở nguội 3/3 lần phát ngay, có phụ đề. YomiHub 0.7.6 (bản thử, Windows): ba bộ Shinja Zero, Nia Liston, Dark Summoner phát trong trình phát của ứng dụng.
- Tồn đọng:
  - MotPhim: `motphimchill1.com` và tên mới `motphimz.to` không vào được từ mạng này; cần xem lại khi vào được.
  - Tập chỉ có trên trang AnimeVietsub không tải xuống được (trang khoá từng đoạn, không vượt).
  - Thử nguồn Phim trên vBook có trình phát video, Aidoku trên iOS, Samsung TV thật.

## D07. Trạng thái 30/12/2026 — v0.1.6.1 (Claude)
- Release: https://github.com/YomiHub-Project/YomiHub-Extension-Repo/releases/tag/v0.1.6.1
- Mạng thật 123/197 (Phim 28/45, Truyện tranh 28/37, Tiểu thuyết 67/115); 59/59 kiểm thử mã.
- Tồn đọng:
  - WebView chỉ là tạm thời (chủ dự án): bản sau phải tìm cách phát và tải trong ứng dụng cho các tập chưa có luồng (Shinja Zero 9 và 12, Dark Machine 8–11, Dark Summoner), không quảng cáo.
  - Thử nguồn Phim trên vBook bản có trình phát video; thử Aidoku trên iOS và Samsung TV.
  - Phimmoi: `messiahelartista.com` mở được nhưng giao diện mới, cần bộ đọc riêng.
  - YouTube: video ghi sẵn bị chặn sau phần đầu.

## D06. Trạng thái 30/12/2026 — v0.1.6 (Claude điều phối, Antigravity `/swarm`)
- Release: https://github.com/YomiHub-Project/YomiHub-Extension-Repo/releases/tag/v0.1.6
- Số liệu: mạng thật 125/197 (Phim 26/45, Truyện tranh 29/37, Tiểu thuyết 70/115); 0.1.5 đo lại cùng ngày 124/197. Aidoku mô phỏng 97/152; Mangayomi trên PC 124/125; kiểm thử mã 29/29 tệp. Ảnh và video: `tests/test app/0.1.6/`.
- RoPhim nay dùng `rophim3.homes`, không cần VPN.
- **Chưa xong:** YouTube (phần lớn video), Dailymotion và *Dark Summoner to Dekiteiru* (AVSub) chưa phát được; CBHentai, SayHentai, Sonako, xFree và tìm kiếm TikTok bị Cloudflare chặn; IReader, LeechText, Aidoku chưa thử trên máy thật.
- **Chủ dự án cần làm:** chọn lại thư mục tải trong Aniyomi và YomiHub trên Note 9.

## D05. Trạng thái 30/12/2026 — v0.1.5 ĐÃ PHÁT HÀNH (Claude điều phối, Antigravity `/swarm`)
- Release: https://github.com/YomiHub-Project/YomiHub-Extension-Repo/releases/tag/v0.1.5 — 11/11 tệp, SHA-256 khớp với bản trên máy. Tệp hiện tại dựng từ `ff686a2d`.
- Số liệu: mạng thật 126/197 (Phim 28/45, Truyện tranh 29/37, Tiểu thuyết 69/115); Aidoku mô phỏng 92/152; Mangayomi trên PC 122/126; bài kiểm thử mã 42/42. Ảnh và video: `tests/test app/0.1.5/`.
- Sau phát hành đã sửa thêm: 51 icon; AVSub v18 (ra đủ phim, đủ tập, đúng thứ tự).
- **Chưa xong:** *Dark Summoner to Dekiteiru* trên AVSub chưa phát được trong ứng dụng; Dailymotion chưa phát được; RoPhim cần thử qua VPN (chủ dự án chưa trả lời về việc bật WARP trên Note 9); IReader, LeechText, Aidoku chưa thử trên máy thật.
- **Chủ dự án cần làm:** chọn lại thư mục tải trong Aniyomi và YomiHub trên Note 9.
- 0.1.3 và 0.1.4 không có mục trạng thái riêng: xem 12 và `TECHNICAL_UPDATE_NOTES.md`.

## D04. Trạng thái 14/12/2026 00:20 — v0.1.2 ĐÃ PHÁT HÀNH (Claude điều phối, Antigravity app `/swarm` 3 đợt)
- Release: https://github.com/YomiHub-Project/YomiHub-Extension-Repo/releases/tag/v0.1.2 — 11/11 tệp; commit `3b506303` (bản dựng cuối) → `2bf0b477` (CHANGELOG); local = remote. Tài liệu (TECHNICAL_UPDATE_NOTES 0.1.2, Second Brain) commit sau phát hành.
- Số liệu: mạng thật 127/196 (Phim 26/44, Truyện tranh 29/37, Tiểu thuyết 72/115); Aidoku 102/152 (BRIDGE_REV 8); Mangayomi/YomiHub 122/127; YomiHub viết tay 16/29; category-check OK. Ảnh/video Note9: `tests/test app/0.1.2/note9/`.
- Việc cho 0.1.3: `_work/v013/triage_0.1.3.md` (69 nguồn lỗi, P1 roadsteam, P2 13, P3 55) + mục "Việc cần làm ở bản sau (0.1.3)" trong TECHNICAL_UPDATE_NOTES.
- Issue báo lỗi app YomiHub (8 mục): https://github.com/YomiHub-Project/YomiHub-Project/issues/3 (14/12 00:24, chủ dự án duyệt; tạo qua GitHub API bằng runner vì tab Cốc Cốc treo khi gõ). Antigravity hết AI Credits 00:18 (hồi 14/12 01:49).
- Phiên sau: đọc 00 → 12 như thường; runner xem `_work/run/heartbeat.txt`.

## D03. Trạng thái 05/12/2026 — v0.1.1 ĐÃ PHÁT HÀNH (Claude điều phối, Antigravity app `/swarm` 3 đợt sửa + 1 đợt kiểm thử)
- **Release v0.1.1:** https://github.com/YomiHub-Project/YomiHub-Extension-Repo/releases/tag/v0.1.1 (11 tệp: 7 zip + 4 chỉ mục). Commit dựng `36a7ea86`; commit tài liệu + `tests/test app/0.1.1/` ngay sau đó.
- **Kết quả:** run-tests 122/196 (Phim 24/44, Truyện tranh 29/37, Tiểu thuyết 69/115; 0.1.0: 94); Aidoku-sim 99/152; YomiHub viết tay 16/29; Mangayomi 121/122; category-check OK. 196 APK 108,9 MB; Aidoku 152 gói 21,8 MB.
- **Thay đổi lớn:** kho APK tổng hợp chỉ còn Anime + Manga (Novel ở `repo/novel/`); HTTP/2 cho Cloudflare 403; lỗi `ĐĂNG NHẬP`/Turnstile rõ ràng; Referer ảnh CDN trên Mangayomi/YomiHub; YomiHub meta 0.6.8; `tools/test/{category-check,yhtest,mgtest}.mjs` nằm trong `build_all.ps1`.
- **Thiết bị:** Note9 — Aniyomi (NguonC, AVSub), Nekoyomi, YomiHub, vBook 1.1.57 đạt; LeechText văng (app); RoPhim đứng 00:00 do DNS nhà mạng chặn `a.kvp726.com` (DoH của Aniyomi không áp dụng cho mpv → khuyên DNS riêng tư Android). Máy ảo (Antigravity): Mangayomi, LNReader, Aniyomi đạt. Ảnh/video: `tests/test app/0.1.1/{note9,emulator}/`.
- **Đã dọn:** `_work/shots/v003`–`v011` (đã có bản trên GitHub), gói Output 0.1.0. Điện thoại đã trả cài đặt (Laban Key, tự xoay, tắt màn hình 10 phút).
- **Việc bản sau (0.1.2):** xem `TECHNICAL_UPDATE_NOTES.md` mục 0.1.1 → "Việc cần làm ở bản sau (0.1.2)" (InitManga v2 dùng chung, GBK host-sim, CDN RoPhim, nguồn Turnstile/đăng nhập, LeechText/IReader, ảnh trình phát YomiHub đen, Boylove Bất Tử).
- Tiến độ chi tiết: `_work/NOTES_0.1.1_progress.md`; Antigravity: `_work/agents/NOTES_antigravity_0.1.1_part2.md`, `_part3.md`, `_test.md`, `report_auto_0.1.1.md`.

## D02. Trạng thái 26/11/2026 18:00 — v0.1.0 ĐÃ PHÁT HÀNH; 0.1.1 đang làm (Claude điều phối, Antigravity app `/swarm`)
- **Release v0.1.0:** https://github.com/YomiHub-Project/YomiHub-Extension-Repo/releases/tag/v0.1.0 (11/11 tệp, commit `edef0ae5`, local = remote). Trước đó commit `504a9cf0` (YomiHub AVSub `useRepo`, `build_all.ps1` có `--dns`, `tools/test/dnspre.mjs`).
- **Chủ dự án (26/11):** chỉ dùng **Antigravity app** (không dùng Antigravity IDE); YomiHub chạy được cả nguồn Aniyomi/Nekoyomi → kiểm luôn trên YomiHub; nguồn chạy ở app khác mà lỗi trên YomiHub → ghi lỗi, gửi file báo lỗi + mở issue ở `YomiHub-Project/YomiHub-Project` (đã mở **#2**).
- **Phát hiện:** 29 nguồn `sources-yomihub/` (bản riêng YomiHub thay bản vBook-chuyển-đổi trong `repo/index.json`) chưa từng nằm trong `run-tests` → `_work/v011/yhtest.mjs` (15/29) + `mgtest.mjs` (92/94). Zip `mangayomi-yomihub` chưa chứa `repo/yomihub/` (app đọc qua link raw nên vẫn chạy).
- **0.1.1 (chưa commit, trong `sources/` + `data/status.json`):** Antigravity sửa 18 nguồn (Phim: xoilac, vfilm, haychill, rophim; Truyện: lofter, sudugu, truyencvio, navyteamcomic, lnhakovnhako, sweetastes, alicesw, 75zwcom, ixdzs8, quanben, truyenzhihutonghop, mattreadingtranslations, nettruyenz, ungtycomics), tự kiểm 18/18; Claude kiểm lại bằng job `c255_v18` (`_work/v011/verify18.json`). Chi tiết `_work/agents/NOTES_antigravity_0.1.1.md`. Việc còn lại 0.1.1: xem `TECHNICAL_UPDATE_NOTES.md` mục 0.1.0 → "Việc cần làm ở bản sau (0.1.1)".
- `tools/win/publish.ps1`: đặt `$env:PUB_NO_COMMIT='1'` khi có tác nhân khác đang sửa dở (tránh `git add -A` cuốn theo).

## D01. Trạng thái 0.1.0 (26/11/2026) — Claude điều phối + Google Antigravity `/swarm`
- **Kho đổi tên:** `YomiHub-Project/YomiHub-Extension-Repo` (link cũ `Kiritokmn---Extension-Repo` GitHub tự chuyển hướng). Thư mục máy vẫn là `D:\A.I Project\A.I Project - Extension Repo\Kiritokmn - Extension Repo`. Tệp Output: `YomiHub-Extension-<ver>-*.zip`.
- **Mới:** tự chuyển tên miền dự phòng trong `runtime/engine.js` (test `test/domain-fallback.test.mjs`); tab "Shorts (Video ngắn)" cho 11 nguồn Short; logo kết hợp (`data/brand/repo-icon*.png`); APK dùng `android/libs/rhino-1.7.15-slim.jar` (−14%), `APK_REV 3`, `BRIDGE_REV 6`.
- **Kết quả:** mạng thật 94/196 (`--stream --dns 1.1.1.1`); Aidoku mô phỏng 77/152; Note9: Aniyomi/Nekoyomi/AVSub (phát, tua, chuyển tập, Resume) đạt; ảnh/video `_work/shots/v010/`. Tiến độ chi tiết `_work/NOTES_0.1.0_progress.md`; phần Antigravity `_work/agents/NOTES_antigravity_0.1.0.md`.
- **Việc cần làm ở bản sau:** NguonC embed `streamc.xyz` 403 Cloudflare (tồn đọng #82); `tools/win/build_all.ps1` phải gọi `run-tests --stream --dns 1.1.1.1,8.8.8.8` và `aidoku-sim` với `node --import _work/v010/dnspre.mjs` (hiện không có → số liệu thấp giả); lofter/sudugu/truyencvio/navyteamcomic (trang nguồn đổi); BLVietsub (Turnstile), HHPanda (AEAD streamfree.vip), Kwiky (cần đăng nhập); Pornhub `/shorties` chưa kiểm được vì nhà mạng chặn IP (kiểm bằng Tor trong YomiHub); IReader (Play Protect), LeechText 2.0.0 crash — lỗi phía app.

## D00. Trạng thái 0.0.9 (23–24/11/2026) — HOÀN THÀNH TOÀN DIỆN, ĐÃ PHÁT HÀNH
- **Đặc điểm nổi bật bản 0.0.9:**
  - **Filter Extension 10 mục tiêu chuẩn**: Đầy đủ Sort, Status, Genre, Content Rating, Media Type, Language, Release Year, Chapter Count, Update Frequency, Audio/Sub (test suite `test/filter-extension.test.mjs` đạt 9/9 PASS).
  - **Tách riêng 3 kho APK độc lập**: 44 Anime (`repo/anime/`), 37 Manga (`repo/manga/`), 115 Novel (`repo/novel/`). Mở rộng kiến trúc Gradle lên 196 APKs với module `android/novel/` và `NovelSource.kt`.
  - **Phát video trực tiếp trong app**: Cơ chế trích xuất link sâu depth 3 (`C.sniffStreamUrl`), làm sạch quảng cáo DOM-clean `C.cleanAds`, bypass anti-debugger `C.cleanDevTools`, gỡ bỏ phụ thuộc WebView/trình duyệt ngoài.
  - **Đo mạng thật 196 nguồn**: Đạt **100/196 PASS** (51.0%, +6 so với 0.0.8, +23 so với 0.0.7), Aidoku mô phỏng đạt 81/152 PASS (+7).
  - **Dựng & Ký số 196/196 APKs**: Biên dịch sạch sẽ 196 APKs (125.95 MB), ký số bằng chứng chỉ `kiritokmn.jks`.
  - **Kiểm thử thực tế Galaxy Note9 (SM-N960N)**: Cài đặt thành công 196/196 APKs, kiểm tra tương tác 9 ứng dụng, ghi hình 6 video MP4 và 50+ ảnh chụp màn hình tại `_work/shots/v009/`.
  - **Đóng gói phát hành Output/**: 7 tệp zip + 4 tệp json index (tổng 150 MB).
  - **Phát hành GitHub**: Đẩy commit lên `YomiHub-Project/Kiritokmn---Extension-Repo`, tạo GitHub Release `v0.0.9` kèm 11 assets trùng khớp 100%.

## D0. Trạng thái 0.0.8 (23/11/2026 01:15) — HOÀN THÀNH TOÀN DIỆN, ĐÃ PHÁT HÀNH
- **Tiếp nhận bàn giao từ Claude (22/11 22:47):** Antigravity tiếp nhận toàn bộ công việc B→H theo `_work/agents/handover_claude_to_antigravity_0.0.8.md`.
- **Thực thi và hoàn tất xuất sắc:**
  - **B (Tăng version 149 nguồn):** Hoàn tất quét và tăng version +1 cho 101 nguồn còn lại (48 nguồn đã tăng trước đó), commit `4bf34fd`.
  - **C (Đo mạng thật 196 nguồn):** Đạt **94/196 PASS** (48.0%), tăng +17 nguồn so với 77/196 của 0.0.7. Nhóm phim đạt 20/44 PASS (+5 nguồn). Mô phỏng Aidoku đạt 74/152 PASS.
  - **D (Dựng 0.0.8):** `package.json` lên 0.0.8. `npm run build` thành công 196/196 nguồn, tách repo anime và manga riêng. Gradle biên dịch và ký số hoàn tất 81/81 APK Android (49.2 MB). `make-output.mjs` đóng gói đủ 6 zip + 4 json trong `Output/`.
  - **E (Kiểm thử Galaxy Note9 SM-N960N):** Gỡ gói cũ `vi.kiriehentai`, cài thành công 81/81 APK mới tuần tự (81 OK, 0 FAIL). Ghi hình 6 video screenrecord (.mp4) và hơn 20 ảnh chụp màn hình kiểm thử từng app trong `_work/shots/v008/`.
  - **F (Tài liệu):** Cập nhật chi tiết 0.0.8 trong `TECHNICAL_UPDATE_NOTES.md`, `CHANGELOG.md`, `README.md` (chuẩn Standard, kèm link tải 10 asset Release), và Second Brain (04, 05, 09, 11, 12).
  - **G & H (Phát hành & Báo cáo):** Push commit `main` lên GitHub, tạo GitHub Release `v0.0.8` đính kèm toàn bộ 10 file trong `Output/`, đối chiếu danh sách asset trùng khớp 100%, gửi thống kê so sánh toàn diện với 0.0.7 cho chủ dự án.

## D. Trạng thái bàn giao hiện tại (18/11/2026 tối, sau 0.0.7)
- **0.0.7 đã phát hành** 18/11 06:33: commit `eee75b4`, Release `v0.0.7` 10/10 tệp, local = remote. Mạng thật 77/196 đạt. 81 APK `…1005`. Note9: 6 app cài và mở được (19 ảnh + 6 video ở `_work/shots/v007/`).
- **Sau 0.0.7, đã push lên `main`, chưa có Release/APK mới:**
  - `441e6a7` (Antigravity `/swarm`, ghi nhầm "v0.5.9"): sửa 7 nguồn Anime47, Phimmoi, AVSub, AnimeVN, FikFap, SexVietTop (gỡ `dead`), Pornhub; `lib/lib_generic.js` thêm UA; dựng lại `repo/`. Nhật ký `_work/NOTES_swarm_0.5.9.md`.
  - `c919f87`: bật `nsfw` cho hentaivn, mimimoe, nettruyen18, vinahentai; **đổi `locale` ehentai vi → global**.
  - Hai commit này đã có tóm tắt ở đầu `CHANGELOG.md` (18/11 tối) nhưng **chưa ghi vào `TECHNICAL_UPDATE_NOTES.md`** → ghi ở đầu bản 0.0.8.
- **Đã quyết định (18/11 22:04, chủ dự án): giữ ehentai `locale: global`.** Lần dựng APK 0.0.8 sẽ sinh gói `extension.all.kiriehentai` thay cho `extension.vi.kiriehentai`; hướng dẫn gỡ gói cũ đã ghi ở đầu `CHANGELOG.md` (mục bản kế tiếp) — nhớ đưa vào thân Release 0.0.8 và kiểm trên Note9 (gỡ gói `vi`, cài gói `all`). Cờ `nsfw` mới của 4 nguồn làm đổi nhãn 18+ của APK, không đổi tên gói.
- **Runner nền** bật lại 18/11 22:03 (job `m039_brain_push`), tự tắt sau 12 giờ: phiên sau xem `_work/run/heartbeat.txt`, cũ thì bấm đúp `_work/!RUNNER.bat`.
- **Việc còn mở cho 0.0.8:**
  - iQIYI, MGTV, FreeReels (DRM/chống bot di động) — cần reverse proxy hoặc máy chủ ký riêng của người dùng, không đưa thuật toán ký vào tiện ích.
  - Nguồn WordPress đổi permalink (Truyện CV `truyencvio`); TruyenH; Cloudflare Turnstile tương tác chậm.
  - Nguồn tác tử 0.0.6 chưa tới (Truyện Việt: cbhentai, sayhentai, truyentranhdammyy, minotruyen, quykiep, truyennet, webtruyendich, lnkuro, lohi, taonovel, novelnext, syosetur18, mattreadingtranslations, lnhakovnhako; Truyện Trung: 69shuba, douban, gongzicp, idejian, jjwxc×2, moyuemacduyet, piaotianapp, po18sm, qmbook, quanben, 75zwcom, snapd, sweetastes, wodeshucheng5, xianqihaotiamiapp, ypshuobinhluansach, weibo) — đo lại trước vì 0.0.7 có thể đã sửa một phần.
  - Kiểm lại các nguồn `dead` (36).
  - Quay video phát Twitch trên Mangayomi/YomiHub (0.0.7 ghi đạt nhưng `v007` chỉ có ảnh danh sách); kiểm tab Shorts YomiHub 0.5.7 trên giao diện.
  - vBook 1.1.57 (cài tiện ích), LeechText 2.0.0 crash, IReader bị Play Protect chặn — lỗi phía app, chỉ ghi nhận.
  - Mangayomi/YomiHub chưa có cầu nối HTTP/2 (NguonC có thể vẫn 403 trên hai app này).
- Tài liệu Claude Project `claude/ban-giao-0.0.5-dang-do.md` đã cũ (0.0.5 đã hoàn tất); dùng tệp này thay thế.
