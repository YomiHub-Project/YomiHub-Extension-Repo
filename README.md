# YomiHub Extension Repo

<p align="center">
  <img src="data/brand/repo-icon.png" alt="YomiHub Extension Repo Logo" width="128" height="128">
</p>

<p align="center">
  <strong>Universal Extension Repository for Anime, Manga &amp; Novel Readers</strong><br>
  <em>Một kho tiện ích đa nền tảng dùng chung cho Aniyomi, Nekoyomi, Mangayomi, YomiHub, LNReader, IReader, vBook, LeechText và Aidoku</em>
</p>

<p align="center">
  <a href="#điểm-mới-trong-phiên-bản-015--whats-new-in-015"><img src="https://img.shields.io/badge/Version-0.1.5-blue.svg?style=flat-square" alt="Version 0.1.5"></a>
  <a href="#danh-mục-nguồn--source-catalog"><img src="https://img.shields.io/badge/Sources-197%20Total-green.svg?style=flat-square" alt="197 Sources"></a>
  <a href="#phim--video--anime--video-45"><img src="https://img.shields.io/badge/Anime-45%20Sources-orange.svg?style=flat-square" alt="45 Anime Sources"></a>
  <a href="#truyện-tranh--manga--comic-37"><img src="https://img.shields.io/badge/Manga-37%20Sources-purple.svg?style=flat-square" alt="37 Manga Sources"></a>
  <a href="#tiểu-thuyết--novel--light-novel-115"><img src="https://img.shields.io/badge/Novel-115%20Sources-red.svg?style=flat-square" alt="115 Novel Sources"></a>
  <a href="#đóng-góp--giấy-phép--contributing--license"><img src="https://img.shields.io/badge/License-GPL--3.0-lightgrey.svg?style=flat-square" alt="GPL-3.0 License"></a>
</p>

---

## Mục lục / Table of Contents

- [Giới thiệu dự án / About The Project](#giới-thiệu-dự-án--about-the-project)
  - [Ứng dụng hỗ trợ / Supported Applications](#ứng-dụng-hỗ-trợ--supported-applications)
  - [Tính năng nổi bật / Key Features](#tính-năng-nổi-bật--key-features)
- [Cài đặt & Sử dụng / Getting Started](#cài-đặt--sử-dụng--getting-started)
  - [Đường dẫn Repository / Repository URLs](#đường-dẫn-repository--repository-urls)
  - [Cài đặt nhanh bằng Deep Link / One-Click Deep Links](#cài-đặt-nhanh-bằng-deep-link--one-click-deep-links)
  - [Hướng dẫn chi tiết từng ứng dụng / Installation by App](#hướng-dẫn-chi-tiết-từng-ứng-dụng--installation-by-app)
- [Tải về bản phát hành / Releases & Downloads](#tải-về-bản-phát-hành--releases--downloads)
- [Điểm mới trong phiên bản 0.1.5 / What's New in 0.1.5](#điểm-mới-trong-phiên-bản-015--whats-new-in-015)
- [Danh mục nguồn / Source Catalog](#danh-mục-nguồn--source-catalog)
  - [Phim & Video / Anime & Video (45)](#phim--video--anime--video-45)
  - [Truyện tranh / Manga & Comic (37)](#truyện-tranh--manga--comic-37)
  - [Tiểu thuyết / Novel & Light Novel (115)](#tiểu-thuyết--novel--light-novel-115)
  - [Tiện ích YomiHub / YomiHub Extensions (29)](#tiện-ích-yomihub--yomihub-extensions-29)
- [Kiến trúc & Phát triển / Development & Architecture](#kiến-trúc--phát-triển--development--architecture)
- [Đóng góp & Giấy phép / Contributing & License](#đóng-góp--giấy-phép--contributing--license)

---

## Giới thiệu dự án / About The Project

**VI**: **YomiHub Extension Repo** là kho tiện ích mở rộng đa năng cho các ứng dụng xem phim hoạt hình (Anime), đọc truyện tranh (Manga) và tiểu thuyết chữ (Light Novel / Web Novel). Kiến trúc **Write Once, Run Everywhere** cho phép định nghĩa mỗi nguồn **một lần duy nhất** theo chuẩn vBook (JavaScript), sau đó bộ biên dịch tự động đóng gói sang định dạng gốc của **9 ứng dụng**.

**EN**: **YomiHub Extension Repo** is a universal multi-platform extension repository for Anime, Manga, and Novel reader applications. Each source is authored **once** in standard vBook JavaScript and automatically transpiled, optimized, and packaged into native extension formats for all **9 supported applications**.

### Ứng dụng hỗ trợ / Supported Applications

| # | Ứng dụng / Application | Nền tảng / OS | Thể loại / Category | Định dạng xuất / Target Format |
|---|---|---|---|---|
| 1 | **Aniyomi** | Android | Anime, Phim & Video (45) | APK riêng từng nguồn (`eu.kanade.tachiyomi.animeextension.*`, Rhino + jsoup) |
| 2 | **Nekoyomi / Tachiyomi** | Android | Manga (37) + Novel (115) | APK riêng từng nguồn (`extension.*` & `novelextension.*` chuẩn `NovelSource`) |
| 3 | **Mangayomi** | Android, iOS, Desktop | Anime, Manga, Novel | Module JavaScript (`MProvider`), hỗ trợ chỉ mục tổng hợp & tách mục |
| 4 | **YomiHub** | Android, Desktop | Anime, Manga, Novel | Mangayomi JS modules + gói vBook + cờ Short Video |
| 5 | **LNReader** | Android | Tiểu thuyết (Novel, 115) | Plugin JavaScript CommonJS ES5 |
| 6 | **IReader** | Android, Desktop | Tiểu thuyết (Novel, 115) | Dùng chung kho plugin JS ES5 với LNReader |
| 7 | **vBook** | Android | Manga, Novel (197) | Gói zip chuẩn vBook (`.zip`) |
| 8 | **LeechText** | Android | Manga, Novel (197) | Dùng chung kho gói zip chuẩn vBook |
| 9 | **Aidoku** | iOS, iPadOS, macOS | Manga + Novel (152) | Gói `.aix` (WebAssembly Rust + JavaScriptCore) — xem [docs/AIDOKU.md](docs/AIDOKU.md) |

### Tính năng nổi bật / Key Features

- **Phân loại chặt Anime / Manga / Novel (0.1.1)**: bộ kiểm `tools/test/category-check.mjs` đối chiếu mọi chỉ mục của 9 ứng dụng với loại của từng nguồn; kho APK tổng hợp không còn chứa APK Novel (trước đây Novel hiện nhầm ở mục Manga của Aniyomi/Nekoyomi).
- **Hỗ trợ HTTP/2 (0.1.1)**: Một số ứng dụng và bộ kiểm hỗ trợ HTTP/2; nguồn bị từ chối hoặc yêu cầu xác minh cần được xử lý theo quy định của trang.
- **Báo lỗi rõ ràng (0.1.1)**: trang yêu cầu đăng nhập (`ĐĂNG NHẬP`) hoặc Cloudflare Turnstile được báo đúng tên lỗi và cách xử lý (mở WebView, đăng nhập/xác minh).
- **Ảnh bìa & ảnh chương ổn định hơn trên Mangayomi/YomiHub (0.1.1)**: `Referer` của ảnh CDN dùng trang gốc; MangaDex dùng User-Agent ứng dụng.
- **Filter Extension 10 mục (0.0.9)**: Bộ lọc tìm kiếm & duyệt có 10 tiêu chí (*Sắp Xếp, Tình Trạng, Danh Mục, Phân Loại Nội Dung, Quốc Gia Phát Hành, Năm Phát Hành, Tìm Theo, Đánh Giá, Bản Dịch, Thể Loại*); lựa chọn và khả năng hỗ trợ tùy nguồn và ứng dụng.
- **Tách riêng 3 kho Anime / Manga / Novel (0.0.9)**: Cung cấp 3 kho APK độc lập (`repo/anime/index.min.json`, `repo/manga/index.min.json`, `repo/novel/index.min.json`) kèm 3 chỉ mục tách mục cho Mangayomi/YomiHub (`repo/mangayomi/{anime,manga,novel}.json`).
- **Phát video trong app (0.0.9)**: Khi nguồn cung cấp luồng `m3u8`/`mp4` tương thích, ứng dụng có thể phát bằng trình phát nội bộ; khả năng phát tùy nguồn.
- **Chặn quảng cáo & Bảo vệ runtime (0.0.9)**: Tích hợp `C.cleanAds` (Tampermonkey Adblock rules), `C.cleanDevTools` và `C.sniff` (chuẩn Tiyo / StreamSniper) trong `lib/lib_common.js`.
- **Tùy biến tên miền & Giữ nguyên tiến độ xem**: Cho phép chọn gương hoặc nhập `DOMAIN_CUSTOM` trên mọi app mà không làm mất thư viện, lịch sử hay mốc **Resume A Video** (`canon()`/`decanon()`).
- **Biểu tượng riêng 256×256 & Kiểm thử mạng thật**: 197/197 nguồn có logo PNG 256×256 riêng biệt và được kiểm thử tự động trước khi phát hành.

**EN:** The repository provides separate Anime, Manga and Novel indexes, configurable domains, filter controls and source-specific icons. Native playback and progress preservation depend on the source, app and available stream; recorded test results can become outdated.

---

## Cài đặt & Sử dụng / Getting Started

### Đường dẫn Repository / Repository URLs

| Ứng dụng / App | Mục đích / Purpose | Đường dẫn Repo / Repository URL |
|---|---|---|
| **Aniyomi** | Chỉ Anime & Video (45 APK) | `https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/anime/index.min.json` |
| **Nekoyomi** | Chỉ Truyện tranh (37 APK) | `https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/manga/index.min.json` |
| **Nekoyomi (Novel)** | Chỉ Tiểu thuyết (115 APK `NovelSource`) | `https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/novel/index.min.json` |
| **Aniyomi / Nekoyomi (Tổng hợp)** | Anime + Manga (82 APK; từ 0.1.1 không kèm Novel để Novel không lọt vào mục Manga) | `https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/index.min.json` |
| **Mangayomi / YomiHub (Tổng hợp)** | Tất cả Anime, Manga & Novel | `https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/index.json` |
| **Mangayomi / YomiHub (Tách mục)** | Chỉ Anime / Manga / Novel | `https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/mangayomi/anime.json` · `.../manga.json` · `.../novel.json` |
| **LNReader / IReader** | Tiểu thuyết (115 nguồn) | `https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/plugins.min.json` |
| **vBook / LeechText / YomiHub (vBook)** | Tất cả nguồn dạng gói `.zip` | `https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/plugin.json` |
| **Aidoku** (iOS / iPadOS) | Manga & Novel (152 gói `.aix`) | `https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/aidoku/index.min.json` |

> **Gốc CDN / Base CDN**: `https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/`

### Cài đặt nhanh bằng Deep Link / One-Click Deep Links

Mở trang này trên điện thoại và chạm vào liên kết tương ứng để thêm kho tự động:

- **Aniyomi (Anime — 45 nguồn)**:  
  [`aniyomi://add-repo?url=https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/anime/index.min.json`](aniyomi://add-repo?url=https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/anime/index.min.json)
- **Nekoyomi / Tachiyomi (Manga — 37 nguồn)**:  
  [`tachiyomi://add-repo?url=https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/manga/index.min.json`](tachiyomi://add-repo?url=https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/manga/index.min.json)
- **Nekoyomi (Novel — 115 nguồn)**:  
  [`tachiyomi://add-repo?url=https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/novel/index.min.json`](tachiyomi://add-repo?url=https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/novel/index.min.json)
- **Mangayomi / YomiHub**:  
  [`mangayomi://add-repo?repo_name=YomiHub-Extensions&manga_url=https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/mangayomi/manga.json&anime_url=https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/mangayomi/anime.json&novel_url=https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/mangayomi/novel.json`](mangayomi://add-repo?repo_name=YomiHub-Extensions&manga_url=https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/mangayomi/manga.json&anime_url=https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/mangayomi/anime.json&novel_url=https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/mangayomi/novel.json) (mỗi mục chỉ nhận đúng loại của nó)
- **LNReader / IReader**:  
  [`lnreader://repo/add?url=https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/plugins.min.json`](lnreader://repo/add?url=https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/plugins.min.json)
- **Aidoku (iOS / iPadOS)**:  
  [`aidoku://addSourceList?url=https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/aidoku/index.min.json`](aidoku://addSourceList?url=https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/aidoku/index.min.json)

### Hướng dẫn chi tiết từng ứng dụng / Installation by App

1. **Aniyomi / Nekoyomi**: Vào **Thêm** (*More*) → **Cài đặt** (*Settings*) → **Duyệt** (*Browse*) → **Kho tiện ích** (*Extension repositories*) → `+` → dán link tách riêng (`anime/index.min.json`, `manga/index.min.json`, `novel/index.min.json`) hoặc `index.min.json`.
   - *Lưu ý nâng cấp từ 0.0.4 trở về trước*: gỡ 4 tiện ích gộp cũ rồi cài APK từng nguồn mới; Source ID giữ nguyên nên không mất thư viện hay lịch sử.
   - *Lưu ý E-Hentai*: từ 0.0.8, gói đổi sang `eu.kanade.tachiyomi.extension.all.kiriehentai` (Đa ngôn ngữ); hãy gỡ bản `vi` cũ nếu còn cài song song.
2. **Mangayomi / YomiHub**: Vào **Tiện ích** (*Extensions*) → `⋮` → **Kho tiện ích** (*Repository*) → `+` → dán `https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/index.json` (hoặc các link tách mục `mangayomi/{anime,manga,novel}.json`).
3. **LNReader / IReader**: Vào **Tiện ích** (*Plugins*) → **Kho** (*Repositories*) → `+` → dán `https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/plugins.min.json`.
4. **vBook / LeechText**: Vào **Cài đặt** → **Kho tiện ích** → **Thêm** → dán `https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/plugin.json`.
5. **Aidoku** (≥ 0.8.3): Vào **Settings** → **Source Lists** → `+` → dán `https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/aidoku/index.min.json`, sau đó vào **Browse** để cài gói `.aix`.

**EN:** In your app's extension repository settings, add the matching URL from the table above, then browse and install the desired source. Aidoku uses **Settings → Source Lists → +**. When upgrading an old bundled APK, remove the old bundle first; source IDs remain stable.

---

## Tải về bản phát hành / Releases & Downloads

Trang phát hành chính thức: **https://github.com/YomiHub-Project/YomiHub-Extension-Repo/releases/tag/v0.1.5**

Kích thước lấy từ `Output/` cục bộ, không xác minh tệp trên Release. / Sizes come from local `Output/`, not from verified Release assets.

| Tệp / Asset | Dung lượng / Size | Mô tả / Description |
|---|---|---|
| [YomiHub-Extension-0.1.5-aidoku.zip](https://github.com/YomiHub-Project/YomiHub-Extension-Repo/releases/download/v0.1.5/YomiHub-Extension-0.1.5-aidoku.zip) | 24.38 MB | Gói ZIP `.aix` WASM cho Aidoku (iOS/iPadOS) / *Aidoku WASM packages* |
| [YomiHub-Extension-0.1.5-aniyomi-apks.zip](https://github.com/YomiHub-Project/YomiHub-Extension-Repo/releases/download/v0.1.5/YomiHub-Extension-0.1.5-aniyomi-apks.zip) | 26.02 MB | Gói ZIP 45 APK Anime cho Aniyomi / *45 Anime APKs for Aniyomi* |
| [YomiHub-Extension-0.1.5-lnreader-ireader.zip](https://github.com/YomiHub-Project/YomiHub-Extension-Repo/releases/download/v0.1.5/YomiHub-Extension-0.1.5-lnreader-ireader.zip) | 11.73 MB | Gói ZIP plugin ES5 cho LNReader & IReader / *LNReader & IReader plugins* |
| [YomiHub-Extension-0.1.5-mangayomi-yomihub.zip](https://github.com/YomiHub-Project/YomiHub-Extension-Repo/releases/download/v0.1.5/YomiHub-Extension-0.1.5-mangayomi-yomihub.zip) | 14.90 MB | Gói ZIP module JS cho Mangayomi & YomiHub / *Mangayomi & YomiHub JS bundle* |
| [YomiHub-Extension-0.1.5-nekoyomi-novel-apks.zip](https://github.com/YomiHub-Project/YomiHub-Extension-Repo/releases/download/v0.1.5/YomiHub-Extension-0.1.5-nekoyomi-novel-apks.zip) | 64.11 MB | Gói ZIP 115 APK Novel cho Nekoyomi (`NovelSource`) / *115 Novel APKs* |
| [YomiHub-Extension-0.1.5-tachiyomi-apks.zip](https://github.com/YomiHub-Project/YomiHub-Extension-Repo/releases/download/v0.1.5/YomiHub-Extension-0.1.5-tachiyomi-apks.zip) | 20.84 MB | Gói ZIP 37 APK Manga cho Nekoyomi / Tachiyomi / *37 Manga APKs* |
| [YomiHub-Extension-0.1.5-vbook-leechtext.zip](https://github.com/YomiHub-Project/YomiHub-Extension-Repo/releases/download/v0.1.5/YomiHub-Extension-0.1.5-vbook-leechtext.zip) | 4.79 MB | Gói ZIP tiện ích chuẩn vBook & LeechText / *vBook & LeechText packages* |
| [index.json](https://github.com/YomiHub-Project/YomiHub-Extension-Repo/releases/download/v0.1.5/index.json) | 134.8 KB | Chỉ mục kho Mangayomi / YomiHub / *Mangayomi & YomiHub index* |
| [index.min.json](https://github.com/YomiHub-Project/YomiHub-Extension-Repo/releases/download/v0.1.5/index.min.json) | 25.2 KB | Chỉ mục kho APK tổng hợp Aniyomi / Nekoyomi / *Combined APK repo index* |
| [plugin.json](https://github.com/YomiHub-Project/YomiHub-Extension-Repo/releases/download/v0.1.5/plugin.json) | 95.6 KB | Chỉ mục kho vBook / LeechText / *vBook & LeechText repo index* |
| [plugins.min.json](https://github.com/YomiHub-Project/YomiHub-Extension-Repo/releases/download/v0.1.5/plugins.min.json) | 41.4 KB | Chỉ mục kho LNReader / IReader / *LNReader & IReader plugin index* |


---

## Điểm mới trong phiên bản 0.1.5 / What's New in 0.1.5

Xem lịch sử chi tiết tại [CHANGELOG.md](CHANGELOG.md) và ghi chú kỹ thuật tại [TECHNICAL_UPDATE_NOTES.md](TECHNICAL_UPDATE_NOTES.md).

**EN:** See [CHANGELOG.md](CHANGELOG.md) and [TECHNICAL_UPDATE_NOTES.md](TECHNICAL_UPDATE_NOTES.md) for the full release history and technical notes. The ten filter fields are sort, status, category, content rating, country, year, search by, rating, translation and genres; available choices depend on each source and app.

- **Trang 2 không còn lặp trang 1:** nhiều trang web trả lại đúng danh sách cũ khi hỏi trang 2. Tiện ích nay nhận ra và dừng, ở cả 9 ứng dụng. Các nguồn có trang 2 thật (HotPhim, LuPhim, GuPhim, XemPhimGi, TruyenQQ.com.vn, GocTruyenTranh, E-Hentai, WeebCentral…) được sửa để sang trang đúng.
- **Tự đổi tên miền an toàn hơn:** khi mất mạng, tiện ích chỉ chuyển sang tên miền dự phòng nào mở được đúng trang, và sau 12 giờ thử lại tên miền chính. Trước đây chập mạng một lần có thể làm nguồn hỏng cho tới khi đổi cài đặt.
- **Thể loại ở trang chi tiết phim:** thêm cho HotPhim, LuPhim, BLVietsub, GuPhim, HayChill, HentaiVietsub.com, HHPanda, HiHiPhim, Hồng Quả, PhimTV, WatchHentai.
- **Thêm mục ở trang chủ:** HotPhim và LuPhim có Phim bộ, Phim lẻ, Phim chiếu rạp, Anime/Hoạt hình; TruyenGG và TruyenQQ.com.vn có thêm mục.
- **Thông báo lỗi đúng nguyên nhân:** không còn báo nhầm "Cloudflare" khi trang chỉ đang quá tải (429, 503). Trang đòi đăng nhập hoặc có bảo vệ được ghi rõ.
- **Bộ kiểm tra mới** `tools/test/tabs-check.mjs`: mở từng mục, trang 2 và thể loại của mọi nguồn để tìm mục trống, mục trùng.
- **RoPhim:** `www.rophim.net`, đọc theo giao diện mới của trang. Lịch sử xem từ tên miền cũ được giữ.
- **Phimmoi:** `phimmoiw.org.uk`. **SexVietTop:** `sexvietchill.com`. **MotPhim:** `motphimchill1.com`.
- **vBook, LeechText:** nhiều nguồn không hiện danh sách nào vì tiện ích gọi hàm mà vBook không có (`Cannot find function is`). Lỗi có từ 0.0.1, có thể ảnh hưởng tới 94 nguồn; nay đã sửa.
- **Mangayomi trên Android 10 trở xuống:** ảnh truyện không còn báo "This image couldn't be loaded". Đây là lỗi của Mangayomi 0.9.97; tiện ích tự nhận ra máy và tránh lỗi. Khi đó chế độ lật trang không phóng to được. Có thể đổi trong cài đặt từng nguồn: Tự động, Luôn bật, Tắt.
- **Mangayomi phát phim nhưng đen hình** (gặp trên Galaxy Note 9): mở tệp `Mangayomi/mpv/mpv.conf`, xoá dòng `glsl-shaders=""` rồi mở lại app. Tệp này thuộc về ứng dụng nên tiện ích không sửa được.
- **Phim phát lại được bằng trình phát của ứng dụng:** NguonC, MotPhim, HotPhim, LuPhim.
- **Twitch:** tìm kiếm chạy lại; mục Tiếng Việt chỉ còn kênh tiếng Việt; hết thông báo "Thiếu … tập".
- **Dailymotion:** các mục Âm nhạc, Tin tức, Thể thao, Trò chơi và thể loại có video trở lại; bỏ mục luôn trống. Video vẫn chưa phát được.
- **YouTube, TikTok, Douyin:** tên video không còn hiện thành thể loại trong bộ lọc.
- **TruyenQQ:** bỏ chương trùng, thêm máy chủ ảnh dự phòng. **CBHentai:** đọc được trang tìm kiếm giao diện mới.
- **Ảnh bìa:** HiHiPhim, UngTyComics, VinaHentai, E-Hentai, MissKon, Navy Team hiện đúng bìa.
- **NetTruyen (3 nguồn):** bỏ các mục đã bị trang gỡ (404). **ManhwaBuddy, Navy Team:** thứ tự chương đúng.
- **Tiểu thuyết:** Novel Next và Quanwen hoạt động lại; Web Truyện Chữ lấy đủ mục lục (trước chỉ 56/1370 chương); xsw không còn cắt ở 500 chương; Qimao đọc thể loại thật; Valvrareteam lọc đúng Đang tiến hành và Hoàn thành; LNKuro bỏ chữ của máy đọc khỏi nội dung.
- **Hang Truyện Chữ, ijjjxsxzw:** đọc lại được.
- **AVSub:** tìm ra phim mà kho phát được đặt tên khác hoặc chưa có, và hiện đủ số tập (Shinja Zero, Nia Liston, Dark Summoner: 12 tập). Tập chưa có luồng phát trong ứng dụng được ghi rõ. Khi trang chặn ứng dụng, tiện ích báo cần mở WebView thay vì hiện danh sách trống.
- So icon của 197 tiện ích với logo hiện tại của từng trang, thay hoặc sửa 51 icon.
- **MotPhim** không còn mang nhầm logo của Phimmoi. 14 nguồn phim từng dùng chung hình mảnh ghép (HHPanda, HotPhim, LuPhim, VTV Go…) nay hiện logo riêng của trang.
- Nhiều nguồn chỉ có chữ cái (Kho Truyện Chữ, Truyện Full, Web Truyện Chữ, Bilibili, BL Bất Tử…) nay có logo thật; GuPhim, Si Truyện CV, TruyenC, Hang Truyện Chữ… theo logo mới của trang.
- 10 icon nền trong suốt được sửa và thêm nhãn loại Phim, Truyện, Tiểu thuyết như các nguồn khác.
- Đo mạng thật 30/12/2026: 126/197 nguồn đạt (Phim 28/45, Truyện tranh 29/37, Tiểu thuyết 69/115); 0.1.4 đo sáng cùng ngày được 124/197. Phần còn lại chủ yếu do trang ngừng hoạt động, đòi đăng nhập, có Cloudflare/CAPTCHA hoặc bị chặn mạng.
- MotPhim lúc mở được lúc không vì nhà mạng chặn từng lúc. HHPanda chỉ phát được tập đã có ở kho phim công khai.
- Có cho cả 9 ứng dụng: Aniyomi, Nekoyomi, Mangayomi, YomiHub, LNReader, IReader, vBook, LeechText và Aidoku. Bản Aidoku chỉ được kiểm bằng trình mô phỏng.
- RoPhim bị một số nhà mạng Việt Nam chặn, cần VPN. CBHentai và Sonako đòi xác minh trong trình duyệt.
- Cập nhật thẳng từ 0.1.4: tên gói APK, khoá ký và ID nguồn không đổi.

### Có từ các bản trước / From earlier releases

- **Hệ thống Bộ Lọc thống nhất 10 mục (Filter Extension + chuẩn Tiyo):**
  - Triển khai đồng bộ 10 bộ lọc trên `runtime/engine.js`, `runtime/rhino-prelude.js`, `hosts/mangayomi.tail.js`, `hosts/lnreader.js`, `hosts/aidoku.tail.js`, `aidoku/bridge` (`BRIDGE_REV = 5`), và các module Android Kotlin (`VBookAnimeFactory`, `VBookMangaFactory`, `VBookNovelFactory`):
    1. `sort` — *Sắp Xếp* (Mặc định, Mới cập nhật, Phổ biến nhất, Xem nhiều nhất, Đánh giá cao, Tên A-Z)
    2. `status` — *Tình Trạng* (Tất Cả, Đang Tiến Hành, Tạm Ngưng, Hoàn Thành)
    3. `category` — *Danh Mục* (tự động từ `tabs` của nguồn)
    4. `content_rating` — *Phân Loại Nội Dung* (Tất Cả, An toàn SFW, 18+ NSFW)
    5. `country` — *Quốc Gia Phát Hành* (Việt Nam, Trung Quốc, Nhật Bản, Hàn Quốc, Âu Mỹ, Khác)
    6. `year` — *Năm Phát Hành* (2026 → 2020, Trước 2020)
    7. `search_by` — *Tìm Theo* (Tên, Tác giả, Từ khóa)
    8. `rating` — *Đánh Giá* (9+, 8+, 7+, 5+ sao)
    9. `translation` — *Bản Dịch* (Vietsub / Dịch, Thuyết minh / Lồng tiếng, Convert, Raw / Gốc)
    10. `genres` — *Thể Loại* (nhóm CheckBox theo nguồn / thể loại chuẩn)
- **Tách riêng hoàn toàn Anime / Manga / Novel (45 / 37 / 115):**
  - Bổ sung module Android `novel-core` và `novel` chuẩn ABI `NovelSource` của Nekoyomi, dựng **197 APK** (45 Anime + 37 Manga + 115 Novel) với `APK_REV = 2`.
  - Xuất 3 kho APK độc lập (`repo/anime/`, `repo/manga/`, `repo/novel/`) có đầy đủ `index.min.json`, `repo.json`, `apk/`, `icon/` và 3 chỉ mục tách mục Mangayomi (`repo/mangayomi/{anime,manga,novel}.json`).
- **Phát video trực tiếp trong ứng dụng (Direct In-App Playback — KHÔNG qua WebView):**
  - Nâng cấp `track()` trong `lib/lib_generic.js` và `videos()` trong `runtime/engine.js`: bóc iframe nhiều tầng (tối đa depth 3), loại bỏ `type: 'webview'` khi dò được luồng phát, gắn đầy đủ `Referer`/`Origin`/`User-Agent`.
- **Chặn quảng cáo & Giải mã nâng cao (Tampermonkey Adblock Script + DevTools Project):**
  - Bổ sung `C.cleanAds(docOrHtml)` trong `lib/lib_common.js` (loại banner, popup, overlay, iframe quảng cáo không kích hoạt anti-adblock), lọc ảnh rác trong `pages()` và iframe quảng cáo trong `track()`, củng cố `C.cleanDevTools` và `C.sniff`.
- **Chuyển kho chính thức sang tổ chức `YomiHub-Project/YomiHub-Extension-Repo`:**
  - Cập nhật toàn bộ URL `raw.githubusercontent.com`, GitHub Releases, và cấu hình `publish.ps1` / `build-all.mjs` / `aniyomi-index.mjs`.
- **Kiểm thử mạng thật / Live tests (2026-12-30):** **126/197 PASS (64.0%)** (Phim 28/45 · Truyện tranh 29/37 · Tiểu thuyết 69/115); mô phỏng Aidoku đạt **92/152**. Các kết quả đã ghi không bảo đảm phiên bản hiện tại vẫn hoạt động / Recorded results do not guarantee current availability.

---

## Danh mục nguồn / Source Catalog

Kiểm thử tự động trên mạng Việt Nam / Automated tests in Vietnam (2026-12-30): **126/197** nguồn đạt chuỗi đã kiểm / sources passed the recorded steps.

Từ 0.1.4, cách đếm của bộ kiểm thử đã đổi: chương chỉ có ảnh không còn bị tính là lỗi, nên không so trực tiếp với số của bản trước / Counting changed in 0.1.4: image-only chapters no longer count as failures, so the number is not directly comparable with earlier releases.

Ký hiệu: ✅ đạt lần kiểm thử đã ghi · ⛔ ngừng hoạt động (vẫn giữ trong kho) · 🛡️ Cloudflare · 🌐 bị chặn ở VN · 🔐 cần đăng nhập · 🔒 chống lấy dữ liệu · 🧩 cần API/máy chủ riêng · 🟡 chạy một phần · 🔴 không truy cập được. Kết quả có thể đã cũ / Results may be stale.

### Phim & Video / Anime & Video (45)

| # | Nguồn / Source | Tên miền / Domain | Ngôn ngữ / Lang | 18+ | Trạng thái / Status |
|---|---|---|---|---|---|
| 1 | Anime47 | anime47.best | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 2 | AnimeVn.Net | animevn.net/the-loai/anime | vi |  | ⛔ **Ngừng hoạt động** – 0.1.1 (04/12/2026): animevn.net hiện "Sorry, the website has been stopped" (kiểm bằng trình duyệt + domprobe) |
| 3 | Bilibili | www.bilibili.tv | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 4 | VTV Go | vtvgo.vn | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 5 | Rổ Phim | www.rophimhd.com/phimhay | vi |  | 🌐 30/12/2026: tên miền mới www.rophim.net (chủ dự án gửi). Mạng Việt Nam đang thử chặn kết nối thường tới trang (trình duyệt vào được qua HTTP/3) nên app cần VPN. Phim được phát từ kho phim công khai (KKPhim, AnimeAPI, VSMOV) khi có đúng phim, đúng tập |
| 6 | HotPhim | hotphim.org | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 7 | AVSub – AnimeVietsub | animevietsub.nl | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 8 | HayChill | phimhaychill.org | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 9 | XemPhimGi | xemphimgi.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 10 | NextPhim | nextphim.net | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 11 | Vfilm | vfilm.vn | vi |  | ⛔ **Ngừng hoạt động** – 16/12/2026: vfilm.vn (http/https, www) không phản hồi cả từ Windows lẫn trình duyệt Cốc Cốc (HTTP 0 / trang lỗi) — giữ nguồn, đánh dấu ngừng |
| 12 | Phimmoi | phimmoii.mom | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 13 | PornHub | www.pornhub.com | all | 🔞 | 🌐 nhà mạng Việt Nam chặn IP (kết nối hết giờ cả khi dùng DNS 1.1.1.1) – bật Tor/VPN trong app; mã nguồn không lỗi |
| 14 | FikFap | fikfap.com | all | 🔞 | ✅ Đạt lần kiểm thử đã ghi |
| 15 | Tik.Porn | tik.porn | all | 🔞 | 🌐 nhà mạng Việt Nam chặn IP (kết nối hết giờ cả khi dùng DNS 1.1.1.1) – bật Tor/VPN trong app; mã nguồn không lỗi |
| 16 | Kwiky | kwiky.com/cams?AFNO=2-162764.38182 | all | 🔞 | 🔐 trang SPA (kwiky.com) không có danh sách video công khai; mọi endpoint /api/v1/*, /api/v2/*, /api/state/v1/{user,config} đều trả 401 Unauthorized khi chưa đăng nhập |
| 17 | xFree | www.xfree.com | all | 🔞 | 🔒 Cloudflare 403 (Just a moment...) ở toàn bộ trang chủ, /api/* và sitemap.xml; không có JSON API công khai |
| 18 | FapReel | fapreel.com | all | 🔞 | ✅ Đạt lần kiểm thử đã ghi |
| 19 | SexVietTop | top1sexvn.com | vi | 🔞 | ✅ Đạt lần kiểm thử đã ghi |
| 20 | Xôi Lạc | xoilacxxi.cc | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 21 | MotPhim | motphimc.my | vi |  | 🔴 Không truy cập được (tên miền chết / bị chặn) |
| 22 | HiHiPhim | hihiphim.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 23 | PhimMoiHD | phimmoihd.online | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 24 | BLVietsub | www.blvietsub.vip | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 25 | Dailymotion | www.dailymotion.com/vn | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 26 | Douyin | www.douyin.com | zh |  | 🧩 danh sách chủ đề nóng chạy không cần máy chủ; xem video cần máy chủ Douyin_TikTok_Download_API tự dựng (đặt trong cài đặt nguồn) |
| 27 | FreeReels | free-reels.com | vi |  | 🔒 Vue SPA (free-reels.com); API api.free-reels.com/fr-api/* yêu cầu chữ ký oauth_signature/oauth_token/device-hash của app com.freereels.app và timeout kết nối từ mạng VN |
| 28 | GuPhim | guphimz.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 29 | HentaiVietsub.com | hentaivietsub.com | vi | 🔞 | ✅ Đạt lần kiểm thử đã ghi |
| 30 | HHPanda | hhpanda.st | vi |  | 🔒 0.1.4 (25/12/2026): trình phát streamfree.vip được bảo vệ (không vượt). Phim được phát từ kho phim công khai (KKPhim, AnimeAPI, VSMOV) khi có đúng phim, đúng mùa, đúng tập; phim không có ở kho công khai thì báo lỗi rõ ràng (đo 20 phim, tập mới nhất: 6 phát được; các tập cũ nhiều hơn) |
| 31 | HHTQHAY.VIP | hhtqhay.vip | vi |  | 🔒 hhtqhay.vip bị Cloudflare 403 ở trang chủ và admin-ajax.php; mirror hhtq.sh dùng trình phát streamfree.vip mã hoá bytecode + nonce như hhpanda |
| 32 | Hồng Quả | hongguoduanju.com | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 33 | iQIYI | www.iq.com | zh |  | 🧩 30/12/2026: có danh sách công khai (pcw-api.iqiyi.com) nhưng luồng cần chữ ký/DRM; đối chiếu 10 phim mới với kho phim công khai chỉ khớp 2 nên chưa làm |
| 34 | LuPhim | luphim.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 35 | MGTV | w.mgtv.com | vi |  | 🧩 30/12/2026: có danh sách công khai (pianku.api.mgtv.com) nhưng luồng cần chữ ký/DRM; đối chiếu 10 phim mới với kho phim công khai chỉ khớp một phần nên chưa làm |
| 36 | NguonC | phim.nguonc.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 37 | Phim Nhựa | phimnhua.online | vi |  | ⛔ **Ngừng hoạt động** – Cloudflare 530 (máy chủ gốc ngừng) |
| 38 | Phim4K | phim4k.xyz | vi |  | ⛔ **Ngừng hoạt động** – tên miền chết; phim4k.net là trang cờ bạc |
| 39 | PhimTV | phimtv.my | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 40 | Showbox | pixnet.cc | vi |  | ⛔ **Ngừng hoạt động** – 0.1.4 (25/12/2026): pixnet.cc nay chuyển hướng sang rophimz.org.uk (một trang RoPhim khác, không phải ShowBox) |
| 41 | TikTok | www.tiktok.com | all |  | ✅ Đạt lần kiểm thử đã ghi |
| 42 | Twitch | www.twitch.tv | all |  | ✅ Đạt lần kiểm thử đã ghi |
| 43 | WatchHentai.net | watchhentai.net | en | 🔞 | ✅ Đạt lần kiểm thử đã ghi |
| 44 | YouTube | www.youtube.com | all |  | ✅ Đạt lần kiểm thử đã ghi |
| 45 | AnimeHay | animehay.ac | vi |  | ✅ Đạt lần kiểm thử đã ghi |

### Truyện tranh / Manga & Comic (37)

| # | Nguồn / Source | Tên miền / Domain | Ngôn ngữ / Lang | 18+ | Trạng thái / Status |
|---|---|---|---|---|---|
| 1 | CBHentai | hentaicube.xyz | vi | 🔞 | 🔒 hentaicube.xyz / 2tencb.pro bị Cloudflare Turnstile (403) — mở trong WebView |
| 2 | Dâm Cô Nương | damconuong.pet | vi | 🔞 | ✅ Đạt lần kiểm thử đã ghi |
| 3 | SayHentai | sayhentai.cx | vi | 🔞 | 🔒 30/12/2026: trang thỉnh thoảng đòi xác minh Cloudflare; đã đọc được chương trong YomiHub trên Note 9. Nếu báo CLOUDFLARE thì mở WebView một lần rồi tải lại |
| 4 | CBunu Comic | cucbongunu.com | vi | 🔞 | ✅ Đạt lần kiểm thử đã ghi |
| 5 | cosplaytele | cosplaytele.com | vi | 🔞 | ✅ Đạt lần kiểm thử đã ghi |
| 6 | Destin Team | destinteam.xyz | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 7 | Dưa Leo truyện | dualeotruyenbet.com | vi | 🔞 | 🔐 dualeotruyen.info hoạt động (danh sách/tìm kiếm/chi tiết công khai), nhưng các chương khoá đăng nhập (.auth-protected) — đăng nhập trong WebView (dualeotruyenbet.com đã chết) |
| 8 | E Hentai | e-hentai.org | vi | 🔞 | ✅ Đạt lần kiểm thử đã ghi |
| 9 | Góc Truyện Tranh | goctruyentranhvui41.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 10 | HentaiVN | hentaivnreal.com | vi | 🔞 | ✅ Đạt lần kiểm thử đã ghi |
| 11 | Hắc Ám Chi Các | haccbl.xyz | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 12 | Jelly Comics | jellycomics.online | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 13 | JulyComic | julycomics.site | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 14 | LuotTruyen | luottruyen.net | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 15 | MangaDex | mangadex.org | all |  | ✅ Đạt lần kiểm thử đã ghi |
| 16 | ManhwaBuddy | manhwabuddy.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 17 | MimiHentai - Mimimoe | mimimoe.moe | vi | 🔞 | 🔒 mimihentai.moe bị Cloudflare 403 — mở trong WebView |
| 18 | Misskon | misskon.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 19 | MoeTruyen | truyen.moe | vi |  | 🔒 ảnh chương cấp qua token "page-access" (bảo vệ ảnh) |
| 20 | My Reading Manga | myreadingmanga.info | all |  | 🔒 myreadingmanga.info bị Cloudflare 403 Verification Required — mở trong WebView |
| 21 | Navy Team Comic | navyteams.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 22 | NetTruyen18 | nettruyen18.com | vi | 🔞 | ✅ Đạt lần kiểm thử đã ghi |
| 23 | NetTruyenViet | nettruyenviet10.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 24 | NetTruyenZ | nettruyenz.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 25 | Roads Team | roadsteami.net | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 26 | Thế Giới Truyện | thegioitruyen.vn | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 27 | TruyenGG | truyenggvn.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 28 | TruyenQQ | truyenqqko.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 29 | TruyenQQ | truyenqq.com.vn | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 30 | Truyentranhdammyy | truyentranhdammyy.site | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 31 | TVKH | bananacoo.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 32 | VinaHentai | vinahentai.bond | vi | 🔞 | ✅ Đạt lần kiểm thử đã ghi |
| 33 | WebtoonScan | webtoonscan.com | en |  | ✅ Đạt lần kiểm thử đã ghi |
| 34 | Weeb Central | weebcentral.com | en |  | ✅ Đạt lần kiểm thử đã ghi |
| 35 | Đọc Truyện Tranh BL | truyentranhbl.com | vi |  | 🔐 chương truyện chỉ mở khi đăng nhập Google (WP Manga Images Protection) — đăng nhập trong WebView |
| 36 | Ưng Tỷ Comics | ungtycomics.net | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 37 | BL Bất Tử | blbattu.com | vi |  | 🔒 0.1.4 (25/12/2026): ảnh chương được mã hoá (InitMangaEncryptedChapter); xem bằng WebView |

### Tiểu thuyết / Novel & Light Novel (115)

| # | Nguồn / Source | Tên miền / Domain | Ngôn ngữ / Lang | 18+ | Trạng thái / Status |
|---|---|---|---|---|---|
| 1 | Ln.Hako.Vn (Hako) | ln.hako.vn | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 2 | Sonako | sonako.fandom.com/vi/wiki/Sonako_Light_Novel | vi |  | 🔒 sonako.fandom.com bị Cloudflare 403 JS challenge |
| 3 | 07br | www.bqg128.xyz/# | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 4 | 101kks | 101kks.com | zh |  | 🔒 101kks.com bị Cloudflare 403 JS challenge — mở trong WebView |
| 5 | 101Minc | www.101Minc.com | zh |  | 🔒 www.101minc.com bị Cloudflare 403 Turnstile — mở trong WebView |
| 6 | 52shuku by QuocBao | www.52shuku.net | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 7 | 69shu - repo Đường đen | 69shuba.com | zh |  | 🔒 trùng nguồn 69shuba.com, bị Cloudflare 403 JS challenge; tìm kiếm dùng Engine.newBrowser() chỉ chạy trên vBook |
| 8 | 69书吧 | www.69shuba.com | zh |  | 🔒 69shuba.com/.cx bị Cloudflare 403 JS challenge (69shuba.tw Turnstile, 69shu.xyz ESA); tìm kiếm dùng Engine.newBrowser() chỉ chạy trên vBook |
| 9 | 75zwcom | m.qiwubiquge.com | zh |  | 🔒 30/12/2026: các tên miền 75zw/75biquge không kết nối được (lỗi máy chủ hoặc không phân giải) |
| 10 | 8book | www.8book.com | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 11 | alicesw | www.alicesw.com | zh | 🔞 | 🔒 24/12/2026: danh sách, tìm kiếm, chi tiết, mục lục chạy; nội dung chương trả 403 READER_TICKET_REQUIRED (trang bắt mở bằng trình duyệt) — đọc trong WebView |
| 12 | allin1 | 14.225.254.182 | vi |  | 🔒 0.1.4 (25/12/2026): trang đòi xác minh JavaScript/cookie khi đọc chương; đọc bằng WebView |
| 13 | App Truyện Chữ | apptruyenchu.pro | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 14 | Boylove Bất Tử | boylovebattu.com | vi |  | ⛔ **Ngừng hoạt động** – tên miền boylovebattu.com hết hạn (13/12/2026); trang mới blbattu.com là truyện tranh ảnh mã hoá AES-GCM — không giải mã (quy tắc 27), giữ nguồn, đánh dấu ngừng |
| 15 | Bàn Long | blhvip.vn | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 16 | ciyuanji | www.ciyuanji.com | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 17 | czbooks - repo Đường đen | czbooks.net | zh |  | 🔒 czbooks.net bị Cloudflare 403 JS challenge — mở trong WebView |
| 18 | Deqixs | www.deqixss.com | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 19 | douban | read.douban.com | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 20 | Dưa Hấu | xgmf.zuanqianyi.com | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 21 | Faloo | faloo.com | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 22 | Fan MTL | www.fanmtl.com | en |  | ✅ Đạt lần kiểm thử đã ghi |
| 23 | Giới Truyện | gioitruyen.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 24 | gongzicp | www.gongzicp.com | zh |  | 🧩 Vue SPA; API /webapi/novel/* mã hoá AES nội dung + Alibaba NoCaptcha ncCheck ("访问异常") |
| 25 | Gấu Mèo Team | gaumeoteam.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 26 | Hameln (Syosetu.org) | syosetu.org | ja |  | 🔒 syosetu.org bị Cloudflare 403 & chặn IP ngoài Nhật Bản — cần WebView + VPN Nhật |
| 27 | Hang Truyện Chữ | hangtruyenchu.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 28 | html5.qq.com | bookshelf.html5.qq.com | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 29 | idejian | www.idejian.com | zh |  | 🔒 www.idejian.com và m.idejian.com trả HTTP 202 anti-bot JS challenge (Tencent Chaos VM / probe.js) |
| 30 | ijjjxsxzw | m.ijjjxsxzw.com | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 31 | ixdzs8 | ixdzs8.com | zh |  | 🔒 16/12/2026: trang chương trả "Loading..." kèm script chuyển hướng dùng cookie + thời gian (trang thử JS) — không thực thi/vượt; đọc chương qua WebView |
| 32 | JJWXC · Tấn Giang | www.jjwxc.net | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 33 | Jjwxc-repo duongden💰✅ | www.jjwxc.net | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 34 | Kakuyomu | kakuyomu.jp | ja |  | ✅ Đạt lần kiểm thử đã ghi |
| 35 | Kho Truyện Chữ | khotruyenchu.fun | vi |  | 🔒 30/12/2026: khotruyenchu.fun chặn kết nối từ tiện ích bằng trang "Đang kiểm tra trình duyệt" (403); mở bằng WebView |
| 36 | La Cà Truyện | lacatruyen.live | vi |  | ⛔ **Ngừng hoạt động** – tên miền chết |
| 37 | Langgee | v5.langge.uk | zh |  | ⛔ **Ngừng hoạt động** – HTTP 502 |
| 38 | LN Kuro | lnkuro.top | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 39 | LOFTER | www.sudugu.org | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 40 | LoHi | lohi2.com | vi |  | 🔐 lohi2.com là Next.js SPA, API api.lohi2.com/novel trả 403 authentication_required |
| 41 | LoppyToon | loppytoon.com | vi | 🔞 | ⛔ **Ngừng hoạt động** – tên miền chết |
| 42 | Luvevaland | luvevalandn2.co | vi |  | 🔒 luvevalandn2.co bị Cloudflare 403 — mở trong WebView |
| 43 | MangaDM | mangadm.me | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 44 | Matt Reading Translations | mattreadingtranslations.com | en |  | ✅ Đạt lần kiểm thử đã ghi |
| 45 | Mino Truyện | minotruyenv6.xyz | vi |  | 🔒 minotruyenv6.xyz / api.cloudkk-v2.xyz mã hoá nội dung chương tiểu thuyết trong ảnh PNG 69x69 (renderFromImage) |
| 46 | Minttea Novel | mintteanovel.com | vi |  | 🔐 chương truyện (kể cả chương 1) bị khoá đăng nhập (.lock-card) |
| 47 | MonkeyD | monkeydd.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 48 | Moyue · Mặc Duyệt | moyue.app | vi |  | 🔒 khách chỉ đọc được 5 chương mỗi ngày trên một IP; đọc thêm cần tài khoản |
| 49 | MTC | metruyencv.biz | vi |  | ⛔ **Ngừng hoạt động** – metruyencv.xyz không phân giải |
| 50 | Mê Truyện Chữ | metruyenchu.com.vn | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 51 | Mê Truyện CV | metruyencv.com.vn | vi |  | ⛔ **Ngừng hoạt động** – trang báo "Tạm biệt!" (đóng cửa) |
| 52 | Mê Đọc Truyện | medoctruyen.vn | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 53 | Mọt Truyện | mottruyen.app | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 54 | Navy Team Novel | navyteams.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 55 | NetTruyen | nettruyen.com.vn | vi |  | 🌐 nettruyen.com.vn không phân giải (NXDOMAIN) và máy chủ cũ dùng khoá TLS cũ (DH key too small) |
| 56 | Novel Next | www.novelnext.me | en |  | ✅ Đạt lần kiểm thử đã ghi |
| 57 | NovelFull.Net | novelfull.net | en |  | 🔒 novelfull.net bị Cloudflare 403 Attention Required — mở trong WebView |
| 58 | NovelPhoenix | novelphoenix.net | en |  | ✅ Đạt lần kiểm thử đã ghi |
| 59 | Novelpia Global | global.novelpia.com | en |  | ✅ Đạt lần kiểm thử đã ghi |
| 60 | piaotian-app | www.piaotianapp.com | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 61 | po18 | www.po18.tw | zh | 🔞 | 🔐 30/12/2026: www.po18.tw vẫn bảo trì (thông báo POPO 24/12/2026), danh sách trả 404 |
| 62 | po18sm | www.po18sm.com | zh | 🔞 | ✅ Đạt lần kiểm thử đã ghi |
| 63 | qimao | www.qimao.com | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 64 | qmbook | m.bqg998.cc/# | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 65 | quanben | quanben.io | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 66 | quanwenyuedu | www.quanwenyuedu.io | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 67 | QuyKiep | quykiep.com | vi |  | 🔒 30/12/2026: danh sách /truyen còn hiện nhưng trang truyện trả 404 |
| 68 | Shinigami LN Team | shinigamilnteam.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 69 | Si Truyện CV | sitruyencv.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 70 | Snapd | m.snapd.net | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 71 | sohu | www.sohu.com | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 72 | STV App Vi | sangtacviet.com | vi |  | 🔒 sangtacviet.com yêu cầu xác minh JavaScript/cookie để đọc chương (API trả mã 7); danh sách, tìm kiếm, mục lục chạy bình thường — mở chương bằng WebView |
| 73 | sudugu | www.sudugu.org | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 74 | sweetastes | www.bjtriz.com | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 75 | Syosetu | syosetu.com | ja |  | ✅ Đạt lần kiểm thử đã ghi |
| 76 | Syosetu R18 | novel18.syosetu.com | ja | 🔞 | ✅ Đạt lần kiểm thử đã ghi |
| 77 | Sói Xám (Fanqie) | api.langge.cf | zh |  | ⛔ **Ngừng hoạt động** – api.langge.cf không phân giải |
| 78 | TaoNovel | tybook.taoyuewenhua.net | zh |  | 🧩 máy chủ API di động (tybook.taoyuewenhua.net) yêu cầu app id/token (errcode 202: Empty app id) |
| 79 | Tinh Linh | tinhlinh.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 80 | Tiệm Truyện Chữ | tiemtruyenchu.cloud | vi |  | 🔐 tiemtruyenchu.cloud chuyển hướng sang trang đăng nhập, không đọc công khai được |
| 81 | Truyen H | truyenh.top | vi | 🔞 | 🔒 truyenh.top: danh sách/mục lục chạy bình thường, trang chương bị Cloudflare Turnstile (403) — mở chương bằng WebView |
| 82 | TruyenC | truyenc.net | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 83 | TruyenCV.io | truyencv.io | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 84 | TruyenDich.AI | truyendich.space | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 85 | truyenfull | truyenfull.live | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 86 | Truyện Chữ | truyenchu.net | vi |  | ⛔ **Ngừng hoạt động** – truyenchu.net trả HTTP 503 Service Temporarily Unavailable |
| 87 | Truyện Dịch AI | truyendichai.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 88 | Truyện Full | truyenfull.today | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 89 | Truyện Mới | truyenmoi.app | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 90 | Truyện Mới KK | truyenmoikk.com | vi |  | ⛔ **Ngừng hoạt động** – tên miền chết |
| 91 | Truyện Net | truyennet.vn | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 92 | Truyện Zhihu Tổng Hợp | www.truyendexuat.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 93 | TruyệnCV | metruyencv.com | vi |  | ⛔ **Ngừng hoạt động** – metruyencv.com đóng cửa ("Tạm biệt!") |
| 94 | Tu Tiên (.pro) | tutien.pro | vi |  | 🔐 tutien.pro yêu cầu đăng nhập để đọc chương (API trả 403 Vui lòng đăng nhập để đọc chương); danh sách/tìm kiếm/mục lục chạy bình thường |
| 95 | uukanshu | uukanshu.cc | zh |  | 🔒 uukanshu.cc bị Cloudflare 403 Attention Required — mở trong WebView |
| 96 | Valvrareteam | valvrareteam.net | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 97 | Viblo | viblo.asia | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 98 | vivutruyencom | vivutruyen.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 99 | Việt Nam Thư Quán | vnthuquan.org | vi |  | 🌐 vnthuquan.org và vietnamthuquan.eu bị nhà mạng Việt Nam chặn kết nối (:443 ECONNRESET/timeout dù dùng DNS 1.1.1.1) — cần VPN |
| 100 | Wattpad | www.wattpad.com | all |  | 🌐 wattpad.com bị chặn ở Việt Nam — cần VPN |
| 101 | Web Truyện Chữ | webtruyenchu.com | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 102 | Web Truyện Dịch | webtruyendich.com | vi |  | 🔒 30/12/2026: mạng VN bị ngắt kết nối TLS (cần VPN); trang chương có Cloudflare Turnstile, mở bằng WebView |
| 103 | Weibo | m.weibo.cn | zh |  | 🔒 m.weibo.cn chuyển hướng Sina Visitor System (visitor.passport.weibo.cn), API weibo.com/ajax/* trả 403 Forbidden |
| 104 | Wiki Dịch | wikicv.org | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 105 | wodeshucheng5 | www.wodeshucheng5.com | zh |  | 🔒 mọi tên miền (wodeshucheng5.com, wodeshucheng.com/.net) chuyển hướng GoEdge WAF image CAPTCHA (/WAF/VERIFY/CAPTCHA) |
| 106 | Xbanxia - repo Đường đen | www.xbanxia.cc | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 107 | Xianqihaotiami APP | www.xianqihaotianmi.org | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 108 | xsw | m.xsw.tw | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 109 | XTruyen | www.xtruyen.net | vi |  | ✅ Đạt lần kiểm thử đã ghi |
| 110 | YPShuo - Bình luận sách | www.ypshuo.com | zh |  | 🔒 ypshuo.com là trang đánh giá/review sách (liên kết sang qidian.com), không lưu nội dung chương |
| 111 | 【VIP】Bạch Ngọc Sách | bnsvip.net | vi |  | ⛔ **Ngừng hoạt động** – máy chủ ngắt kết nối (ECONNRESET) |
| 112 | 书本书 Shubenshu | www.shubenshu.com | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 113 | 搜笔趣阁 | www.sobqg.com | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 114 | 笔趣阁-abcbiquge | m.abcbiquge.com | zh |  | ✅ Đạt lần kiểm thử đã ghi |
| 115 | 飘天文学 | www.piaotia.com | zh |  | ✅ Đạt lần kiểm thử đã ghi |

### Tiện ích YomiHub / YomiHub Extensions (29)

Các tiện ích website chuyển từ bản tích hợp sẵn trong YomiHub 0.7.1 sang kho (`repo/yomihub/`, định dạng Mangayomi JS), giữ nguyên ID để nhận cập nhật tự động.

| # | Tiện ích / Extension | Mục / Category | Trang chủ / Website | Ngôn ngữ / Lang | 18+ | Mã nguồn / Code |
|---|---|---|---|---|---|---|
| 1 | Hako (Light Novel) | Tiểu thuyết | https://ln.hako.vn | vi |  | [hako.js](repo/yomihub/hako.js) |
| 2 | Sonako (Light Novel) | Tiểu thuyết | https://sonako.fandom.com | vi |  | [sonako.js](repo/yomihub/sonako.js) |
| 3 | AnimeVN | Phim & Điện ảnh | https://animevn.net | vi |  | [animevn.js](repo/yomihub/animevn.js) |
| 4 | AVSub – AnimeVietsub | Phim & Điện ảnh | https://animevsub.co.uk | vi |  | [avsub.js](repo/yomihub/avsub.js) |
| 5 | RoPhim | Phim & Điện ảnh | https://www.rophim.net | vi |  | [rophim.js](repo/yomihub/rophim.js) |
| 6 | HotPhim | Phim & Điện ảnh | https://hotphim.org | vi |  | [hotphim.js](repo/yomihub/hotphim.js) |
| 7 | Anime47 | Phim & Điện ảnh | https://anime47.best | vi |  | [anime47.js](repo/yomihub/anime47.js) |
| 8 | VTVgo – Truyền hình | Phim & Điện ảnh | https://vtvgo.vn | vi |  | [vtvgo.js](repo/yomihub/vtvgo.js) |
| 9 | YouTube (NewPipe · Pure Tuber) | Phim & Điện ảnh | https://www.youtube.com | all |  | [youtube.js](repo/yomihub/youtube.js) |
| 10 | Pornhub (18+) | Phim & Điện ảnh | https://www.pornhub.com | all | 🔞 | [pornhub.js](repo/yomihub/pornhub.js) |
| 11 | FikFap (18+) | Phim & Điện ảnh | https://fikfap.com | all | 🔞 | [fikfap.js](repo/yomihub/fikfap.js) |
| 12 | HihiSex (18+) | Phim & Điện ảnh | https://hihisex.men | vi | 🔞 | [hihisex.js](repo/yomihub/hihisex.js) |
| 13 | Tik.Porn (18+) | Phim & Điện ảnh | https://tik.porn | all | 🔞 | [tikporn.js](repo/yomihub/tikporn.js) |
| 14 | Kwiky (18+) | Phim & Điện ảnh | https://kwiky.com | all | 🔞 | [kwiky.js](repo/yomihub/kwiky.js) |
| 15 | xFree (18+) | Phim & Điện ảnh | https://www.xfree.com | all | 🔞 | [xfree.js](repo/yomihub/xfree.js) |
| 16 | FapReel (18+) | Phim & Điện ảnh | https://fapreel.com | all | 🔞 | [fapreel.js](repo/yomihub/fapreel.js) |
| 17 | SexVietTop (18+) | Phim & Điện ảnh | https://sexvietchill.com | vi | 🔞 | [sexviettop.js](repo/yomihub/sexviettop.js) |
| 18 | HayChill | Phim & Điện ảnh | https://phimhaychillb.top | vi |  | [haychill.js](repo/yomihub/haychill.js) |
| 19 | XemPhimGi | Phim & Điện ảnh | https://xemphimgi.com | vi |  | [xemphimgi.js](repo/yomihub/xemphimgi.js) |
| 20 | NextPhim | Phim & Điện ảnh | https://nextphim.net | vi |  | [nextphim.js](repo/yomihub/nextphim.js) |
| 21 | Vfilm | Phim & Điện ảnh | http://vfilm.vn | vi |  | [vfilm.js](repo/yomihub/vfilm.js) |
| 22 | CBHentai (18+) | Truyện tranh | https://hentaicube.xyz | vi | 🔞 | [cbhentai.js](repo/yomihub/cbhentai.js) |
| 23 | Dâm Cô Nương (18+) | Truyện tranh | https://damconuong.cafe | vi | 🔞 | [damconuong.js](repo/yomihub/damconuong.js) |
| 24 | SayHentai (18+) | Truyện tranh | https://sayhentai.cx | vi | 🔞 | [sayhentai.js](repo/yomihub/sayhentai.js) |
| 25 | Xôi Lạc TV | Phim & Điện ảnh | https://xoilacvcl.tv | vi |  | [xoilac.js](repo/yomihub/xoilac.js) |
| 26 | Phimmoi | Phim & Điện ảnh | https://phimmoii.run | vi |  | [phimmoi.js](repo/yomihub/phimmoi.js) |
| 27 | MotPhim | Phim & Điện ảnh | https://motphimchill1.com | vi |  | [motphim.js](repo/yomihub/motphim.js) |
| 28 | HiHiPhim | Phim & Điện ảnh | https://hihiphim.com | vi |  | [hihiphim.js](repo/yomihub/hihiphim.js) |
| 29 | PhimMoiHD | Phim & Điện ảnh | https://phimmoihd.online | vi |  | [phimmoihd.js](repo/yomihub/phimmoihd.js) |


---

## Kiến trúc & Phát triển / Development & Architecture

### Cấu trúc thư mục / Directory Layout

```
YomiHub-Extension-Repo/
├── sources/<id>/             # 197 nguồn chuẩn vBook (plugin.json + src/*.js) [NƠI DUY NHẤT SỬA NGUỒN]
├── sources-yomihub/          # Tiện ích website chuyển từ YomiHub 0.5.3
├── lib/                      # Thư viện dùng chung (lib_common.js, lib_generic.js, lib_madara.js, ...)
├── runtime/                  # Engine (engine.js, dom.js, vbook.js, url.js, rhino-prelude.js)
├── hosts/                    # Adapter cho Mangayomi, LNReader/IReader, Aidoku, Node test
├── aidoku/                   # Cầu nối Rust/WASM cho Aidoku (bridge/) + icons
├── android/                  # Gradle APK: anime/ (44), manga/ (37), novel/ (115) + *-core + shared/
├── tools/                    # Công cụ build, kiểm thử mạng thật (run-tests.mjs), gen-readme.mjs
├── data/                     # Danh sách nguồn, trạng thái (status.json), kết quả kiểm thử
├── test/                     # Unit tests (domain-switch.test.mjs, filter-extension.test.mjs)
├── repo/                     # ĐẦU RA BIÊN DỊCH cho các ứng dụng (không sửa tay)
└── Output/                   # Gói zip và chỉ mục json tải lên GitHub Releases
```

### Quy trình biên dịch & kiểm thử / Build & Test Commands

**Điều kiện / Prerequisites:** Node.js, npm và các công cụ build của nền tảng đích; Android SDK và khoá ký chỉ cần khi dựng APK. / Node.js, npm and the target platform's build tools are required; Android SDK and signing keys are needed only for APK builds.

```bash
npm install
node test/domain-switch.test.mjs
node test/filter-extension.test.mjs
npm run build                                            # Biên dịch 196 nguồn -> repo/ & android/*/gen/
node tools/test/run-tests.mjs --stream --dns 1.1.1.1,8.8.8.8 --conc 6
node tools/test/aidoku-sim.mjs --all --conc 6
powershell android/build_apks.ps1                        # Dựng & ký 196 APK (Anime + Manga + Novel)
node tools/build/make-output.mjs                         # Đóng gói Output/
node tools/docs/gen-readme.mjs                           # Sinh README.md
```

### Sử dụng & phát hành / Usage & Deployment

Thêm URL kho của ứng dụng ở trên và cài nguồn mong muốn. Sau khi build và kiểm thử, tải các tệp trong `Output/` lên GitHub Release; không công bố khoá ký. / Add the appropriate repository URL above and install a source. After building and testing, upload the `Output/` files to a GitHub Release; never publish signing keys.

### Công nghệ / Built Using

JavaScript vBook, Node.js, Rhino, jsoup và các adapter của từng ứng dụng. / vBook JavaScript, Node.js, Rhino, jsoup and application-specific adapters.

---

## Đóng góp & Giấy phép / Contributing & License

### Quy định đóng góp / Contribution Guidelines

1. **Đọc tài liệu bắt buộc**: Đọc toàn bộ `A.I Brain - Second Brain/` (00 → 18), `AGENTS.md` và `TECHNICAL_UPDATE_NOTES.md` trước khi chỉnh sửa.
2. **Không sửa tay `repo/`**: `repo/` là đầu ra tự động của `npm run build`. Mọi thay đổi nguồn thực hiện trong `sources/<id>/`.
3. **Tăng phiên bản**: Tăng `version` trong `sources/<id>/plugin.json` khi sửa nguồn; tăng `package.json` khi phát hành.
4. **Không xóa nguồn chết**: Đánh dấu vào `data/status.json` → `dead` để giữ thư viện người dùng cũ.
5. **Bảo mật khóa ký**: Tuyệt đối không commit `android/*.jks`, `android/keystore.properties`, `*.cer`.

### Giấy phép / License

Dự án được phân phối dưới giấy phép mã nguồn mở **GNU General Public License v3.0 (GPL-3.0)**. Một số nguồn tái sử dụng tiện ích vBook mã nguồn mở của cộng đồng (ghi công tác giả gốc trong `plugin.json`).

### Tác giả & Ghi nhận / Authors & Acknowledgements

Kiritokmn và YomiHub-Project; cảm ơn các tác giả tiện ích nguồn mở được ghi nhận trong từng nguồn. / Kiritokmn and YomiHub-Project; thanks to the open-source extension authors credited in each source.

---

<p align="center">
  <em>Được bảo trì và phát triển bởi <strong>Kiritokmn</strong> &amp; <strong>YomiHub-Project</strong>.</em>
</p>
