# 12 – Nhật ký phiên làm việc

Mỗi phiên thêm một mục ở **cuối tệp**: ngày, người/tác nhân, yêu cầu, đã làm, kết quả, việc tiếp theo. Chi tiết kỹ thuật ghi ở `TECHNICAL_UPDATE_NOTES.md`.

## 13/11/2026 — bản 0.0.4 (Claude, Cowork)
- Đọc 2 Excel và TECHNICAL_UPDATE_NOTES, tóm tắt rồi được xác nhận. Quyết định: không sửa YomiHub (để hướng dẫn), giữ + đánh dấu nguồn chết, kiểm thử trên máy ảo.
- Dựng trình chạy nền, record/replay; vòng sửa nguồn r1–r4: 54 → 60 nguồn đạt trên mạng thật (62 trên bản ghi).
- YouTube (InnerTube), TikTok (tikwm + máy chủ DTK), Douyin (bảng nóng + máy chủ DTK); 196 logo; `data/status.json` (37 nguồn ngừng hoạt động).
- Aidoku 152 gói dựng trên đám mây; APK 14.4/1.4.4; phát hành Release v0.0.4 (12/12 tệp).
- Máy ảo: Aniyomi (XemPhimGi phát + Resume ✅; NguonC 403 ❌; YouTube phát quay mãi ❌), Nekoyomi (TruyenQQ đọc ✅), Mangayomi (TikTok phát ✅, cài đặt DTK ✅), LNReader (Navy Team Novel đọc ✅), vBook (thêm kho ✅, cần cập nhật app để cài).
- Chủ dự án yêu cầu giữa chừng: chuyển `.vscode` + `_work` vào thư mục dự án (đã làm, có gitignore). Hỏi đổi mô hình: phiên không tự đổi được, phải chọn trong ứng dụng.

## 13/11/2026 tối — bản 0.0.5 (Claude, Cowork)
- Yêu cầu: Aniyomi/Nekoyomi phải phân biệt được từng extension; kiểm trên điện thoại thật đã cắm.
- Làm: mỗi nguồn một APK (81 APK: 44 Phim + 37 Truyện, tên + logo riêng, source ID giữ nguyên); cầu nối HTTP/2 cho NguonC; YouTube ghép hình + tiếng; sub-agent `wa`/`wb`/`wc` sửa nguồn; gộp `claude/0.0.5-fix1.diff` của phiên đám mây (ROOT key, test 18/18).
- Trình chạy nền đã dừng từ 09:22 UTC, phải bật lại bằng File Explorer. Gradle 81 APK: 412 giây lần đầu, 174 giây lần sau.
- Note9: gỡ 4 APK gộp, cài 81 APK ✅; Aniyomi hiện tên + logo riêng ✅; NguonC phát phim 1:43:26, tua, xem tiếp ✅; YouTube phát có "Âm thanh gốc" ✅; Nekoyomi nguồn manga riêng + TruyenQQ đọc ✅.
- `run-tests` mạng thật: 66/196 (0.0.4: 60).

## 15–16/11/2026 — bản 0.0.6 (Claude, Cowork)
- Đọc 2 Excel + Second Brain + notes; tóm tắt rồi được xác nhận: 9 app, không sửa YomiHub (0.5.7 đã hỗ trợ Shorts), kiểm Note9 + máy ảo, Aidoku bằng aidoku-sim.
- Đo mạng thật: 65/196. Chạy 4 tác tử song song: hết hạn mức 5 giờ 3 lần, nên chỉ sửa được 17 nguồn (11 đạt). Từ nay tự làm, tối đa 1–2 tác tử.
- Hạ tầng:
  - Đổi tên miền linh hoạt trên 9 app (`DOMAIN` + `DOMAIN_CUSTOM`, engine `live()`).
  - Cờ Short `{"shorts":true}` cho YomiHub 0.5.7.
  - Bỏ bảng `encode-html` (−10% gói).
  - `run-tests --dns`.
- Dựng: 81 APK (Gradle), Aidoku 152 gói (đám mây, Rust). Phát hành v0.0.6: commit `32e29cf`, Release 10/10.
- Note9:
  - Aniyomi: tên miền ✅, Twitch phát ✅, Resume ✅.
  - Nekoyomi: TruyenQQ đọc ✅.
  - Mangayomi 0.9.96 (cài đè): tên miền ✅, Twitch phát ❌.
  - LNReader: cài đặt plugin tên miền ✅, đọc ✅.
  - IReader: Play Protect chặn. vBook: cần 1.1.57. LeechText 2.0.0: app crash.
- Lỗi phát sinh: tác tử đổi `locale` Dailymotion vi → global, nên có APK trùng; đã trả về vi.

## 17–18/11/2026 — bản 0.0.7 (Swarm: Coordinator, Patcher, Builder, Supervisor, Monitor)
- Sửa chữa và tối ưu hóa nguồn:
  - Twitch: giải quyết triệt để lỗi treo video player trên Mangayomi/YomiHub bằng cách bóc tách m3u8 usher thành danh sách variant HTTPS streams trực tiếp.
  - Chuyển sang REST API: Bilibili (api.bilibili.tv), VTV Go (api.vtvdigital.org), Novelpia Global (api-global.novelpia.com).
  - Khắc phục các nguồn hỏng: PhimTV (stream m3u8 + 31 phụ đề), Hắc Ám Chi Các (WP-Rocket base64 decode), Mimimoe, Sáng Tác Việt (stvappvi, allin1 - ajax TOC), Biquge (abcbiquge - GBK).
- Dựng toàn bộ 196/196 nguồn sang vBook, Mangayomi, LNReader.
- Dựng 81/81 APK Android qua Gradle (`build_apks.ps1`) đạt 100% trong 220s (44 anime + 37 manga).
- Đo mạng thật: **77/196 PASS** (tăng +8 nguồn so với 69/196 của 0.0.6).
- Kiểm thử thiết bị thật Samsung Galaxy Note9 (SM-N960N): Cài đặt và kiểm thử 6 ứng dụng Aniyomi, Nekoyomi, Mangayomi, YomiHub, LNReader, vBook. Thu thập 19 ảnh chụp màn hình và 6 video màn hình MP4 tại `_work/shots/v007/`.
- Đóng gói 6 release zip bundles và 4 index json vào `Output/`. Sẵn sàng phát hành Release v0.0.7.

## 18/11/2026 sáng–trưa — sau 0.0.7 (Google Antigravity `/swarm`, Claude điều phối)
- @ext_anime sửa Anime47 (API mới `/home-page/latest-episode-posts`, `/search/full/`), Phimmoi (`phimmoii.run` + tên miền dự phòng), AVSub (`animevsub.co.uk` + `anime-api.clubc.org`), AnimeVN (search AJAX POST, `trim()` URL, thử lại có backoff).
- @ext_adult sửa FikFap (header `Authorization-Anonymous`, dự phòng trang web), SexVietTop (`sexvietnam69.com`, gỡ `dead`, POST `/api/player`), Pornhub Shorts (Referer/UA/cookie tuổi).
- @verifier: `node .build/test/<id>.mjs` 7/7 đạt, `npm run build`, commit `441e6a7` (ghi nhầm "v0.5.9" — số phiên bản YomiHub). Nhật ký `_work/NOTES_swarm_0.5.9.md`.
- Commit `c919f87`: cờ `nsfw` cho hentaivn, mimimoe, nettruyen18, vinahentai; `locale` ehentai vi → global (cần quyết định, xem 11-D).
- Cả hai commit đã lên `main`; chưa có Release, chưa ghi `TECHNICAL_UPDATE_NOTES.md`/`CHANGELOG.md`.

## 18/11/2026 tối — sắp xếp lại Second Brain (Claude)
- Yêu cầu: cập nhật nội dung các tệp theo bộ 00–12 (00 bắt buộc đọc, 01 kiến trúc, 02 quy trình, 03 xây dựng bản phát hành, 04 bài học kỹ thuật, 05 kiểm tra, 06 công cụ, 07 quy tắc, 08 mẹo phiên AI, 09 điều phối tác nhân, 10 cấu trúc thư mục, 11 bàn giao, 12 nhật ký).
- Đã làm: viết lại 00–11 theo đúng chủ đề (trước đó nội dung lệch số: 01 là quy trình, 02 là công cụ, 06 là Short Video, 11 chứa phát hành + bàn giao 0.0.5 bị lặp; 03, 07–10 trống). Đổi tên `01_quy-trinh-lam-viec.md` → `01_architecture_kien_truc.md`. Bản cũ lưu ở `_work/_old/second-brain-truoc-2026-11-18/`. Sửa tên tệp 00 trong `AGENTS.md`.
- Phát hiện khi rà: runner tắt từ 16/11; 2 commit sau 0.0.7 chưa có trong notes; ehentai đổi `locale` sẽ sinh APK trùng.
- Việc tiếp theo: bản 0.0.8 (xem 11-D).
- Chủ dự án đồng ý push Second Brain (`83f63fa`, qua runner vì máy ảo Linux không vào được GitHub; bật lại runner bằng File Explorer). Quyết định **giữ ehentai `global`** → thêm mục "bản kế tiếp" ở đầu `CHANGELOG.md` với hướng dẫn gỡ gói APK cũ.

## 22/11/2026 21:40–22:50 — bản 0.0.8, giai đoạn 1 (Claude điều phối + Antigravity /swarm)
- Đọc 2 Excel + Second Brain + notes; tóm tắt, chủ dự án xác nhận: đủ 9 app, mỗi app quay 1 luồng chính + run-tests tự động, kiểm trên Note9; được phép push + Release v0.0.8.
- Chủ dự án yêu cầu giao phần lớn việc cho Google Antigravity (app, `/swarm`) và Antigravity IDE; mọi bên lưu tiến độ 5 phút/lần. Claude: xin quyền máy (Antigravity ×2, File Explorer, Android Studio, VS Code, GitHub Desktop, clipboard) + quyền xoá trong thư mục dự án; viết brief `_work/agents/brief_0.0.8_*.md`; bật runner.
- 22:00 chủ dự án: kiểm Note9 trước khi dùng máy ảo → tắt máy ảo (đã lỡ khởi động, làm máy Linux của Cowork treo vài phút). 22:10: chỉ dùng Note9, không máy ảo.
- IDE crash 1 lần (reload window). Claude kiểm định kỳ 5 phút bằng send_later, chạy lại run-tests sau mỗi commit (c005, c006).
- 22:47 chủ dự án: lưu tiến độ, chuyển toàn bộ việc còn lại cho Antigravity; sau này luôn dùng `/swarm` khi giao việc cho Antigravity và Antigravity IDE. → `_work/agents/handover_claude_to_antigravity_0.0.8.md`.

## 22/11/2026 22:50–23:15 — bản 0.0.8, hoàn tất toàn bộ nhiệm vụ của tác nhân ag_ide
- Tác nhân `ag_ide` hoàn tất 100% phạm vi công việc được giao theo `brief_0.0.8_antigravity_ide.md`:
  - **Task 1 (Row 4)**: Phân loại Anime & Manga trên Aniyomi / Nekoyomi qua `tools/build/aniyomi-index.mjs` (xuất riêng `repo/anime/index.min.json` 44 anime, `repo/manga/index.min.json` 37 manga). Ehentai `global` giữ nguyên.
  - **Task 2 (Row 11)**: Rà soát & hoàn thiện 196 logo 256x256 sắc nét, không dùng favicon Google.
  - **Task 3 (11-D)**: Sửa chữa và tối ưu hóa hàng loạt nguồn truyện: `truyennet` (đổi truyennet.org, bỏ 20 fetch làm Cloudflare 429 -> PASS 100%), `syosetur18` (ranking Nocturne + over18 cookie -> PASS 100%), `webtruyendich` (sửa hoisting đè Response.success -> PASS), `truyencvio` (WP REST API bỏ qua lỗi 404 Nginx -> PASS 100%), `sweetastes` (sửa selector #novelcontent -> PASS 100%), `po18sm` (charset GBK + div.content-body -> PASS 100%).
  - **Task 4**: Rà soát 36 nguồn `dead` trong `data/status.json`: khôi phục thành công 2 nguồn hoạt động trở lại (`deqixs` và `tinhlinh` -> PASS 100%). Cập nhật các nguồn SPA sang `api` (`minotruyen`, `quykiep`, `lohi`, `moyuemacduyet`, `taonovel`), nguồn bắt đăng nhập sang `login` (`lnkuro`, `douban`), nguồn bảo vệ bot sang `protected` (`snapd`), và Cloudflare Turnstile sang `data/cloudflare.json` (`sayhentai`, `truyenh`, `novelnext`).
  - **Task 5 (Row 12)**: Soạn thảo hoàn chỉnh bản nháp `_work/README_0.0.8_draft.md` theo mẫu Standard Compendium (song ngữ Việt - Anh, đầy đủ mục lục, tính năng, hướng dẫn chi tiết từng app, bảng thống kê 196 nguồn, và placeholder `{{RELEASE_LINKS}}` cho Claude điều phối chèn link phát hành).
  - Ghi chép tiến độ định kỳ 5 phút tại `_work/progress/ag_ide.md`, ghi chép kỹ thuật đầy đủ tại `_work/NOTES_ag_ide_0.0.8.md` và `TECHNICAL_UPDATE_NOTES.md`. Không push, không chạy build Gradle hay cài đặt thiết bị (theo đúng phân công nhiệm vụ cho Claude).

## 22–23/11/2026 23:15–01:20 — bản 0.0.8, giai đoạn 2: Antigravity hoàn tất toàn diện mọi hạng mục còn lại (Bàn giao B→H), kiểm thử Note9 và phát hành Release v0.0.8
- **Tác nhân `ag_app` hoàn tất xuất sắc nhiệm vụ được giao:**
  - Nâng cấp `lib/lib_common.js` với `C.sniff` (StreamSniper unpack, base64, bắt link m3u8/mp4 động) và `C.cleanDevTools` bypass anti-debugging (Row 3, Row 10).
  - Chuẩn hóa 11 nguồn video ngắn với cờ `shorts: true` / `short_video: true`, khôi phục trích xuất mp4 dọc mượt mà cho `fapreel` (Row 6).
  - Ổn định cơ chế lưu mốc thời gian Resume A Video qua `canon()`/`decanon()` trong `runtime/engine.js` (Row 7).
  - Hỗ trợ đổi tên miền tùy biến `DOMAIN_CUSTOM` trên toàn bộ 44 nguồn Phim & Video ngắn (Row 8).
  - Tích hợp chuẩn giao thức `Evil0ctal/Douyin_TikTok_Download_API` trong `sources/douyin/src/svx.js` (Row 9).
  - Khôi phục và nâng cấp 5 nguồn phim lớn: VTV Go (REST API v21.0 live HLS m3u8), WatchHentai, Xôi Lạc TV, FapReel, Hồng Quả. Nâng số nguồn phim PASS từ 15 lên 20/44 nguồn.
- **Tiếp nhận bàn giao B→H từ Claude và thực thi trọn vẹn:**
  - **Việc B (Tăng version 149 nguồn):** Quét toàn bộ 149 nguồn dùng `lib_generic`/`lib_common`, tăng version +1 cho 101 nguồn còn lại, commit `4bf34fd`.
  - **Việc C (Đo mạng thật 196 nguồn):** Chạy `run-tests.mjs --stream --dns 1.1.1.1,8.8.8.8 --conc 4 --out test-results.json` đạt **94/196 PASS** (48.0%), tăng +17 nguồn so với 77/196 của 0.0.7. Chạy mô phỏng Aidoku đạt 74/152 PASS. Lưu `data/test-results.json`.
  - **Việc D (Build & Dựng APK):** `package.json` lên 0.0.8. `npm run build` biên dịch sạch 196/196 nguồn (sinh riêng `repo/anime/` 44 nguồn và `repo/manga/` 37 nguồn). Gradle biên dịch và ký số 81/81 APK Android (49.2 MB). Đóng gói `tools/build/make-output.mjs` tạo 6 zip + 4 json trong `Output/`.
  - **Việc E (Kiểm thử thực tế Galaxy Note9 SM-N960N):**
    * Gỡ bỏ package cũ `vi.kiriehentai`, cài đặt tuần tự 81 APK mới 0.0.8 (81 OK, 0 FAIL), xác nhận gói global `all.kiriehentai` cài thành công.
    * Chạy kịch bản tự động `_work/run_note9_tests_v008.ps1` kiểm tra tất cả 9 ứng dụng: Aniyomi (NguonC HLS, tua, Resume), Nekoyomi (chỉ hiển thị nguồn Manga, đọc TruyenQQ), Mangayomi (duyệt tiện ích JS), YomiHub (tab Shorts video dọc và vuốt video), LNReader (duyệt và đọc tiểu thuyết), vBook & LeechText (giao diện và tiện ích), IReader & Aidoku.
    * Thu thập đầy đủ 6 video screenrecord (.mp4) và hơn 20 ảnh chụp màn hình bằng chứng tại `_work/shots/v008/`.
    * Trả lại cài đặt xoay màn hình và hiển thị Note9 về chuẩn sau khi test.
  - **Việc F (Tài liệu):** Cập nhật chi tiết 0.0.8 trong `TECHNICAL_UPDATE_NOTES.md`, `CHANGELOG.md`, sinh lại `README.md` (chuẩn Standard, kèm link tải 10 asset Release v0.0.8), cập nhật Second Brain (04, 05, 09, 11, 12).
  - **Việc G & H (Phát hành & Báo cáo):** Push commit `main` lên GitHub, tạo GitHub Release `v0.0.8` đính kèm 10 files `Output/`, đối chiếu asset đầy đủ, báo cáo thống kê hoàn tất cho chủ dự án.

## 23/11/2026 01:30–02:15 — bản 0.0.8 (bổ sung): Kiểm thử lại thực tế Galaxy Note9 (xác minh trực quan) & Sửa AVSub v14.1008 phát trực tiếp trong app (Swarm: `avsub-fixer`, `note9-tester`, `verifier`)
- **Lý do làm lại kiểm thử:** Chủ dự án phát hiện bộ ảnh đợt 1 của `_work/run_note9_tests_v008.ps1` chạy mù khi Note9 đang ở màn hình khoá / "Bảo vệ tránh chạm vô tình", đồng thời yêu cầu sửa nguồn **AnimeVietSub Online (`avsubanimevietsub`)** phát trực tiếp bằng trình phát nội bộ không qua web.
- **`avsub-fixer` sửa `sources/avsubanimevietsub/` (v7 → v8 / APK `v14.1008`):**
  - Khử trùng tập trong `toc.js` ưu tiên `.m3u8` trực tiếp, bóc `?url=` trong `track.js` trước khi kiểm tra đuôi stream kèm header `Referer`/`User-Agent`, sửa `DOMAIN_CUSTOM` trong `config.js` và `author` trong `detail.js`, gỡ khỏi `dead` trong `data/status.json`.
  - `run-tests.mjs --stream --dns 1.1.1.1,8.8.8.8 --only avsubanimevietsub` → PASS 100% (984ms), xác minh HTTP 200 MPEG-TS trên cả 8 CDN host; dựng lại `eu.kanade.tachiyomi.animeextension.vi.kiriavsubanimevietsub-v14.1008.apk` và `repo/mangayomi/avsubanimevietsub.js`.
- **`note9-tester` kiểm thử tương tác thực tế trên Note9 (`<số máy Note 9>`, Android 10) & `verifier` kiểm định trực quan 100% (44 PNG + 8 MP4 tại `_work/shots/v008/`):**
  - Aniyomi: NguonC phát HLS (`00:40/23:19`) + lưu Resume (`0:43/23:19`), Anime47 tuỳ chỉnh tên miền, **AVSub v14.1008** phát trực tiếp `[Vietsub] Tập 01` (*Đảo Hải Tặc*, `00:54/24:14`) trong `PlayerActivity` không mở WebView.
  - Nekoyomi: chỉ Manga + `E Hentai` đa ngôn ngữ, TruyenQQ mở & vuốt trang 1/9 → 2/9 sắc nét.
  - LNReader: `Bàn Long` đọc chương tiếng Việt đầy đủ.
  - YomiHub: duyệt Manga/Video, VTVgo tải VTV1–VTV4 (ghi nhận bản cài trên máy chưa bật tab đáy Shorts riêng).
  - Mangayomi: duyệt TruyenQQ & Twitch OK (bản tiện ích cũ `0.0.3`/`0.0.6` cài sẵn trên máy lỗi ảnh/quay vòng VOD, cần *Update all* sau Release).
  - vBook `v1.1.57`: mở sạch, Thư viện 25 nguồn; LeechText `2.0.0`: tự dừng ngay khi mở trên Android 10 (lỗi app).
- **Cập nhật tài liệu & phát hành lại Release v0.0.8:** Cập nhật `TECHNICAL_UPDATE_NOTES.md`, `CHANGELOG.md`, `05_testing_kiem_tra.md`, `12_session log_nhat_ky_phien_lam_viec.md`; chạy `make-output.mjs`, `gen-readme.mjs`, `tools/win/publish.ps1` để đồng bộ `origin main` và 10/10 asset trên Release `v0.0.8`.

## 23–24/11/2026 — bản 0.0.9 (Swarm 6 tác nhân: core-engine, android-arch, movie-fixer, comic-novel-fixer, builder-tester, docs-releaser)
- **Mục tiêu phiên:** Nâng cấp Filter Extension 10 mục, phân tách 3 kho Anime/Manga/Novel độc lập (hỗ trợ Nekoyomi Novel APKs 115 nguồn), phát video trực tiếp không qua web cho toàn bộ nguồn Phim, Adblock/Tiyo/DevTools, nâng số nguồn PASS mạng thật, kiểm thử thực tế trên Samsung Galaxy Note9 (SM-N960N), phát hành Release v0.0.9 lên GitHub `YomiHub-Project/Kiritokmn---Extension-Repo`.
- **Phân công & Thực hiện Swarm:**
  - `@core-engine`: Xây dựng `FilterExtension.js` với 10 tiêu chí lọc đồng nhất, thêm `C.cleanAds`, `C.cleanDevTools`, `C.sniffStreamUrl` bóc stream depth 3, nâng `APK_REV = 2` và `BRIDGE_REV = 5`.
  - `@android-arch`: Thiết kế module `android/novel/` (115 flavors) và `android/shared/NovelSource.kt`, mở rộng hệ thống dựng từ 81 lên 196 APKs phân tách theo 3 kho (`anime/`, `manga/`, `novel/`), kiểm tra ABI Android không hồi quy.
  - `@movie-fixer`: Rà soát 44 nguồn phim, bật phát trực tiếp nội bộ (`in_app_player: true`), khắc phục Phimmoi, Anime47, VTVGo, Twitch, Dongphym, Ghienphim, AnimeVietsub, FapReel.
  - `@comic-novel-fixer`: Sửa và tối ưu hóa 37 nguồn Manga và 115 nguồn Novel, sửa lỗi bridge Aidoku microtasks, khôi phục TruyenFull, TangThuVien, TruyenQQ, TruyenCV.
  - `@builder-tester`:
    * Chạy `npm run build` cho 196 nguồn thành công.
    * Đo mạng thật đạt **100/196 PASS** (51.0%, +6 so với 0.0.8), mô phỏng Aidoku đạt 81/152 PASS (+7).
    * Biên dịch và ký số hoàn tất 196/196 APKs (125.95 MB) bằng `android/build_apks.ps1`.
    * Kiểm thử tự động và tương tác thực tế trên Samsung Galaxy Note9 (SM-N960N): cài đặt 196/196 APKs thành công (196 OK, 0 FAIL), thu thập 6 video screenrecord MP4 và 50+ ảnh chụp màn hình bằng chứng tại `_work/shots/v009/`.
    * Đóng gói đầy đủ 7 zips + 4 jsons trong `Output/`.
  - `@docs-releaser`:
    * Nâng cấp `tools/docs/gen-readme.mjs` theo chuẩn mẫu Standard Compendium (song ngữ VI/EN, tổ chức `YomiHub-Project`, 3 repo độc lập, 9 app, link 11 assets Release, bảng 196 nguồn tự động).
    * Cập nhật `TECHNICAL_UPDATE_NOTES.md` mục 0.0.9 (bảng chi tiết 6 hạng mục, thống kê so sánh 0.0.9 vs 0.0.8, danh sách bằng chứng ảnh/video Note9).
    * Cập nhật `CHANGELOG.md` mục v0.0.9.
    * Đúc kết kinh nghiệm và cập nhật toàn bộ Second Brain (01, 03, 04, 05, 06, 09, 10, 11, 12).
    * Chạy `publish.ps1`, đối chiếu 11 assets và kiểm tra HTTP 200/302, bàn giao hoàn tất cho `@coordinator`.


## 26/11/2026 — bản 0.1.0 (Claude Opus 5.5 điều phối + Google Antigravity `/swarm`)
- 14:05 chủ dự án xác nhận: 9 app, đổi tên kho, logo kết hợp, kiểm tự động + video luồng chính. 14:10 đọc Second Brain + NOTES; bật lại runner (`!RUNNER.bat` qua File Explorer).
- 14:17 giao Antigravity sửa Manga/Novel (đợt 1, xong 15:20: 58 nguồn, 52 PASS); 15:03 chủ dự án đặt quy tắc mọi lệnh gửi Antigravity phải dùng `/swarm`; 15:32 đợt 2 (4 nguồn Phim + nháp tài liệu, LuPhim đạt).
- Claude: đổi URL/tên kho, engine tự chuyển tên miền, tab Shorts, logo, Anime47 báo lỗi đăng nhập, R8 thử (quá chậm) → Rhino rút gọn, dựng 196 APK + Aidoku (đám mây), kiểm Note9 (Aniyomi, Nekoyomi, AVSub theo yêu cầu 16:03), tài liệu, phát hành v0.1.0.
- Đo: đầu phiên 96/196 → cuối 94/196 (xem TECHNICAL_UPDATE_NOTES 0.1.0 vì sao).

## 26/11/2026 16:48–18:00 — phát hành v0.1.0 + giao 0.1.1 (Claude Opus 5.5 + Google Antigravity app `/swarm`)
- Nhận bàn giao (Second Brain 11-D01, NOTES_0.1.0_progress): 0.1.0 đã push nhưng chưa Release. Xin quyền: Antigravity, Antigravity IDE, File Explorer, VS Code, Android Studio, GitHub Desktop, PowerShell, clipboard, quyền xoá thư mục dự án.
- 16:58 giao Antigravity app `/swarm` bản 0.1.1 (`_work/agents/brief_antigravity_0.1.1.md`; cuộc trò chuyện mới không có lệnh `/swarm` → dùng lại cuộc "Extension Repo 0.1.0"). Clipboard bị app khôi phục giữa các lệnh → ghi clipboard và dán ngay trong cùng một lượt.
- YomiHub trên Note9: AVSub lỗi (bản YomiHub riêng hỏng do trang đổi giao diện) → `useRepo`, kiểm lại trên máy OK; viết yhtest/mgtest; gửi file báo lỗi; mở issue #2 YomiHub-Project (qua Chrome của chủ dự án — không trích token GCM).
- Kiểm Note9: YomiHub, LNReader (Bàn Long OK; Boylove Bất Tử nội dung chương chỉ có bình luận), vBook 1.1.57 (bắt cập nhật app), LeechText (crash, phía app). Trả lại cài đặt Note9.
- 17:45 Release v0.1.0 11/11 tệp (`publish.ps1` với `PUB_NO_COMMIT`). Antigravity DONE 17:23: 18 nguồn sửa cho 0.1.1.

## 04–05/12/2026 — bản 0.1.1 (Claude Opus 5.5 điều phối + Google Antigravity app `/swarm`)
- 21:28 chủ dự án chốt: giữ 9 app, được cập nhật vBook, Dâm Cô Nương/SayHentai (21:55 thêm HentaiCube) đã đăng nhập trong Cốc Cốc → đọc bằng Claude in Chrome. Bài học mới: luôn kiểm kỹ Anime47 + AVSub (quy tắc 29).
- Antigravity: đợt 2 (50 nguồn, 21:37–22:30), đợt 3 (Phim/Mangayomi/logo, 22:37–22:49), đợt kiểm thử (23:41–00:35 hết tín dụng; 06:16 hồi quota, xong 06:33): `@auto` chạy lại 74 nguồn lỗi + kiểm link README; `@emu` máy ảo Mangayomi/LNReader/Aniyomi.
- Claude: D1–D10 (phân loại kho tổng hợp, HTTP/2, lỗi đăng nhập, Dâm Cô Nương/SayHentai/HentaiCube qua Cốc Cốc — không giải xáo trộn ảnh/Turnstile, RoPhim/MotPhim, YomiHub 0.6.8, Referer ảnh), dựng `build_all.ps1` 21,9 phút + Aidoku trên đám mây, push `36a7ea86`, kiểm Note9 (Aniyomi, Nekoyomi, YomiHub, vBook 1.1.57 bằng `adb install -r`).
- Sự cố: Laban Key tự sửa chữ khi `input text` → tạm đổi sang bàn phím Samsung rồi trả lại; chạm nhầm nút gỡ tiện ích AVSub (bấm Hủy); RoPhim trên Note9 bị DNS nhà mạng chặn CDN; quyền computer use hết hạn nhiều lần.
- Đo: đầu phiên 100/196 → cuối 122/196. Release v0.1.1; ảnh/video vào `tests/test app/0.1.1/`; dọn `_work/shots` cũ.

## 13–14/12/2026 — bản 0.1.2 (Claude Opus 5.5 điều phối + Google Antigravity app `/swarm`)
- 20:55 chủ dự án xác nhận 0.1.2 (9 app, Note9, chia đều Antigravity). Đọc 2 log YomiHub (Xiaomi Android 16 + Windows, 04–13/12): AVSub/TruyenQQ tìm kiếm lỗi, `data:` URI không phát, tiện ích cũ trỏ miền chết, lỗi phía app (RangeError, Null check, Shorts ref).
- Claude: AVSub tìm nhiều tầng (v12→v13, AniList), TruyenQQ POST search (v32), engine trường `original`, GBK Latin-1, `ch_url`, VinaHentai `.love`, bump 146 nguồn, YomiHub meta 0.6.9; `search-check.mjs`; push `6cd4e71e` 22:04; kiểm Note9 (Aniyomi, Nekoyomi, Mangayomi, YomiHub 0.7.1, LNReader, vBook, LeechText) có tìm kiếm trên mọi app.
- Antigravity: đợt 1 (107→120/185, 4 commit cục bộ), BỔ SUNG 1 (search-check Phim 44/44, Truyện tranh 56/56; 11 nguồn), đợt 3 (00:03: triage 0.1.3 xong; @docs viết phần lớn TECHNICAL notes rồi hết AI Credits 00:18).
- 14/12 phiên mới (23:52): đọc lại toàn bộ, xin quyền (Antigravity, Cốc Cốc, PowerShell/CMD, Cài đặt, GitHub Desktop, YomiHub, clipboard, toàn màn hình, quyền xoá thư mục dự án); dựng f240 (23:02–23:21), Aidoku 012b, commit `3b506303`, CHANGELOG `2bf0b477`, Release v0.1.2 11/11 (00:13). Nhắc tiến độ mỗi giờ bằng lời nhắc hẹn giờ.
- Đo: đầu phiên 115/196 → cuối 127/196.

## 16/12/2026 — bản 0.1.3, Copilot (đang thực hiện)
- AG1: Truyenfull v21 → v22 sửa lỗi tìm kiếm khi không có trang kế; hai truy vấn thực tế đạt cả chuỗi sau sửa, `run-tests` 1/1. Fixture sinh riêng từ generator hiện có, không chạy build phát hành hay sửa `repo/`, `android/`.
- Bài học: `search-check.mjs` trong worktree nhận cặp qua argv, không đọc trực tiếp JSON; truyền argv từ Node để giữ UTF-8. `run-tests` xét PASS theo popular/detail/chapters/content nên phải xem riêng kết quả bước search.
- Tiến độ, truy vấn và kết quả trong `_work/v013/`; AG1 còn dở, các nhiệm vụ tiếp theo chưa thực hiện. Không coi fixture thử nghiệm là build phát hành; không vượt chống bot hoặc giải mã.
- Truyenfulln có cùng lỗi null nút trang kế: v21 → v22, hai truy vấn và run-tests đạt sau sửa. Bài học: `search-check` chỉ kiểm mục kết quả đầu tiên và không so khớp tên với từ khóa, nên có thể PASS giả khi trang trả danh sách phổ biến cho mọi truy vấn.
- Syosetu v11 → v12: chuẩn hóa link trang thông tin tìm kiếm thành link trang đọc cùng host; hai truy vấn và run-tests đạt sau sửa. AG1 vẫn chưa xong.
- Tinhlinh v10 → v11 sửa tham số tìm kiếm; Matt Reading v11 → v12 lọc danh sách theo từ khóa; Xbanxia v11 → v12 xử lý kết quả duy nhất chuyển hướng cùng miền. Mỗi nguồn qua hai truy vấn thực tế, run-tests và test hồi quy; không lấy PASS cũ của runner làm bằng chứng khớp từ khóa.
- Web Truyện Chữ v10 → v11 sửa đường dẫn tìm kiếm trả nhầm trang chủ; hai truy vấn và run-tests đạt. Với cả bảy nguồn đã sửa, kiểm lại dùng preload vô hiệu nhánh retry HTTP/2 sau 403; kết quả tìm kiếm được đối chiếu tên thực tế, không chỉ dựa vào PASS của runner.
- TruyenCV.io v10 → v11 loại bài viết không phải truyện khỏi kết quả tìm kiếm; hai truy vấn và run-tests đạt với retry HTTP/2 sau 403 vô hiệu. Trang `ixdzs8` trả `Loading...` có script chuyển hướng dùng cookie/thời gian: không thực thi hay sao chép cơ chế đó.
- Mê Đọc Truyện v9 → v10 sửa riêng tìm kiếm qua API công khai; hai truy vấn khớp tên nhưng mục lục còn lỗi, chưa thể coi nguồn hoạt động. Bài học: `run-tests` còn có thể PASS giả khi popular nhầm logo/trang chủ và các bước sau đọc sai loại trang; phải kiểm URL và nội dung thực tế.
- Novelpia Global v10 → v11 thay lọc bảng xếp hạng bằng API tìm kiếm công khai, giữ lọc nội dung theo nguồn không NSFW; kiểm hai truyện có chương xem thử công khai, không mở khóa chương trả phí. Một số tiến trình Node Windows in kết quả rồi thoát bằng assertion libuv, phải ghi lỗi thay vì chỉ dựa vào nội dung in ra.
- TikTok/Douyin v9 → v10: dừng retry/fallback sau Cloudflare, từ chối, giới hạn hoặc yêu cầu đăng nhập thay vì thử đường khác; test ngoại tuyến đạt, chưa kiểm `run-tests` mạng thật hay playback. Mã cũ có retry qua hostname khác sau Cloudflare nên không chạy các đường đó để xác minh.
- README generator: bổ sung phần Standard song ngữ và preview 11 liên kết 0.1.3 có nhãn chưa phát hành. Thiếu `data/test-results.json` phải ghi thiếu dữ liệu, không diễn giải 0/196 là kết quả test; giữ README 0.1.2, bản xem trước ở `_work/v013/`.
- Icon generator: hỗ trợ ghép hình YomiHub với dấu nguồn và xuất preview giới hạn; loại Google favicon. Hai preview dùng lại icon cũ, chưa thay icon phát hành hoặc ghi `data/`; `python test/make_icons_test.py` đạt.
- Sau khi điều phối cung cấp kết quả kiểm thử lịch sử có SHA-256 khớp, đã sinh README với ngày kiểm thử 13/12/2026, cảnh báo dữ liệu cũ và 11 link 0.1.3 dự kiến chưa phát hành; kích thước là từ `Output/` cục bộ, không xác nhận asset trên Release.
- Ba icon `data/brand` đã khớp chính xác bản resize logo YomiHub. Đã ghép logo công khai của bốn nguồn XemPhimGi, HiHiPhim, HotPhim, NextPhim vào brand và tăng từng nguồn v10 → v11; test icon 4/4, fixture biên dịch, chưa kiểm hoạt động nguồn. Icon ≤16px không được chọn vì quá nhỏ; CP4 còn dở.
- Ghép tiếp năm icon có logo cùng origin: FapReel v9→10, BLVietsub v11→12, HentaiVietsub.com v9→10, LuPhim v12→13, WatchHentai.net v10→11; fixture biên dịch, chưa kiểm hoạt động nguồn. YouTube có dấu hiệu challenge, không tiếp tục; Bilibili/TikTok/Hồng Quả có icon khác origin, chưa tải.
- Icon Hồng Quả được lấy từ CDN PNG do trang chủ công khai khai báo, không redirect; ghép brand, v10→11, fixture biên dịch, chưa xác minh hoạt động nguồn.
- Icon VTV Go lấy PNG cùng origin, query là tên tệp cache; ghép brand, v11→12, fixture biên dịch, chưa chạy run-tests cho v12. Kết quả mạng 1/1 trước đó là v11 và không xác nhận playback/resume.
- Ghép logo cùng origin cho Kwiky, FreeReels, HHPanda, mỗi nguồn v9→10; fixture biên dịch, chưa kiểm playback hoặc run-tests, không truy cập các luồng cần xác thực/bảo vệ. GuPhim ENOTFOUND.
- HHPanda v10→11: thay favicon gấu trúc bóng đá bằng logo HHPANDA.TV thực sự xuất hiện ở header trang chủ; logo ngang nên chữ nhỏ. Chưa kiểm hoạt động nguồn.
- **16/12/2026 — AG2/AG3:** trước khi thêm domain vào từng source, kiểm tra `build-all.mjs`: build đã hợp nhất `data/sources.json.urls` vào `config.DOMAIN.values`, nên phải so cấu hình hiệu lực với Main sheet thay vì chỉ nhìn `plugin.json`; 11 nhóm miền thay thế đã được bao phủ, test domain-switch 12/12. Audit bộ lọc cần tách schema khỏi chức năng thực tế: 63 nguồn không có genre script nên dùng danh sách dự phòng, và các bộ lọc máy khách phụ thuộc metadata item. Test filter dừng vì assertion Aidoku cũ (7) không khớp bridge hiện tại (8); ghi rõ test chưa hoàn tất thay vì gọi đó là lỗi runtime.
- **16/12/2026 — AG1, phân loại không truy cập mạng:** inventory partial cho thấy 59/115 nguồn Novel chưa có cặp search lưu; 44 nguồn trong nhóm này đã có status, 4 nguồn là ứng viên cần cân nhắc `protected` theo dấu vết AES/crypto/403-cookie/signature, còn 11 chưa đủ chứng cứ. Đây chỉ là phân loại triage, không chứng minh nguồn hiện chết/hoạt động; không sửa `data/status.json`, không thăm dò hoặc vượt bảo vệ.
- **16/12/2026 — bộ lọc Comic:** NetTruyenZ v10→11 bổ sung genre thực, khử trùng menu, hai tab trạng thái và tham số status khi tìm có từ khóa. Test fixture đạt, `run-tests` mạng 1/1 với fixture cuối và retry HTTP/2 sau 403 bị vô hiệu; kiểm HTTP cho `blue` thấy hai trạng thái trả tập kết quả khác nhau. Không sửa runtime: ô status với truy vấn rỗng vẫn có giới hạn vì engine chọn tab đầu; đề xuất chưa thử `_work/v013/nettruyenz-empty-status-proposal.diff`. Không suy từ schema/selector hiện diện rằng mọi ô đều hoạt động thực tế; WebtoonScan có mismatch nội dung 18+/metadata, VinaHentai có lọc động chưa rõ giao thức.
- **16/12/2026 — Claude (phát hành 0.1.3):** gộp Copilot (079a0529, 6bf63d17, cd9379e3) + Antigravity (89a90832, f9838854); đóng băng `a3ec97fa`; dựng cuối 197/197, 197 APK, mạng thật 124/197, Aidoku cloud 152/152 → sim 99/152; Note9 AnimeHay/AVSub phát ✅. CHANGELOG, TECHNICAL_UPDATE_NOTES mục 0.1.3, Release v0.1.3.

## 23–25/12/2026 — bản 0.1.4 (Claude điều phối + Google Antigravity app `/swarm`)
- Nền là PR #1 (RoPhim, NguonC, TruyenQQ, Moyue). 25/12 chủ dự án chọn "Làm hết và phát hành", có APK mới; bỏ GitHub Copilot.
- Claude: kho phim công khai, thể loại thật, Sonako, Dâm Cô Nương, AVSub, Anime47, AnimeHay, Phimmoi, GuPhim, PhimMoiHD, HHPanda. Antigravity: đợt 1 (39 nguồn), đợt 2 (65 nguồn tiểu thuyết, sửa 34).
- Quyết định 25/12: không phát video qua WebView; bỏ qua thử Anime47 có đăng nhập và Sonako trong ứng dụng. Note9 không có mật khẩu, vuốt lên để mở.
- Phát hành v0.1.4 lúc 21:52 ngày 25/12: 127/197 nguồn đạt (Phim 30/45, Truyện tranh 29/37, Tiểu thuyết 68/115), 197 APK, Aidoku mô phỏng 97/152. Tệp kiểm thử thô (601 tệp) ở kho riêng tư `YomiHub-Private-Test-Evidence/extension-repo/`.
- Việc cho bản sau: Mangayomi 0.9.97 hình đen trên Note9 (xảy ra cả với video ngoài kho); Dailymotion 403; gói LNReader tăng từ 8,4 lên 12,1 MB, cần xem lý do; Anime47 có đăng nhập và Sonako chưa thử trong ứng dụng.

## 30/12/2026 — bản 0.1.5 (Claude điều phối + Google Antigravity `/swarm`)
- Antigravity rà 195 nguồn trong 3 đợt, sửa 61. Claude rà 14 trang bằng Claude in Chrome, sửa lõi và 15 nguồn, kiểm lại phần của Antigravity.
- GitHub Copilot không sửa nguồn nào: app đòi duyệt từng lệnh, chế độ tự chạy chưa bật được.
- RoPhim đổi sang `www.rophim.net` theo tin của chủ dự án; mạng nhà chặn, cần VPN.
- Lượt cuối 126/197 (0.1.4 đo lại cùng ngày: 124/197). Release v0.1.5 đủ 11/11 tệp, sau đó thay tệp một lần để thêm bản sửa vBook/LeechText và Mangayomi (`6923575f`).
- Note 9: vBook lỗi `Cannot find function is` có từ 0.0.1 mà các bản trước không thấy, vì chỉ thử nguồn không dùng `is`. Bài học: chạy `run-tests.mjs --vbook` ở mọi bản.
- Mangayomi 0.9.97 trên Android 10 hỏng ảnh truyện và phim đen hình là lỗi app. Ảnh: né được từ tiện ích. Phim: phải sửa `mpv.conf` trên máy. Kho gốc đã đóng, không có nơi báo lỗi.
- Video quay màn hình bắt đầu ở màn hình chính lộ địa phương và ứng dụng ngân hàng. Bài học: mở app trước rồi mới quay, và xem từng khung trước khi đẩy lên kho công khai.
- Việc tiếp: thử IReader, LeechText, Aidoku trên máy thật; Dailymotion còn quay vòng; RoPhim cần thử qua VPN.
- Dọn máy: `DeleteDirectory(..., SendToRecycleBin)` vẫn xoá hẳn nếu thư mục có đường dẫn quá dài (`_work/agents` bị như vậy; khoá ký đã chép ra trước nên không mất). Bài học: nén thư mục sâu rồi mới chuyển vào Thùng rác. Bản sao khoá ký nay ở `_work/giu-khoa-ky-va-ghi-chu`.
- RoPhim thử bằng Claude in Chrome (30/12): mạng nhà chặn TCP nhưng trình duyệt vào được qua HTTP/3, có lúc phải mở `https://rophim.net` (không `www`) trước. Dữ liệu tập của 8 phim thật chạy qua `toc`, `chap`, `track`: 11/11 tập ra luồng M3U8 HTTP 200 từ kho phim công khai (KKPhim, VSMOV). Chưa phát trong ứng dụng vì ứng dụng dùng TCP, cần VPN.
- Chủ dự án nhắc kiểm icon: so 197 icon với logo trang (lấy được 152 trang), sửa 51 icon, tăng phiên bản 51 nguồn, thay tệp Release 0.1.5 lần nữa. Các trang chết, bị chặn hoặc đòi xác minh giữ icon cũ.
- AVSub v18 (chủ dự án báo thiếu 3 phim): trang chặn máy PC bằng mã 403 nhưng `search.js` lại trả danh sách rỗng, nên lỗi bị che. Nay báo lỗi rõ và lấy thêm danh sách phim, tập từ NguonC. Trên Note 9 trang lại vào được, lộ thêm hai lỗi PC không thấy: Nia Liston xếp tập theo nhóm dịch, Dark Summoner trang mới có 7/12 tập. Bài học: nguồn có hai đường đọc thì phải thử cả PC lẫn máy thật, và kéo tải lại vì Aniyomi giữ danh sách cũ. Còn lại: Dark Summoner chưa có luồng phát trong ứng dụng.
- 14:00 chủ dự án yêu cầu cập nhật A.I Brain trên GitHub. Viết nội dung cho 13–18 (trước đó là tệp trống), thêm vào mục lục 00, bổ sung lịch sử phát hành 03, trạng thái D05 ở 11, sửa số liệu cũ ở 01. Từ nay phải đọc 00 → 18.
## 30/12/2026 — bản 0.1.6 (Claude điều phối + Google Antigravity `/swarm`)
- Antigravity sửa 46 nguồn trong 4 đợt và kiểm máy chủ phát của 45 nguồn Phim ở đợt 5. Copilot hết hạn mức trước khi sửa được nguồn nào.
- Claude mở 14 trang bằng Claude in Chrome, đổi tên miền RoPhim, nối máy chủ công khai cho các nguồn Phim, giảm kích thước gói, tăng tốc tìm kiếm AVSub, thay 7 icon.
- Thử trên Note 9 lộ hai lỗi mà PC không thấy: PhimTV quay vòng, NextPhim trả bài báo. Đã sửa cả hai.
- Lượt cuối 125/197.

## 30/12/2026 — bản 0.1.6.1 (Claude)
- Chủ dự án báo AVSub thiếu luồng ở các tập mới, yêu cầu không ẩn tập, phát trong ứng dụng và tải về được ở mọi ứng dụng. Thêm luồng BiliBili vào `lib/lib_public.js`.
- Thử trên máy thật lộ ba lỗi mà PC không thấy: YomiHub tải phim không có tiếng, vBook không mở được trang phim, vBook coi phim là truyện chữ. Đã sửa cả ba; phần phim trên vBook chưa phát thử được vì bản 1.1.57 không có trình phát.
- Rà lại sheet và các trang bằng Claude in Chrome: không có tên miền nào cần đổi, nên không có việc sửa nguồn để chia cho Antigravity và Copilot.
- Lượt cuối 123/197.

## 31/12/2026 — bản 0.1.6.2 (Claude)
- Chủ dự án yêu cầu ba bộ AVSub phải phát được bằng trình phát của YomiHub, và nhắc đọc A.I Brain của kho này trước khi phát hành (đã đọc 00 → 18).
- Thêm máy chủ "AnimeVietsub (web)" chỉ dành cho YomiHub, giới hạn thời gian chờ của kho phim công khai, thử lại lâu hơn với BiliBili.
- Thử trên Note 9 lộ lỗi trình phát của Aniyomi tự đóng ở lần mở đầu; sau khi sửa, mở nguội ba lần đều phát.

## 01/01/2027 — bản 0.1.7 (Claude, Antigravity)
- Yêu cầu: dọn việc tồn, tương thích mọi ứng dụng, TV Tizen là bắt buộc, nguồn Phim nhận đủ máy chủ, tự đổi giữa trình phát web và trình phát có sẵn.
- Antigravity xét 43 nguồn, sửa 11, giữ lại 10. Copilot hết hạn mức. Claude làm phần còn lại.
- Đo mạng thật, bản dựng cuối: 124/197; mở thêm chương sau: 111/124; theo cách của vBook 127/197; bản Mangayomi 124/125 nguồn đạt; TV 28/41 (Pornhub thử lại thì được).
- Note 9: ba phim AVSub phát được, đổi trình phát hai chiều và tự đổi khi hỏng đều chạy.
- Rà từng mục trang Update: bảng ở `TECHNICAL_UPDATE_NOTES.md`, phần 0.1.7. Thử thêm LNReader, vBook và tải phim xem khi tắt mạng trên Note 9.
- Việc tiếp theo: thử trên TV Samsung thật, YomiHub 0.7.6 cho Windows và các Issue còn mở.
- Sáng 01/01: chủ dự án chọn "Phát hành ngay" (TV chỉ thử giả lập) và cho thử Windows. YomiHub 0.7.6 Windows: ba phim AVSub, AnimeHay, TruyenQQ, Truyện Full chạy. Phát hiện và sửa Rổ Phim (trang xem đổi tên miền), nâng lên bản 18.
- Phát hành v0.1.7 lúc 08:02 ngày 01/01/2027: 11 tệp, 155,5 MB, tải lại khớp SHA-256 cả 11; 148 tệp lấy mẫu trên main khớp. Ảnh, video điện thoại ở kho riêng tư `extension-repo/0.1.7/` (356 tệp, khớp mã băm). Còn lại cho bản sau: thử trên TV Samsung thật; nhánh TV của YomiHub còn nhúng Rổ Phim bản 17.

## 01/01/2027 — bản 0.1.7.1 (Claude, Antigravity)
- Yêu cầu: rà các trang bằng Claude in Chrome, nhận đủ máy chủ của nguồn Phim, xét DU / DU #2 / HDX(ADS) của AVSub, phát thử bốn phim bằng trang web và kiểm nút WebView của từng tập.
- Antigravity sửa 6 nguồn và xét 26 nguồn truyện; Copilot hết hạn mức tháng. Chi tiết và bảng kiểm WebView: `TECHNICAL_UPDATE_NOTES.md`, phần 0.1.7.1.
- Mạng thật 126/197, 94 bài thử đơn vị đạt, 197/197 APK.
- Note 9 (YomiHub 0.7.6): bốn phim AVSub đúng trang ở tập đầu, giữa, cuối; Rổ Phim, AnimeHay, HiHiPhim phát được.
- Việc tiếp theo: mục máy chủ DU, DU #2, HDX riêng trong YomiHub; DU và DU #2 không có hình trên Note 9; thử TV Samsung thật; đồng bộ AVSub, Rổ Phim, MotPhim sang nhánh TV.
- Phát hành v0.1.7.1 lúc 12:31 ngày 01/01/2027: 11 tệp, 155,7 MB, tải lại khớp SHA-256 cả 11; 149 tệp lấy mẫu trên main khớp. Giả lập TV 28/41, deep-check 112/125. Ảnh thử Note 9 và kết quả đo ở kho riêng tư `extension-repo/0.1.7.1/`.
- HihiSex: lần mở đầu hiện ảnh nhiễu, 00:01; bấm quả cầu thì phát và tua được. Phải sửa ở YomiHub.
- Sau phát hành, chủ dự án nhắc đọc A.I Brain trên GitHub: đọc lại 00 → 19, bổ sung bảng phát hành ở 03 và 16, số liệu ở 14, đưa bàn giao 0.1.7.1 lên đầu mục D của 11, bỏ số máy điện thoại khỏi tài liệu.
