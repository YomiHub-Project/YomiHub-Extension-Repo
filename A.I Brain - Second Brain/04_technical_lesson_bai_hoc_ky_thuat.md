# 04 – Bài học kỹ thuật

## A. Sửa nguồn nhanh và đúng
- Vòng làm việc: `node tools/test/run-tests.mjs --record <dir> --only a,b` (Windows, mạng thật) → kéo `<dir>` về → `--replay <dir>` (máy đám mây) cho kết quả **giống hệt**. Khoá bản ghi = sha1(method + url + body). URL chưa có trong bản ghi báo `replay miss` (HTTP 0) và nằm trong `_misses.json`; vòng record sau sẽ lấy.
- `node tools/test/one.mjs <id> [--replay <dir>] [--dns 1.1.1.1]` in từng bước popular → search → detail → chapters → nội dung, kèm URL. Dùng để tìm đúng trang cần xem.
- Sửa `config.js` (mẫu generic) bằng `patch.py` (đọc/ghi khối `var G = {...}` JSON). Đổi tên miền dùng `set_domain()`: sửa **cả** `plugin.json` (metadata.source, DOMAIN.default/values, regexp) **và** BASE_URL trong config.js. Chỉ sửa config.js thì DOMAIN mặc định trong plugin.json vẫn đè lên.
- Script phân tích (xem 06): `cards.py`, `an.py`, `getrec.py`, `peek.py`, `domprobe.mjs`.

## B. Bẫy hay gặp khi sửa nguồn
- **Danh sách lấy nhầm menu** ("Manhwa | Manhua | Manga", "MORE", liên kết `/the-loai/`). Bộ chọn chung như `.item` dễ dính menu. Từ 0.0.4, `run-tests` đánh trượt khi ≥50% mục giống menu. Liên kết Douyin `/search/…` cũng bị coi là menu, nên Douyin dùng `/hot/<từ khoá>`.
- **Trang chủ là trang giới thiệu**, danh sách thật nằm ở `/tim-truyen` (NetTruyenViet).
- **Tên truyện ở `h2`**, còn `h1` là logo (Navy Team).
- **Một trang "Novel" lẫn cả truyện tranh**: dùng trang danh mục tiểu thuyết.
- **Chương mới nhất bị khoá**: dùng `ch_reverse` để chương 1 đứng đầu.
- **Link chương tương đối**: `lib_generic.js` `X.rel()` (0.0.5); link `?page=2` giữ nguyên đường dẫn trang; bỏ link `#…`/`javascript:`; `pages_suffix`.
- **Kiểm tên miền trước khi kết luận chết**: thử mọi tên miền trong `DOMAIN.values` + tên miền đoán thêm (`domprobe.mjs`), xem `<title>`. Tên miền "sống" nhưng thành trang cờ bạc (LaskarTogel, SINGTOTO), trang rao bán (Spaceship) hay "Tạm biệt!" vẫn tính là chết. Tên miền mặc định có thể là trang demo của Wayback Downloader (PhimMoi): HTTP 200 nhưng chỉ có 4 trang.
- **Search bằng AJAX POST** thay vì GET (AnimeVN `/search/html/{p}`, Sáng Tác Việt). URL dính khoảng trắng gây `ConnectionAborted` → luôn `trim()`.
- **Mục lục tải động**: Sáng Tác Việt `/index.php?ngmar=chapterlist`; WordPress WP-Rocket nén script bằng base64, ảnh lười ở `data-original-src`/`data-mce-src` (Hắc Ám Chi Các, 0.0.7).
- **Bảng mã GBK** (Biquge): cấu hình charset + giãn cách chương để khỏi bị chặn.
- **API trả HTML báo lỗi với HTTP 200** (Anime47, SPA Quasar/Vue3): kiểm nội dung trước khi `json()` (`requestApiJson()`).
- **Tên miền xoay vòng** (Phimmoi, AVSub): danh sách dự phòng + `fetchWithDomainFallback`.
- **CDN chặn khi thiếu header**: trả `Referer`/`User-Agent` (và cookie xác nhận tuổi nếu cần) trong `track.js` (Pornhub, FikFap, 18/11).
- **Không sửa được bằng bộ chọn** — đừng sa lầy, ghi vào `data/status.json`:
  - Cloudflare challenge → app vượt bằng WebView. Cloudflare Turnstile tương tác vẫn chậm (việc 0.0.8).
  - Cổng đăng nhập Google (WP Manga Images Protection).
  - Trình phát dùng dấu vân tay WebGL hoặc bytecode/nonce (LuPhim, streamfree.vip của HHPanda).
  - Ảnh chương cấp qua token (MoeTruyen). Nội dung tải bằng JS (8book).
  - DRM/chống bot di động: iQIYI, MGTV, FreeReels (việc 0.0.8).
- **SPA → dùng REST API chính thức** thay vì DOM: Bilibili (`api.bilibili.tv/intl/gateway/`), VTV Go (`api.vtvdigital.org/display/v21.0/`), Novelpia Global (`api-global.novelpia.com`), Twitch (GQL `gql.twitch.tv` + `usher.ttvnw.net`), Dailymotion (`/player/metadata/video/<id>`).

## C. Phiên bản, phân loại, APK
- Sửa `lib/*.js` thì phải tăng `version` của **mọi** nguồn dùng lib đó, không thì app không cập nhật.
- **Đổi `locale` của nguồn = đổi tên gói APK** (`…<lang>.kiri<id>`) → máy người dùng có 2 APK cùng nguồn. 0.0.6: tác tử đổi Dailymotion vi → global, phải trả về vi và gỡ gói `all`. Chỉ đổi `locale` khi chủ dự án đồng ý, và ghi hướng dẫn gỡ gói cũ.
- Kotlin: `ListPreference.dialogTitle` không có trong stub extensions-lib → lỗi `Unresolved reference` (0.0.6, đã bỏ).
- **Không** chạy `git checkout -- android/anime/src android/manga/src` để dọn đầu ra build: lệnh đó xoá luôn sửa đổi Kotlin. Từ 0.0.5 đầu ra nằm ở `android/*/gen/` (gitignore).
- Giảm dung lượng: tìm phần thừa bằng esbuild `metafile`. 0.0.6 bỏ bảng `entities/…/encode-html.js` (23 KB mỗi gói, không bao giờ dùng vì `render(…, {decodeEntities:false})`) → −9 đến −14%.
- Short Video YomiHub: `additionalParams` phải là JSON `{"shorts":true}`; chữ trần `shorts` không khớp regex `_flag` của `shorts_detect.dart` (0.0.6).

## D. Video & stream
- **"Có link phát" chưa phải "phát được".** Dùng `run-tests.mjs --stream` / `streamcheck.mjs` (tải thử vài KB, thử cả HTTP/2).
- **CDN chỉ nhận HTTP/2** (NguonC: segment `.png` trả 403 với HTTP/1.1) → `http2: true`, APK phát qua `Http2Bridge.kt`. NguonC trả cả playlist dạng `data:` URI; mã hoá hex vào đường dẫn làm URL khoảng 590 KB, vượt giới hạn 16 KB của `readHead` → gọi URL gốc bằng khoá ngắn `ROOT` (`/<token>/p/0.m3u8`).
- **media_kit/libmpv (Mangayomi, YomiHub) không phát manifest dạng `data:application/x-mpegURL;base64,…`** (quay mãi). 0.0.7 Twitch: tách usher master thành các luồng variant HTTPS (`*.playlist.ttvnw.net`) kèm User-Agent/Origin/Referer. ExoPlayer (Aniyomi) chấp nhận cả hai.
- Link googlevideo gắn với IP của máy gọi `player`; trong APK chính điện thoại gọi nên khớp IP. Node trên máy test bị 403 với Dailymotion `cdndirector` dù app phát được.
- Video trên máy ảo hay răng cưa (giải mã phần mềm); vẫn tính phát được nếu thời gian chạy.

## E. YouTube, TikTok, Douyin
- **YouTube** (InnerTube): `youtubei/v1/search` client WEB, không cần khoá; lọc `EgIQAQ==` (video), `EgIQCQ==` (Shorts). `player` client **IOS** (11/2026) không trả `formats` có tiếng, không có `hlsManifestUrl`, chỉ `adaptiveFormats` → `chap.js` ghép hình `avc1` ≤ 1080p + `audio/mp4` bitrate cao nhất, `track.js` trả `audios` (Aniyomi có rãnh "Âm thanh gốc"). ANDROID_VR, TVHTML5 bị "LOGIN_REQUIRED"; MWEB "UNPLAYABLE". `FEtrending` đã bị gỡ (HTTP 400). Invidious công khai gần như đều 403.
- **TikTok**: tikwm.com không cần khoá (`/api/feed/list?region=VN` chậm khoảng 5 giây, `/api/feed/search` POST form, `/api/user/posts`, `/api/?url=`). Giới hạn 1 yêu cầu/giây, hay trả HTTP 531 "Oops" → `sources/tiktok/src/svx.js`: giãn cách 1,2 giây, thử lại 4 lần luân phiên `www.tikwm.com`/`tikwm.com`, cache thông tin clip. Chạy kiểm toàn bộ dồn dập thì tikwm chặn IP máy test. API web gốc của TikTok trả rỗng nếu thiếu chữ ký.
- **Douyin**: mọi API video đòi a_bogus; trang share iesdouyin có thử thách JS VM. Chỉ `iesdouyin.com/web/api/v2/hotsearch/billboard/word/` không cần chữ ký. Xem video phải dùng máy chủ Douyin_TikTok_Download_API người dùng tự dựng (`DTK_SERVER` + `DTK_KEY` trong cài đặt nguồn). `demo.douyin.wtf` không được dùng làm dịch vụ cho app khác.
- **Chính sách**: không đưa thuật toán ký chống bot vào tiện ích; việc ký để máy chủ riêng của người dùng làm (xem 07).

## F. Mạng Việt Nam
- Nhà mạng chặn một số tên miền (mangadex, wattpad, phimtv.my…); `api.mangadex.org` bị chặn DNS. Từ 16/11 DNS VNPT (123.23.23.23) chặn thêm vài trang truyện → `HTTP 0 ENOTFOUND` trong 20 ms. Dùng `--dns 1.1.1.1,8.8.8.8` (thay `dns.lookup`). Một số trang bị chặn cả IP → vẫn hết giờ; đó không phải lỗi mã.

## G. Logo
- `_work/x/logofetch.mjs` (Windows) gom icon ứng viên → `tools/gen/make_icons.py` chọn ảnh lớn nhất, bỏ ảnh trống và ảnh trùng giữa host khác nhau (hamming ≤ 12 trên average-hash 12×12), tạo logo chữ nếu không còn ảnh. Xem lại bằng bảng ghép và thêm `FORCE_LETTER` cho logo rác. Không dùng dịch vụ favicon của Google làm biểu tượng chính.
- Aidoku yêu cầu logo **không trong suốt**. Lưu PNG bảng màu 128 màu cho nhẹ.
- **(0.1.5) Kiểm icon mỗi khi nguồn đổi tên miền:** tải logo hiện tại của trang, ghép cạnh `sources/<id>/icon.png` rồi xem bằng mắt; `python test/make_icons_test.py` tự bắt icon trong suốt, thiếu nhãn loại và trùng nhau giữa hai trang. MotPhim từng mang logo Phimmoi mà không ai thấy.
- Icon nguồn dùng logo riêng của trang (phương án A chủ dự án chọn ở 0.1.0). Không dùng `--brand` cho icon nguồn: 14 nguồn từng thành cùng một hình mảnh ghép, khó phân biệt trong app.
- Logo trắng trên nền trong suốt (HiHiPhim, LuPhim) biến mất trên nền trắng: đặt lên nền tối trước khi `compose`. Biểu tượng mặc định của bộ mã CMS (ngôi nhà và bút chì) không phải logo: giữ logo chữ.
- Đổi icon phải tăng `version` của nguồn, dựng lại APK và chạy `tools/gen/aidoku_icons.py` trước `aidoku-build.mjs`, vì icon nằm trong APK và gói `.aix`.

## G2. Tìm kiếm trống (0.1.5)
- Đừng để `catch (e) {}` nuốt lỗi 403 trong `search`: người dùng thấy trống và tưởng nguồn thiếu phim. Không còn kết quả nào thì trả lỗi thật.
- Một phim có thể mang tên romaji, tiếng Anh, tiếng Việt ở ba kho khác nhau. So bằng mọi tên trước khi kết luận là không có. Số tập phải so với trang gốc, không chỉ kiểm danh sách có trống hay không.

## H. Bài học kỹ thuật phiên bản 0.0.8
- **Tách riêng chỉ mục repo Anime & Manga (`aniyomi-index.mjs`):** Aniyomi và Nekoyomi cần hai kho lưu trữ chuyên biệt (`repo/anime/index.min.json` cho 44 nguồn anime và `repo/manga/index.min.json` cho 37 nguồn manga). Việc này giải quyết triệt để lỗi hiển thị lẫn lộn anime trong danh sách truyện hoặc ngược lại khi dùng chung `repo/index.min.json`.
- **Tùy biến tên miền linh hoạt (`DOMAIN_CUSTOM`):** Khai báo trong `plugin.json` và ưu tiên đọc `preferences` trong `src/config.js` cho toàn bộ 44 nguồn phim. Giúp người dùng tự điền tên miền thay thế khi nhà mạng chặn IP/DNS mà không cần chờ bản cập nhật tiện ích mới.
- **Bộ dò luồng nâng cao (`C.sniff`) & Dean Edwards Unpacking:** Các trang web xem phim hiện đại thường đóng gói luồng video dưới dạng packed script (`p,a,c,k,e,d`) hoặc base64 kết hợp mã chống DevTools. Việc giải mã trực tiếp bằng `C.sniff` trong `lib_common.js` giúp trích xuất link `.m3u8` / `.mp4` trực tiếp với tốc độ cực nhanh, không làm crash runtime.
- **Cài đặt hàng loạt APK trên thiết bị thật:** Lệnh `adb install-multiple` được Android thiết kế dành riêng cho split APKs của cùng một ứng dụng. Khi cài đặt 81 APK độc lập, lệnh này sẽ báo lỗi `INSTALL_FAILED_INVALID_APK: Split null was defined multiple times`. Bắt buộc phải dùng script PowerShell lặp `adb install -r <apk>` tuần tự để đảm bảo 100% gói cài đặt thành công.
- **Di chuyển package E-Hentai từ `vi` sang `all`:** Khi chuyển ngôn ngữ từ Tiếng Việt sang Đa ngôn ngữ, package name đổi từ `eu.kanade.tachiyomi.extension.vi.kiriehentai` sang `eu.kanade.tachiyomi.extension.all.kiriehentai`. Trên thiết bị Android cần gỡ package cũ (`adb uninstall`) để tránh xung đột thư viện và xuất hiện 2 extension cùng tên.

## I. Bài học kỹ thuật phiên bản 0.0.9
- **Hệ thống Bộ Lọc 10 mục chuẩn Filter Extension (`Filter Extension` + Tiyo):** Chuẩn hóa 10 bộ lọc (`sort`, `status`, `category`, `content_rating`, `country`, `year`, `search_by`, `rating`, `translation`, `genres`). Hợp đồng giữa Android Kotlin (`VBookAnimeFactory`, `VBookMangaFactory`, `VBookNovelFactory`) và JS runtime là chuỗi JSON `filtersJson` truyền trực tiếp qua `rt.callObject("search", query, page, filtersJson)`. `runtime/engine.js` có `normalizeFilters()` xử lý mapping an toàn, không làm gãy nguồn cũ khi ở trạng thái mặc định.
- **Tách riêng 3 kho APK và ABI `NovelSource` của Nekoyomi:** Nekoyomi cần module riêng cho tiểu thuyết (`novel-core` và `novel`). ABI `NovelSource` đòi hỏi `isNovelSource: Boolean get() = true` và `suspend fun fetchPageText(page: Page): String`. Trong `tools/build/aniyomi-index.mjs`, xuất đủ 3 kho độc lập (`repo/anime/`, `repo/manga/`, `repo/novel/`) với đầy đủ `index.min.json`, `repo.json`, và link tải trong `apk/` mà không bị lỗi 404 hay nhân đôi dung lượng file.
- **Bắt buộc phát video trực tiếp (KHÔNG qua web):** Trình phát video của ứng dụng cần stream HTTPS `.m3u8` hoặc `.mp4` kèm headers đầy đủ (`Referer`, `Origin`, `User-Agent`). Tuyệt đối không trả `type: 'webview'` cho các luồng đã bắt được. Trong `lib_generic.js` (`track()`) và `runtime/engine.js` (`videos()`), mở rộng thuật toán bóc iframe đa tầng (tối đa depth 3) để vượt qua các lớp embed trung gian (`player.phimapi.com`, `2embed`, `hydrax`, `streamc`).
- **Chặn quảng cáo Tampermonkey DOM-clean (`C.cleanAds`):** Xử lý làm sạch DOM trước khi cào dữ liệu hoặc hiển thị nội dung chương. Sử dụng các quy tắc loại bỏ thẻ rác (`ads`, `banner`, `popup`, `overlay`, `anti-adblock modal`) mà không can thiệp vào các biến JavaScript toàn cục để tránh kích hoạt anti-adblock detection của trang gốc.
- **Đóng gói Output 7 zip:** Với sự ra mắt của 115 APK Novel, thư mục `Output/` có thêm `Kiritokmn-Extension-0.0.9-nekoyomi-novel-apks.zip` (73.5 MB). Cần kiểm tra kỹ `make-output.mjs` để đảm bảo đóng gói đủ 7 file zip phát hành.



## Bài học bản 0.1.0 (26/11/2026)
- **Tự chuyển tên miền dự phòng nằm trong `runtime/engine.js`** (bọc `env.fetch`): chỉ coi là lỗi khi response có `status` số (0, 502–504, 520–530). Fetch giả trong test không có `status` → nếu coi là lỗi sẽ phá `domain-switch`. Mirror phải thử bằng fetch gốc (`w.__raw`), vì lớp `live()` sẽ ghi đè host mirror quay về tên miền đang chọn.
- **Đừng tin tên miền "còn sống":** `messiahelartista.com` (Phimmoi) trả 200, tiêu đề đúng "Phimmoichill" nhưng là bản sao Wayback tĩnh (link tương đối `info/<slug>`, trang chi tiết 700 byte quảng cáo waybackmachinedownloader). Luôn mở thử 1 trang chi tiết + 1 trang tập trước khi đổi tên miền mặc định.
- **Không bao giờ trả trang HTML làm luồng `native`**: trình phát (mpv/ExoPlayer/media_kit) quay mãi. Hết cách thì `Response.error('…lý do tiếng Việt…')`. Ví dụ Anime47: API trả 401 `PRIVATE_MODE` từ 11/2026.
- **NextPhim là trang tin/lịch chiếu phim rạp**, không có luồng phát — đừng mất thời gian tìm player.
- **Nhà mạng VN chặn IP** pornhub.com, tik.porn (kết nối hết giờ cả khi dùng DNS 1.1.1.1) → `status.blocked`, kiểm bằng Tor/VPN trong app; không phải lỗi mã.
- **Short YomiHub (0.6.6 `shorts_detect.dart`)**: nguồn cần một tab có chữ "Shorts" để engine định tuyến `feed=shorts` và để đường "filter" của ShortsDetect bật; `additionalParams {"shorts":true}` chỉ làm hiện nút Short.
- **R8 cho APK tiện ích**: Rhino chạy thông dịch nên bỏ được `org.mozilla.javascript.optimizer.**` + `tools.**` (−19…21% dung lượng). Cần `-dontwarn org.jetbrains.annotations.**`. Nhược điểm: R8 chạy lại cho TỪNG flavor → 196 APK mất ~60 phút (trước ~10 phút). Bản sau: thu gọn Rhino 1 lần ở module `*-core` (jar đã shrink) rồi tắt minify ở flavor.

## Bài học bản 0.1.1 (04/12/2026)
- **Kho APK tổng hợp làm sai phân loại:** APK Novel (`novelextension`) mang phiên bản thư viện `1.4.x` giống APK Manga → Aniyomi/Mihon/Nekoyomi liệt kê chúng ở mục **Truyện tranh** nếu người dùng thêm `repo/index.min.json`. Kho tổng hợp chỉ được chứa Anime + Manga; Novel ở `repo/novel/`. Luôn chạy `tools/test/category-check.mjs` sau khi dựng (đã nằm trong `build_all.ps1`).
- **Cloudflare chặn HTTP/1.1 nhưng cho HTTP/2:** `streamc.xyz` (NguonC, MotChill) 403 với undici/HTTP 1.1, 200 với `node:http2` cùng header. OkHttp (APK, vBook) tự dùng HTTP/2 nên app chạy; bộ kiểm Node phải thử lại HTTP/2 (`hosts/node-runtime.js`), kể cả **POST** (bootstrap). Import `node:http2` phải ở dạng không literal (`import(['node','http2'].join(':'))`), nếu không esbuild báo "Could not resolve" khi gói runtime.
- **streamc.xyz có thể bật Turnstile theo từng video/server** (`turnstileEnabled: true`, không có `preissued`): trả mọi server của tập để app tự chuyển; không giải Turnstile.
- **Trang thành viên (Dâm Cô Nương):** khách nhận 403 "Yêu cầu đăng nhập" hoặc ảnh **xáo trộn dải ghép trên canvas** (ReaderScramble); thành viên nhận `img.chapter-img`. Không giải xáo trộn — báo lỗi `ĐĂNG NHẬP` để người dùng đăng nhập trong WebView (cookie dùng chung). `lib_common.C.check()` nay tự báo `ĐĂNG NHẬP` khi 401/403 + chữ "đăng nhập/login".
- **Trang đã đăng nhập trong trình duyệt của chủ dự án:** dùng Claude in Chrome (nối được với Cốc Cốc) để đọc DOM/selector trên trang thật. Kết quả `javascript_tool` có chuỗi query/cookie bị chặn ("[BLOCKED: Cookie/query string data]") → chỉ xuất `pathname`, đếm phần tử, tên class; **không** tìm cách lách bộ lọc (bị coi là vượt giám sát). Trang chủ có iframe tiện ích → "Cannot access a chrome-extension:// URL" → chuyển sang trang con (tìm kiếm, chi tiết) rồi chạy JS.
- **HentaiCube:** ảnh chương qua `/wp-json/manga-reader/v3/pages` có "chapter guard" Turnstile → chỉ đọc được trong WebView/trình duyệt app (vBook có `Engine.newBrowser`).
- **Ảnh CDN trên Mangayomi/YomiHub:** `getHeaders(url)` nhận cả URL ảnh bìa (CDN) → Referer phải là trang gốc (theo `DOMAIN.values`), không phải tên miền CDN. MangaDex chặn UA trình duyệt ở `uploads.mangadex.org` → dùng UA ứng dụng.
- **Bản YomiHub viết tay (`sources-yomihub/`) hay chết theo tên miền cũ:** khi bản kho đã sửa chạy được, dùng `useRepo` trong `meta.json` (cùng id, tăng `version` meta) thay vì sửa bản viết tay.
- **Trang đổi tên miền liên tục:** trong 8 ngày (26/11 → 04/12) 8 nguồn đạt bị hỏng lại (nettruyen.here → nettruyenar.com, rophim789 → rophim.info…). Đo lại toàn bộ đầu mỗi phiên, đừng tin số của phiên trước.
- **Giới hạn khách theo IP:** moyue.app chỉ cho khách 5 chương/ngày → kiểm nhiều lần trong ngày sẽ FAIL giả.

- **(0.1.1) Video đứng 00:00 trên điện thoại nhưng máy tính phát được:** kiểm DNS trước (`adb shell ping -c1 <host CDN>` → *unknown host* = DNS nhà mạng chặn). DoH trong cài đặt Aniyomi chỉ áp dụng cho trình tải của tiện ích, **không** áp dụng cho mpv → khuyên người dùng bật DNS riêng tư Android; máy ảo dùng DNS máy tính nên không tái hiện được.
- **(0.1.1) YomiHub đặt FLAG_SECURE cho trình phát** → ảnh/video chụp ra màu đen; xác nhận phát bằng logcat `mediacodec`, không kết luận lỗi từ ảnh.
- **(0.1.1) `adb shell input text` với Laban Key** bị tự sửa chữ → tạm `ime set` bàn phím Samsung, nhớ trả lại `com.vng.inputmethod.labankey/.LatinIME` sau kiểm thử.

- **(0.1.2) Tìm kiếm theo tên romaji:** API phim Việt (KKPhim/clubc) chỉ khớp tên Việt/Anh → tìm nhiều tầng: nguyên văn → bỏ đuôi mùa/"Movie N"/"-hen"/dấu câu → tên tiếng Anh qua AniList GraphQL → trang tìm kiếm của nguồn. Kiểm cả có/không dấu ":".
- **(0.1.2) TruyenQQ `/tim-kiem` trả 200 thân rỗng khi chưa có phiên** → dùng endpoint AJAX của ô tìm trên trang (`POST /frontend/search/search`) và thử cụm từ ngắn.
- **(0.1.2) media_kit/libmpv (Mangayomi/YomiHub) không mở `data:` URI** → engine trả thêm trường `original` (URL HTTPS gốc); `hosts/mangayomi.tail.js` phát `original`.
- **(0.1.2) Trang GBK trên LNReader/host-sim:** `text()` giải UTF-8 phá byte GBK → đọc Latin-1 rồi để `runtime/vbook.js` dựng lại bằng bảng GBK.
- **(0.1.2) Nekoyomi coi `KEYCODE_ENTER` từ adb là thoát trang tìm kiếm** → bấm nút kính lúp trên bàn phím ảo.
- **(0.1.3) Runner `_work/run/q/*.ps1` phải thuần ASCII:** tệp viết từ Linux là UTF-8 không BOM; PowerShell 5 đọc theo ANSI nên "—" (E2 80 94) thành byte 0x94 = dấu ngoặc kép → lỗi cú pháp, cả script không chạy, không có log, chỉ có `.done`.
- **(0.1.3) Chỉ mục Samsung TV (`anime_index.json`)** phải loại nguồn "(Ngừng hoạt động)" và gộp trùng theo tên tệp nguồn (bản `repo/yomihub/` thắng bản sinh tự động), nếu không TV hiện 2 mục cho cùng nguồn.
- **(0.1.3) Nguồn chặn IP nước ngoài/nhà mạng (AnimeHay):** `run-tests` trên máy đo báo `HTTP 0` nhưng điện thoại VN vẫn tải và phát được → luôn xác nhận trên Note9 trước khi gắn nhãn `blocked`.
- **(0.1.3) Bộ lọc APK Tachiyomi/Aniyomi:** nhóm "Thể Loại" trong APK là danh sách chung; `genre.js` động (VinaHentai 172, WebtoonScan 18) chỉ hiện ở tab thể loại vBook/YomiHub — việc 0.1.4.
- **(0.1.4) Phim phải phát bằng trình phát của ứng dụng, không qua WebView** (quy tắc chủ dự án 25/12/2026). Trình phát của trang được bảo vệ thì dùng `lib/lib_public.js` để tìm cùng phim, phần, tập ở kho công khai; không có thì báo lỗi rõ, không vượt bảo vệ.
- **(0.1.4) Không tạo danh sách thể loại mẫu.** Chỉ hiện thể loại đọc từ trang (`genre.js`); chủ dự án phát hiện mục sai trên Dâm Cô Nương.
- **(0.1.4) Trong `lib/`, `forEach` có `fetch` bên trong không được chờ** khi dựng bản async: dùng vòng `for`.
- **(0.1.4) Kiểm tên miền theo sheet Main trước khi đổi:** `animevsub.fm` là của AnimeHay, `animevietsub.*` là của AVSub.
- **(0.1.4) Đổi `runtime/`, `lib/` hoặc `hosts/` thì tăng version mọi nguồn một lần** ở cuối, so với bản đã phát hành.
- **(0.1.4) `node_modules` của worktree là liên kết tới `_work/deps`:** gỡ bằng PowerShell `[IO.Directory]::Delete($path, $false)`, không xoá đệ quy. Gọi `cmd rmdir` từ Git Bash bị sai dấu nháy.
- **(0.1.4) `aidoku-build.mjs --no-build` làm trống `repo/aidoku`:** chạy xong phải `git restore repo/aidoku`.
- **(0.1.4) Node trên Windows:** gọi `process.exit()` ngay sau `fetch` có thể lỗi assertion; đặt `process.exitCode` rồi để tiến trình tự kết thúc.

## Bài học bản 0.1.5 (30/12/2026)
- **vBook chỉ có một phần nhỏ của jsoup** (dò trên vBook 1.1.57): Element có `attr text html outerHtml select tagName remove attributes`; Elements có `size length first last get forEach map text html attr select remove isEmpty outerHtml`; Document có `select text html`. Không có `is ownText selectFirst parent children hasClass eq filter not next prev`, `CryptoJS`, `atob`, `URL`. Trình kiểm trên Node dễ tính hơn nên che lỗi này suốt từ 0.0.1: sửa `lib/` hay nguồn xong phải chạy `run-tests.mjs --vbook`.
- **Ảnh lỗi trong app chưa chắc do nguồn:** dựng máy chủ nhỏ trên PC (`adb reverse`), cho tiện ích thử trả ảnh từ đó. Máy chủ trả 200 mà app vẫn báo lỗi thì hỏng ở app. Cách này ra kết luận trong một lần thử.
- **`AImageDecoder` chỉ có từ Android 11:** Mangayomi 0.9.96 trở lên không hiện ảnh ở chế độ lật trang trên Android 10 trở xuống. Địa chỉ có `.gif` đi đường vẽ khác, nên thêm `#.gif`.
- **Phim đen hình nhưng thời gian vẫn chạy, logcat có 1920x1080:** xem `mpv.conf` của app trước, dòng `glsl-shaders=""` làm đen hình trên Mali-G72.
- **Trước khi điều tra lỗi app họ Mangayomi, tìm trong ghi chú của YomiHub:** cả hai lỗi trên đều đã có lời giải ở đó.
- **Trang nào đi qua Cloudflare cũng có chuỗi `challenge-platform`.** Đừng dùng nó để nhận trang xác minh; chỉ dùng `cf_chl_`, `Just a moment`, `cf-turnstile`…
- **Nhiều trang trả lại trang 1 khi hỏi trang 2.** Lõi nay tự dừng, nhưng vẫn phải tìm địa chỉ trang 2 thật của nguồn (LuPhim: số cuối của `/the-loai/hanh-dong-1` chính là số trang).
- **Tham số lọc bị máy chủ bỏ qua thì không báo lỗi** (Valvrareteam `status`, Twitch `languages`, Dailymotion `channel` + `sort=trending`). Phải so nội dung hai mục với nhau, không chỉ xem có dữ liệu.
- **Danh sách mục và thể loại được đóng sẵn trong `data/catalog.json`.** Đổi `home.js`, `genre.js` hoặc `tabs` thì phải chạy `node tools/gen/catalog.mjs --only …` rồi dựng lại; nếu không, bộ lọc trong ứng dụng vẫn hiện danh sách cũ.
- **Thể loại có thể không ghi `script`** (lõi mặc định dùng `search`). Lọc theo `input`, đừng lọc theo `script`.
- `X.pick` hỗ trợ `||`, nhưng `item` và `ch_list` là CSS thuần, dùng dấu phẩy.

## Bổ sung 0.1.6 (30/12/2026)
- **PC đọc được m3u8 (HTTP 200) chưa có nghĩa là ứng dụng phát được.** PhimTV "Server Gốc" quay vòng mãi trong Aniyomi. Xếp máy chủ đã thấy phát được lên đầu, máy chủ nghi ngờ xuống cuối.
- **Host bất đồng bộ không chờ hàm được truyền giữa các hàm.** Trong `lib/` phải gọi thẳng hàm có tên, đừng nhận callback.
- **Đóng gói:** script của một nguồn dùng chung phần đầu (`tools/build/share.mjs`). Thêm thư viện vào `lib/` không còn nhân kích thước lên theo số script.
- **Kho phim công khai** (`PUB` trong `lib/lib_public.js`): hỏi cả 3 kho, nối sau máy chủ của trang, bỏ luồng trùng. Phải khớp đúng phần và đúng tập, không khớp thì bỏ.
- **So tên phim với kho phải có giới hạn thời gian.** Tên phổ biến ("Naruto") từng làm AVSub tìm mất 18–27 giây.
- **Đổi tên miền làm nguồn hiện hai lần** trong kho Mangayomi/YomiHub nếu `sources-yomihub/meta.json` còn địa chỉ cũ. Từ 0.1.6 bước build tự lấy địa chỉ của nguồn trong `sources/`; sau mỗi lần build vẫn nên tìm tên trùng trong `repo/index.json`.
- **YouTube chỉ cho tải từng đoạn nhỏ.** `bytes=0-1023` trả 206 nhưng `bytes=0-` trả 403, nên trình phát quay vòng. Phép thử luồng phải hỏi cả tệp như trình phát thật.
- **Kết quả thử có thể chứa IP mạng nhà** (`ip=` trong link googlevideo). Che trước khi commit.
- **Trang vừa có phim vừa có bài báo** (NextPhim): lọc theo đường dẫn phim, không trả bài báo khi không có phim.
- **Nhà mạng chặn theo tên máy chủ trong TLS.** Trình duyệt dùng HTTP/3 nên vào được, ứng dụng dùng TCP thì không. Thử tên miền bằng Node hoặc trên máy thật.

## Phát và tải phim trong ứng dụng (30/12/2026, sau 0.1.6)

- **Thử luồng phải đọc cả giữa và cuối tệp.** YouTube (cách lấy luồng kiểu iOS) trả 206 cho vài MB đầu rồi 403 cho phần còn lại; chỉ thử `bytes=0-999` sẽ báo "chạy" nhầm. Nguồn YouTube có sẵn cũng bị: chỉ buổi trực tiếp phát được. Không vượt lớp xác thực này.
- **Tệp hình tách tiếng (`.m4s`) và nút tải:** Aniyomi tự ghép hình, tiếng, phụ đề. YomiHub 0.7.5 chỉ lưu tệp hình nên phim tải về không có tiếng; Mangayomi chỉ nhận liên kết đuôi `.m3u8`/`.mp4` (xem `originalUrl`). BiliBili có bản 360p gộp sẵn ở `playurl?platform=html5`: thêm vào cuối danh sách để nút tải chọn đúng.
- **`api.bilibili.tv`: lần hỏi địa chỉ đầu hay lỗi** (`unknown host`), hỏi lại thì được. Phải thử lại và báo lỗi mạng, đừng báo "chưa có luồng". Mã 412 là hỏi quá nhiều: không hỏi lại.
- **Người đăng BiliBili ghi nhầm số tập:** Nia Liston có tệp "Tập 10" thật ra là tập 9 (người đó có 1–8, 10, thiếu 9). `PUB.biliPick` xếp loại này xuống cuối. Muốn chắc thì so ảnh cắt mỗi 90 giây giữa các người đăng.
- **Aniyomi báo "Vị trí không hợp lệ" khi tải:** thư mục lưu chọn qua mục Tệp tải xuống (`…providers.downloads…/msd:`) không mở lại được. Chọn thư mục trong bộ nhớ máy ở Thêm > Dữ liệu và kho chứa.
- **Note 9 mất adb giữa chừng** (Windows vẫn thấy máy, adb trống hoặc `offline`): nối lại liên tục cho tới khi được, theo mục "Mất kết nối ADB" ở `02_…`. Rút cắm lại cáp thường là cách nhanh nhất.

## Bổ sung 0.1.6.2 (31/12/2026)
- **Trang chỉ phát được trong trang của nó** (AnimeVietsub): đừng mở riêng khung phát, sẽ đen. Trả `yhweb:` + địa chỉ cả trang xem và chỉ khi YomiHub xin bằng `#web`; ứng dụng khác không mở được loại này. Khai báo `webPlayer` trong `plugin.json`.
- **Kho phim công khai treo thì phải nghỉ, không hỏi lại theo từng tên phim.** `PUB.resting` cho kho nghỉ 10 phút; mỗi lần hỏi có hạn 9 giây. YomiHub bỏ cuộc sau 2 phút.
- **Trình phát tự đóng sau vài giây trong Aniyomi** thường là danh sách máy chủ trả lỗi, không phải lỗi phát. Chụp liên tục sau khi bấm để thấy trình phát dừng ở đâu; mở lại vài lần rồi mới kết luận.
- Mỗi lần gọi, script được nạp lại từ đầu: biến trong `PUB` không sống qua lần gọi sau. Muốn nhớ lâu hơn phải dùng `localStorage`.

## vBook: kiểu dữ liệu bắt buộc (0.1.6.1, 30/12/2026)
- Mọi phần tử của mảng trong `detail()` phải là đối tượng. `genres` dạng chuỗi làm hỏng cả trang ("cannot be converted to JSONObject"). Bộ chạy riêng của kho nhận cả hai dạng nên kiểm thử trên PC không thấy lỗi.
- Phim cần `type: 'video'` và `format: 'series'` trong `detail()`; `track()` trả một đối tượng, không trả danh sách.
- `tools/build/vbook-detail.mjs` tự đổi khi đóng gói, không cần sửa từng nguồn.

## Trang web làm máy chủ cuối và đổi trình phát (0.1.7, 01/01/2027)
- `webPlayer: "page"` chỉ dùng khi địa chỉ tập là trang xem và trang **không** chạy quảng cáo trong cùng thẻ video. YomiHub coi lúc video kết thúc là hết tập, nên quảng cáo xong là nhảy sang tập sau (đã gặp ở Phimmoi, PhimMoiHD).
- `webPlayer: "chap"`: `chap.js` tự trả mục `yhweb:` khi địa chỉ có `#web`; `track.js` phải trả nguyên địa chỉ `yhweb:`.
- Mangayomi, Aniyomi và các ứng dụng khác không nhận `#web`, không bao giờ thấy `yhweb:`.
- Kho JSON ghi tên Việt hoặc Anh, trang anime ghi tên Nhật: hỏi tên Nhật ở AniList (`PUB.aliases`) rồi mới tìm trên trang.
- `getString` với khoá chưa có trong YomiHub 0.7.6 tự ghi bản mặc định mà không chờ, làm mất giá trị ghi ngay sau đó. `hosts/mangayomi.tail.js` `__keep` ghi lại sau 60 ms.
- Đổi tên miền thì thêm địa chỉ cũ vào `DOMAIN.moved` để truyện đã lưu còn mở được; `baseUrl` trong chỉ mục cũng theo `DOMAIN.moved`.
- Bị Cloudflare chặn thì dừng ngay, không hỏi tên miền phụ: Ln.Hako từng tốn 23 giây rồi báo "0 mục", sửa xong báo đúng sau 0,4 giây.
- Nhà mạng chặn theo tên miền (SNI): `vsmov.com` không vào được trong khi cùng IP với tên khác vẫn vào được. Đây là lỗi mạng, không phải nguồn hỏng.
- **Trang xem tự chuyển sang tên miền khác thì trình phát web bị đen** (Rổ Phim). Trong ứng dụng, `res.request.url` luôn là địa chỉ ban đầu, không phải địa chỉ cuối như trong Node; phải ghi thẳng tên miền mới vào nguồn và kiểm trang còn khung phim trước khi dùng.

## Địa chỉ cho nút WebView (0.1.7.1, 01/01/2027)
- YomiHub mở WebView bằng `baseUrl` + đường dẫn của link phim hoặc tập. Aniyomi mở `getAnimeUrl` / `getEpisodeUrl`.
- AVSub mở trang 404 vì slug của kho JSON và NguonC không có trên animevietsub.zone; địa chỉ tập lại là luồng `.m3u8` hoặc trang NguonC. Cùng lỗi: AnimeHay, HiHiPhim (tập), FapReel.
- Quy tắc: WebView phải mở trang thật của đúng phim, đúng tập. Chưa chắc thì mở trang tìm kiếm, không mở nhầm phim. Biết phim mà trang chưa có tập thì mở trang xem của phim.
- Cách làm: `detail.js` / `toc.js` trả thêm `web`. Bản YomiHub lưu `trang thật#yh=địa chỉ cũ`, khi gọi nguồn thì lấy lại địa chỉ cũ. YomiHub khớp phim theo tên và nguồn, khớp tập theo tên tập nên giữ được tiến độ xem.
- Aniyomi khớp tập theo địa chỉ: không được đổi địa chỉ, chỉ nhớ trang ở khoá `web:` cho nút WebView.
- AVSub: `web.js` tìm trang bằng WebView ẩn một lần cho mỗi phim, nhớ số tập và trang tập; trang không trả lời thì 30 phút sau mới hỏi lại.
- Trang AVSub tự nhớ máy chủ (DU, DU #2, HDX) mà người xem bấm. Tiện ích chỉ đưa được địa chỉ trang, nên muốn có mục riêng cho từng máy chủ phải sửa YomiHub.
- **HTTP 200 không chứng minh đúng tập.** Rổ Phim trả tập đầu cho địa chỉ sai mà vẫn 200. Phải so số tập ghi trên trang với tập đang mở rồi mới lấy luồng.
- Hai kho phim có thể đặt hai mã cho cùng một phim: tìm được trang thật thì chép sang cả mã kia (`sameFilm`).
- Kho công khai có thể liệt kê nhiều tập hơn trang. Trang chưa có tập thì báo rõ đến tập mấy, không mở tập khác.
- Trang không có địa chỉ riêng cho từng tập (NguonC, NextPhim) thì không đưa trang web làm máy chủ của phim nhiều tập.
- Node bị 403 không có nghĩa là ứng dụng cũng lỗi: trang AVSub chỉ tìm được bằng WebView của ứng dụng, nên phải kết luận trên máy thật.
- Chữ "Ä‘", "áº" trong phụ đề là UTF-8 bị đọc như Latin-1; `utf8Again` trong `runtime/vbook.js` đổi lại.
- Phiên bản nguồn YomiHub nằm ở `sources-yomihub/meta.json`; không tăng thì máy đã cài không nhận bản sửa.
- YomiHub tự dò luồng trong trang web và có thể nhận nhầm danh sách ảnh giấu phim (HihiSex) là phim: hiện ảnh nhiễu, 00:01. Tiện ích không tắt được việc dò này; bấm quả cầu để dùng trình phát của trang.

## Khớp tên phim khi chữ viết liền, viết rời (0.1.7.2, 02/01/2027)
- "Ma Pháp Sư Thuộc Tính Nước (Mizu Zokusei no Mahoutsukai)": AniList ghi "Mahou Tsukai", trang ghi "Mahoutsukai". `PUB.norm` giữ khoảng trắng nên hai tên không khớp, WebView rơi về trang tìm kiếm; bản cũ hơn nữa mở trang 1 của một trang khác (`animevsub.fm`).
- Cách sửa: không có phim nào khớp thì so lại với chuỗi bỏ hết khoảng trắng, mùa vẫn phải đúng. Tên trong ngoặc là một tên của phim, được hỏi trước.
- **Thử tiện ích chưa phát hành trong YomiHub:** kho chính và kho thử có cùng mã nguồn thì ứng dụng cài bản của kho chính, kể cả khi danh sách ghi bản thử. Phải đặt `id` và tên riêng cho bản thử, rồi xem số phiên bản ở dòng "Đã cài đặt" trước khi kết luận.
- `android/build_apks.ps1` tự tạo khoá ký mới khi thư mục `android/` không có khoá (worktree mới luôn thiếu). Chép khoá sẵn có vào trước, dựng xong so `fingerprint.txt` với bản trong kho.
- `data/test-results.json` không nằm trong git: worktree mới phải có tệp này rồi mới chạy `gen-readme.mjs`, không thì README mất bảng trạng thái.

## Luồng phát và WebView cho mọi tập Phim (0.1.8, 02/01/2027, chủ dự án bắt buộc)
- Mọi nguồn Phim, mọi tập phải có cả luồng phát lẫn máy chủ "(web)", và cả hai đều tải xuống được. Nguồn mới không cần khai báo gì nếu địa chỉ tập là trang xem. Trang không có địa chỉ riêng cho tập thì ghi `webPlayer: "stream"`; không được đưa trang mở nhầm tập.
- Mọi thay đổi ở `hosts/`, `runtime/` phải chạy được trên **Samsung TV (Tizen)**. TV trông giống YomiHub (không có `createHlsProxyUrl`), chỉ khác ở chỗ chạy trong Worker. TV 0.7.7 chỉ nhận máy chủ `http(s)` và `yhweb:`, bỏ `data:`.
- Quảng cáo: thư mục con nằm trong thư mục của phim (`convertvN/`) là phim, không được cắt.
- `embed*.streamc.xyz` (NguonC) từ chối khi mở thẳng; không giả Referer để vượt.
