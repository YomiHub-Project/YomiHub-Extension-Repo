# Kiểm thử khả năng phát video của tiện ích

Yêu cầu của chủ dự án (02/01/2027): đưa các bài kiểm tra phát video của YomiHub (`tests/0.7.7/TEST_PLAN_077.md`, `overlay/test/yh_06x` đến `yh_077`) vào quá trình kiểm thử tiện ích, và kiểm với nội dung tương tự trên Aniyomi, Mangayomi, Nekoyomi. Áp dụng từ 0.1.8 cho mọi bản có sửa nguồn Phim.

## 1. Tự động (máy tính, mạng Việt Nam, sau khi build)

```
node --test test/*.test.mjs
node --import ./tools/test/dnspre.mjs tools/test/playback-check.mjs --out _work/playback
```

Kết quả: `<out>.json` và `<out>.md` (địa chỉ đã che tham số). Mỗi nguồn mở tập đầu và tập giữa. Chọn phim và tập: `--find "tên" --ep 7`.

| Bài của YomiHub | Quy tắc ở đây |
|---|---|
| `yh_060_video_url`, `yh_074_film_download` | trang web, ảnh, trang chặn không được tính là phim; đoạn phim phải có tên miền |
| `yh_071_player_data_uri`, `yh_073`, `yh_074_hls_http2_unwrap` | danh sách `data:` đọc được; máy chủ chỉ nói HTTP/2 vẫn mở; ứng dụng nào nhận đúng dạng của ứng dụng đó |
| `yh_076_web_stream` | quảng cáo ngắn đứng một mình không phải phim; DRM bị từ chối; phân biệt ảnh thật với phim nấp sau ảnh |
| `yh_074_cut_off_stream`, TEST_PLAN I6 | đoạn đầu, 30%, 60%, 90% đều tải được; tệp MP4 phải tua được |
| TEST_PLAN G8, `yh_077_seg_playlist` | chỉ cắt đúng số giây quảng cáo chèn (lệch tối đa 2 giây); đoạn phim mã hoá lại (`convertvN/`) còn nguyên |
| `yh_076_web_engine`, `yh_077_watched_server` | có cả luồng phát và WebView, WebView đứng cuối, tên máy chủ không trùng |
| `yh_076_web_subtitles`, `yh_077_hls_subtitle_parts` | tệp phụ đề mở được và đúng định dạng |

Theo ứng dụng: `yomi`, `mangayomi`, `tv` chạy bản JS đã build như trong từng ứng dụng (`tv` bỏ nguồn 18+); `aniyomi` kiểm luồng mà APK nhận, phần cắt quảng cáo của `Http2Bridge` phải kiểm trong ứng dụng; `nekoyomi` kiểm truyện.

Công cụ không nghe và không xem được phim: tiếng, phụ đề, đúng phim, trang WebView có phát hay không vẫn phải kiểm theo phần 2.

## 2. Trong ứng dụng

Trước khi thử: tắt tiếng hoặc âm lượng nhỏ nhất, ghi mức cũ để trả lại. Mỗi dòng ghi: ứng dụng và phiên bản, máy, nguồn, phim, tập, **tên máy chủ, tiếng, ngôn ngữ phụ đề**, số giây tới khi có hình, ĐẠT / KHÔNG ĐẠT / CHƯA THỬ. Chạy được nhưng sai phim, sai tập, sai tiếng hoặc sai phụ đề là KHÔNG ĐẠT. Tiếng đọc từ rãnh âm thanh hoặc tệp đã tải khi máy đang tắt tiếng; không đọc được thì ghi "chưa nghe".

| Mã | Bài thử | YomiHub | Aniyomi | Mangayomi | Nekoyomi (truyện) |
|---|---|---|---|---|---|
| P1 | Mở tập đầu và tập giữa, đúng phim, đúng tập | có | có | có | chương đầu và chương giữa, đúng truyện |
| P2 | Tua tới 30%, 60%, 90% rồi lùi về gần đầu; đồng hồ chạy tiếp | có | có | có | nhảy trang giữa, cuối, về đầu |
| P3 | Thoát giữa chừng, mở lại đúng chỗ | có | có | có | mở lại đúng trang |
| P4 | Đổi máy chủ giữa phim, vẫn đúng tập | có | có | có | không có |
| P5 | Nghe tiếng và đọc phụ đề của từng máy chủ; một tập có cả Vietsub và thuyết minh hoặc lồng tiếng | có | có | có | không có |
| P6 | Đi qua phút 3 và phút 15 (KKPhim): không quảng cáo chèn, không đứng hình, không mất phim | có | có | có | không có |
| P7 | WebView ở trang chi tiết và trong trình phát: đúng phim, đúng tập, trang tự phát | máy chủ "(web)" và nút WebView | máy chủ "(web)" (mở trang khi được chọn) và nút WebView | máy chủ "(web)" (chờ thêm tối đa 12 giây) và nút WebView | nút WebView mở đúng truyện, đúng chương |
| P8 | Tải xuống; tệp dài đúng phim (lệch tối đa 2 giây, sau khi trừ quảng cáo đã cắt) | tải cả từ máy chủ "(web)" | tải cả từ máy chủ "(web)" | tải cả từ máy chủ "(web)" | tải chương |
| P9 | Bật chế độ máy bay, mở lại tệp đã tải, tua đầu, giữa, cuối; còn tiếng và phụ đề | có | có | có | đọc lại chương |
| P10 | Mở tập chưa tải khi không có mạng: báo lý do, không quay mãi | có | có | có | có |
| P11 | Đang tải thì chuyển ứng dụng ra nền, tải vẫn xong | có | có | có | có |
| P12 | Đổi tốc độ phát, hình trong hình (nếu ứng dụng có) | có | có | có | không có |

- **Nekoyomi 0.20.6** trong ghi chép của dự án chỉ có truyện tranh và tiểu thuyết. Kiểm lại trên máy: nếu bản đang cài có mục phim thì chạy cột Aniyomi cho nó; nếu không thì ghi rõ và chạy cột truyện.
- **Máy chủ "(web)" của Aniyomi và Mangayomi** (chủ dự án yêu cầu 18:37) là phim lấy từ trình phát của trang, phát bằng trình phát của ứng dụng, nên bài P2 đến P12 áp dụng cho cả máy chủ này. Ghi số giây chờ. Nguồn nào không có thì ghi lý do: trang không có phim của tập, DRM, khung phát chỉ chạy trong trang mẹ, hay quá giờ. Trong Mangayomi, Short Video đã có luồng thì không thêm "(web)".
- Công cụ tự động không có WebView, nên không kiểm được máy chủ "(web)" của hai ứng dụng này.
- **Tính năng ứng dụng không có** thì ghi "ứng dụng không có", không ghi ĐẠT.

## 3. Mẫu phim

Mỗi ứng dụng phát: HotPhim (KKPhim, quảng cáo phút 15), XemPhimGi hoặc Phimmoi (VSMOV, phim nấp sau ảnh), NguonC (HTTP/2), Film4K (MP4 trong ảnh), AVSub (bốn phim bắt buộc: Shinja Zero, Nia Liston, Dark Summoner, Seitokai), RoPhim Conan 26 (Vietsub và lồng tiếng). Nekoyomi: TruyenQQ, một nguồn cần `Referer` cho ảnh, một nguồn tiểu thuyết. Các nguồn phim còn lại: P1, P2 và P7 trên ít nhất một ứng dụng, cộng phần tự động.

**Phạm vi 0.1.8 (chủ dự án, 02/01/2027 18:30):** chưa kiểm thử Samsung TV, để dành cho bản cập nhật YomiHub sau ([Issue #27](https://github.com/YomiHub-Project/YomiHub-Project/issues/27)); chạy công cụ với `--app yomi,mangayomi,aniyomi,nekoyomi`. YomiHub Android và Windows thử bình thường; lỗi cần sửa trong ứng dụng YomiHub thì tạo Issue ở kho YomiHub-Project, không sửa trong đợt này.

Samsung TV: `tizen/tools/test/` của kho YomiHub-Project (`tv_e2e`, `web_player`, `bridge.test`, `sources.mjs`), rồi P1 đến P6 trên TV khi có TV. Android TV: P1, P2, P7, P8, P9 bằng điều khiển. WebView cũ (Chromium 74): phải có câu nhắc cập nhật, không quay mãi.

## 4. Giới hạn

- Nguồn 18+: chỉ kiểm số liệu tệp, không mở, chụp hay trích hình; không thử trên Note 9 với HihiSex; không thử trên Samsung TV. HihiSex: kiểm phim có mất đoạn không trước khi kết luận (xem A.I Brain 05 của YomiHub).
- Ảnh và video chụp từ Note 9 chỉ vào kho bằng chứng riêng.
- Xoá lịch sử do bài thử tạo ra, giữ dữ liệu của chủ dự án; trả lại âm lượng cũ.
