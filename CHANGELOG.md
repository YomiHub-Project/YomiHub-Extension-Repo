# YomiHub Extension Repo — v0.1.7.2 (02/01/2027)

## Sửa lỗi
- **AVSub, nút WebView:** tìm đúng trang phim khi trang viết liền một chữ mà kho tên phim viết rời, ví dụ "Mahoutsukai" và "Mahou Tsukai". Trước đây các phim này mở ra trang tìm kiếm.
- **AVSub nhận tên gốc ghi trong ngoặc**, ví dụ "Ma Pháp Sư Thuộc Tính Nước (Mizu Zokusei no Mahoutsukai)".

## Lưu ý
- **Phim đã lưu từ trước:** mở phim rồi kéo xuống để tải lại, nút WebView sẽ dùng địa chỉ mới.
- **Kiểm thử mạng thật ngày 02/01/2027:** 127/197 nguồn đạt (bản 0.1.7.1: 126). Nguồn không đạt vì trang chặn, đòi đăng nhập, lỗi mạng hoặc đã đóng; xem README.

---

# YomiHub Extension Repo — v0.1.7.1 (01/01/2027)

## Điểm mới
- **Nút WebView mở đúng trang:** từ trang phim ra đúng phim, từ trình phát ra đúng tập. Áp dụng cho AVSub, AnimeHay, HiHiPhim, Valvrareteam và các nguồn riêng của YomiHub như FapReel, YouTube, VTVgo.
- **AVSub báo rõ khi trang chưa có tập**, ví dụ "AnimeVietsub mới có đến tập 7", thay vì mở nhầm trang.
- **Nhận thêm máy chủ của mỗi tập:** HotPhim, HayChill, BLVietsub, Phim4K.

## Sửa lỗi
- **Rổ Phim** phát đúng tập. Bản trước, hai máy chủ đầu của mọi tập đều phát Tập 1.
- **Phụ đề tiếng Việt của BiliBili** không còn bị lỗi chữ.
- **Phim4K** chạy lại ở địa chỉ mới của trang. **MotPhim** chuyển sang `motchill.one`.
- **GuPhim** hết lặp số tập; **NguonC** không mở nhầm tập đầu khi xem qua trang web.

## Lưu ý
- **AVSub, máy chủ DU, DU #2, HDX(ADS):** mở phim bằng "AnimeVietsub (web)", bấm nút quả cầu để hiện trang, rồi chọn máy chủ trên trang. Trang nhớ lựa chọn cho các tập sau. Muốn có ba mục riêng trong danh sách máy chủ thì phải cập nhật ứng dụng YomiHub.
- **DU và DU #2** nhảy giây mà không có hình trên một số điện thoại Android (đã gặp trên Galaxy Note 9); hãy chọn HDX(ADS).
- **Máy chủ "(web)" chỉ có trong YomiHub** 0.7.6 trở lên. Trang web có thể có quảng cáo riêng.
- **HihiSex:** nếu trình phát hiện ảnh nhiễu và thời lượng 00:01, hãy bấm nút quả cầu một lần để chuyển sang trình phát của trang; phim phát và tua được bình thường.
- **Rổ Phim, NguonC:** một phần phim dùng kho `vsmov.com`, có nhà mạng chặn. Cần bật VPN để xem các phim này.
- **SayHentai, CBHentai, Hako, Sonako** có trang xác minh Cloudflare: mở nguồn bằng WebView, tự xác minh rồi tải lại. **Anime47** cần đăng nhập.
- **Samsung TV:** đã kiểm 41 nguồn bằng bộ giả lập trên máy tính, 28 nguồn phát được (bằng bản 0.1.7); chưa thử trên TV thật. **Windows:** chưa thử lại ở bản này.
- **Kiểm thử mạng thật ngày 01/01/2027:** 126/197 nguồn đạt (bản 0.1.7: 124). Nguồn không đạt vì trang chặn, đòi đăng nhập, lỗi mạng hoặc đã đóng; xem README.

---

# YomiHub Extension Repo — v0.1.7 (01/01/2027)

## Điểm mới
- **Tự đổi giữa hai trình phát trong YomiHub:** luồng có sẵn không mở được thì ứng dụng chuyển sang trang web của nguồn, và ngược lại. Cũng có thể tự chọn trong danh sách "Chất lượng"; phim tiếp tục đúng chỗ đang xem.
- **Nhiều nguồn Phim có thêm máy chủ "(web)"** ở cuối danh sách, dùng khi các máy chủ khác hỏng.
- **Nhận thêm máy chủ của mỗi tập:** AnimeHay, HiHiPhim, HotPhim, PhimMoiHD, PhimTV, XemPhimGi, SexVietTop.

## Sửa lỗi
- **AVSub** mở đúng trang phim khi trang dùng tên tiếng Nhật; phim chưa có trong kho công khai vẫn xem được qua trang web.
- **PhimMoiHD, Phimmoi:** không còn nhảy sang tập sau khi quảng cáo của trang kết thúc.
- **Bạch Ngọc Sách VIP, Mê Đọc Truyện, Shubenshu** chạy lại theo địa chỉ mới của trang; truyện đã lưu vẫn mở được.
- **Rổ Phim:** trang xem vừa chuyển sang tên miền khác; máy chủ "(web)" mở lại đúng trang.
- **WeebCentral** tìm được tên có dấu câu. **NextPhim** nhận thêm phim trước đây báo không có luồng.
- **YomiHub không còn quên thiết lập của nguồn** ở lần lưu đầu tiên.
- **Nút WebView mở đúng tên miền mới** của trang.
- Báo lỗi rõ hơn khi nhà mạng chặn kho phim công khai, khi trang đòi đăng nhập, và khi chương hoặc tập chỉ dành cho tài khoản VIP.
- **Bộ lọc năm phát hành** có thêm 2027 và tự thêm năm mới.

## Lưu ý
- **Máy chủ "(web)" chỉ có trong YomiHub** và cần bản 0.7.6 trở lên. Trang web có thể có quảng cáo riêng; tập xem qua trang web không tải xuống được.
- **Phimmoi, HihiSex:** luồng phim bị trang mã hoá hoặc giấu. HihiSex chỉ xem được qua trang web.
- **Rổ Phim:** phim chỉ có máy chủ của chính trang không phát được, vì trang đòi tắt chặn quảng cáo. **Anime47** cũng có lớp chặn này.
- **Mê Đọc Truyện** chỉ mở chương 1 cho khách; từ chương 2 trang đòi đăng nhập (tài khoản miễn phí).
- **Windows:** đã thử với YomiHub 0.7.6: xem phim, đổi trình phát, tải tập, đọc truyện tranh và truyện chữ.
- **Samsung TV:** đã kiểm tra 41 nguồn bằng bộ giả lập trên máy tính; chưa thử trên TV thật.
- **Kiểm thử mạng thật ngày 01/01/2027:** 124/197 nguồn đạt (bản 0.1.6.2: 125). Nguồn không đạt vì trang chặn, đòi đăng nhập, lỗi mạng hoặc đã đóng; xem README.

---

# YomiHub Extension Repo — v0.1.6.2 (31/12/2026)

## Điểm mới
- **AVSub trong YomiHub xem được các tập chỉ có trên trang AnimeVietsub:** danh sách máy chủ có thêm "AnimeVietsub (web)". Đã phát được Shinja Zero tập 9 và 12, Nia Liston tập 12, Dark Summoner to Dekiteiru tập 2.

## Sửa lỗi
- **AVSub không còn báo hết thời gian chờ** khi kho phim công khai bị treo: mỗi lần hỏi chỉ chờ tối đa 9 giây (trước đây 20–60 giây), kho nào treo thì được bỏ qua trong 10 phút. Áp dụng cho 17 nguồn Phim dùng chung các kho này; ví dụ PhimMoiHD lấy máy chủ mất khoảng 11 giây thay vì hơn một phút lúc hai kho đang hỏng.
- **Tập lấy từ BiliBili ít bị đóng ngang khi mở lần đầu:** điện thoại chưa tìm được địa chỉ máy chủ thì tiện ích thử lại lâu hơn (tối đa 14 giây).
- **PhimMoiHD không còn tìm nhầm tên phim** khi trang không ghi tên gốc.

## Lưu ý
- **Nên dùng YomiHub 0.7.6 trở lên** cho máy chủ "AnimeVietsub (web)": phim phủ kín màn hình và nhận nút điều khiển của ứng dụng. Các ứng dụng khác không có máy chủ này.
- **Tập chỉ có trên trang AnimeVietsub không tải xuống được**, vì trang khoá riêng từng đoạn phim và tiện ích không vượt lớp khoá đó. Tập có trong kho phim công khai vẫn tải được.
- YomiHub 0.7.5 vẫn có thể thấy quảng cáo của trang khi tạm dừng; bản 0.7.6 ẩn quảng cáo này.

---

# YomiHub Extension Repo — v0.1.6.1 (30/12/2026)

## Điểm mới
- **Tải phim về xem khi không có mạng:** tập lấy từ BiliBili tải được trong Aniyomi (720p, đủ hình, tiếng, phụ đề), Mangayomi và YomiHub (bản 360p có tiếng và phụ đề). Xem trực tiếp vẫn có tới 720p.
- **AVSub có thêm luồng cho tập mới:** khi các kho phim công khai chưa có tập, tiện ích tìm thêm trên BiliBili bằng các tên khác của phim. Ví dụ: Nia Liston tập 9–12, Shinja Zero tập 10–11.

## Sửa lỗi
- **AVSub hiện đủ mọi tập**, không còn dòng "(chưa có luồng trong ứng dụng)" trong danh sách. Bấm vào tập chưa có luồng thì ứng dụng báo rõ lý do.
- **Không còn báo nhầm "chưa có luồng"** khi mạng chập chờn: tiện ích thử lại, vẫn lỗi thì báo lỗi kết nối.
- **Tránh mở nhầm tập** khi người đăng trên BiliBili ghi sai số tập.
- **Mangayomi, YomiHub:** nút tải nhận cả luồng HLS có liên kết không kết thúc bằng `.m3u8` (đã sửa mã, chưa thử riêng trường hợp này trên máy).
- **vBook:** AVSub và các nguồn trả thể loại dạng chữ không còn báo "cannot be converted to JSONObject" khi mở trang phim hoặc truyện. Nguồn Phim khai báo đúng kiểu video theo tài liệu vBook hiện hành.
- **AVSub trong Aniyomi:** WebView mở được trang tìm phim của AVSub.

## Lưu ý
- Chỉ nguồn Phim thay đổi mã. Truyện tranh, tiểu thuyết và gói Aidoku giữ nguyên như 0.1.6; riêng gói vBook của cả 197 nguồn được đóng lại.
- **Đã tải và xem khi tắt mạng:** Aniyomi và Mangayomi trên Galaxy Note 9, YomiHub trên máy ảo Android. YomiHub trên Windows đã tải và mở lại được tập phim. Tải chương đã thử ở Nekoyomi và LNReader.
- **vBook 1.1.57 chưa có trình phát video** nên không xem hay tải phim được trong bản này. Bản vBook có trình phát video, Aidoku và Samsung TV chưa thử.
- **Chưa có luồng mở:** Shinja Zero tập 9 và 12, Dark Machine tập 8–11, Dark Summoner to Dekiteiru. Tạm thời chỉ xem được qua WebView của trang, có quảng cáo của trang; việc thay WebView để dành cho phiên bản sau.
- **YouTube:** video thường bị YouTube chặn sau phần đầu; buổi phát trực tiếp vẫn xem được.
- **Kiểm thử mạng thật ngày 30/12/2026:** 123/197 nguồn đạt (Phim 28/45, Truyện tranh 28/37, Tiểu thuyết 67/115). Nguồn không đạt vì trang chặn, đòi đăng nhập, lỗi mạng hoặc đã đóng; xem README.

---

# YomiHub Extension Repo — v0.1.6 (30/12/2026)

## Điểm mới
- **Nhiều máy chủ hơn cho mỗi tập phim:** tiện ích hỏi cùng lúc các kho phim công khai (KKPhim, VSMOV, AnimeAPI), bỏ luồng trùng và liệt kê đủ máy chủ của tập. Có cho AVSub, AnimeHay, RoPhim, Phimmoi, GuPhim, HHPanda, Anime47, MotPhim, PhimTV, NextPhim, XemPhimGi, HotPhim, PhimMoiHD, HayChill.
- **Tiện ích nhẹ hơn:** phần thư viện chung chỉ đóng gói một lần trong mỗi tiện ích. Bộ 197 APK giảm từ 112,4 MB còn 104,0 MB, gói LNReader nhỏ đi khoảng 40%, một plugin tiểu thuyết thường giảm từ 417 KB còn 210 KB.
- **Mục và thể loại đọc lại từ trang:** AVSub có 10 mục ở trang chủ, RoPhim 7 mục và 33 thể loại, Hồng Quả 29 thể loại, FapReel 16, NovelPhoenix 64, Shinigami LN 36; thêm mục cho 75zw, 52shuku, Douban, MoeTruyen.

## Tên miền
- **RoPhim:** chuyển sang `rophim3.homes`, mở được từ mạng Việt Nam không cần VPN. Lịch sử xem từ các tên miền cũ được giữ; `www.rophim.net` vẫn có trong danh sách chọn.
- **Phimmoi:** thêm `phimmoiw.org.uk`. **Xôi Lạc:** `xoilacxdd.tv`. **75zw:** `75zw.org`. **HayChill:** thêm `phimhaychillb.top`.

## Sửa lỗi nguồn
- **RoPhim:** đọc theo trang mới, phim có trong kho phim công khai phát được trong ứng dụng, có phim tới 6 máy chủ. Phim không có trong kho thì báo rõ.
- **AVSub, AnimeHay:** tập có nhiều máy chủ để đổi khi một máy chủ chậm. AVSub tìm kiếm nhanh hơn: "Naruto" từ 18,7 giây còn 2,7 giây.
- **MotPhim:** tập có luồng phát trong trình phát của ứng dụng.
- **PhimTV:** không còn quay vòng ở máy chủ đầu tiên. **NextPhim:** kết quả tìm kiếm chỉ còn phim, không lẫn bài báo; phim mới có trailer thì báo rõ, không quay vòng.
- **Phim:** WatchHentai thêm máy chủ dự phòng; PhimMoiHD phát được phim lẻ; HayChill phát được phim có luồng trực tiếp; VTV Go, Bilibili, LuPhim, BLVietsub, Xôi Lạc, Hồng Quả, FapReel, Pornhub Shorts sửa phần đọc luồng hoặc tìm kiếm.
- **Truyện tranh:** Cbunu, Cosplaytele, Destin Team, E-Hentai, Góc Truyện Tranh, Hắc Ám Chi Các, Lượt Truyện, ManhwaBuddy, NetTruyenViet, TVKH, UngTyComics sửa danh sách, chi tiết hoặc thể loại.
- **Tiểu thuyết:** 75zw đọc lại được; Faloo, Douban, 52shuku, Truyện Full, Truyện Dịch AI, MonkeyD, Viblo, MangaDM, NovelPhoenix, NovelNext, Syosetu R18, xbanxia, Sweetastes, Quanwen, Qimao và một số nguồn khác sửa danh sách, tìm kiếm hoặc thể loại.
- **Báo lỗi rõ hơn:** Dưa Leo Truyện, MoeTruyen, BL Bất Tử nói đúng vì sao chương chỉ đọc được trong WebView.

## Biểu tượng
- Thay 7 biểu tượng cũ, mờ hoặc chỉ có chữ cái bằng logo hiện tại của trang: Alicesw, JJWXC (2 nguồn), Piaotia, Việt Nam Thư Quán, Web Truyện Dịch, Xôi Lạc.

## Lưu ý
- 125/197 nguồn qua đủ bước thử trên mạng thật tại Việt Nam ngày 30/12/2026 (Phim 26/45, Truyện tranh 29/37, Tiểu thuyết 70/115). Các nguồn còn lại phần lớn đòi đăng nhập, đòi xác minh Cloudflare, bị nhà mạng chặn hoặc trang đã ngừng; trạng thái từng nguồn có trong README.
- **MotPhim:** trang gốc chập chờn; khi trang ngắt kết nối thì danh sách không tải được.
- **YouTube:** nhiều video không phát được trong ứng dụng vì YouTube chỉ cho tải từng đoạn nhỏ. **Dailymotion** có danh sách nhưng video chưa phát được. **Dark Summoner to Dekiteiru** trên AVSub có đủ danh sách tập nhưng chưa phát được.
- **Anime47** chỉ phát được phim có trong kho phim công khai; phim khác cần đăng nhập trên trang.
- Gói Aidoku mới thử giả lập trên máy tính: 97/152 đạt.

---

# YomiHub Extension Repo — v0.1.5 (30/12/2026)

## Điểm mới
- **Trang 2 không còn lặp trang 1:** nhiều trang web trả lại đúng danh sách cũ khi hỏi trang 2. Tiện ích nay nhận ra và dừng, ở cả 9 ứng dụng. Các nguồn có trang 2 thật (HotPhim, LuPhim, GuPhim, XemPhimGi, TruyenQQ.com.vn, GocTruyenTranh, E-Hentai, WeebCentral…) được sửa để sang trang đúng.
- **Tự đổi tên miền an toàn hơn:** khi mất mạng, tiện ích chỉ chuyển sang tên miền dự phòng nào mở được đúng trang, và sau 12 giờ thử lại tên miền chính. Trước đây chập mạng một lần có thể làm nguồn hỏng cho tới khi đổi cài đặt.
- **Thể loại ở trang chi tiết phim:** thêm cho HotPhim, LuPhim, BLVietsub, GuPhim, HayChill, HentaiVietsub.com, HHPanda, HiHiPhim, Hồng Quả, PhimTV, WatchHentai.
- **Thêm mục ở trang chủ:** HotPhim và LuPhim có Phim bộ, Phim lẻ, Phim chiếu rạp, Anime/Hoạt hình; TruyenGG và TruyenQQ.com.vn có thêm mục.
- **Thông báo lỗi đúng nguyên nhân:** không còn báo nhầm "Cloudflare" khi trang chỉ đang quá tải (429, 503). Trang đòi đăng nhập hoặc có bảo vệ được ghi rõ.
- **Bộ kiểm tra mới** `tools/test/tabs-check.mjs`: mở từng mục, trang 2 và thể loại của mọi nguồn để tìm mục trống, mục trùng.

## Tên miền mới
- **RoPhim:** `www.rophim.net`, đọc theo giao diện mới của trang. Lịch sử xem từ tên miền cũ được giữ.
- **Phimmoi:** `phimmoiw.org.uk`. **SexVietTop:** `sexvietchill.com`. **MotPhim:** `motphimchill1.com`.

## Sửa lỗi theo ứng dụng
- **vBook, LeechText:** nhiều nguồn không hiện danh sách nào vì tiện ích gọi hàm mà vBook không có (`Cannot find function is`). Lỗi có từ 0.0.1, có thể ảnh hưởng tới 94 nguồn; nay đã sửa.
- **Mangayomi trên Android 10 trở xuống:** ảnh truyện không còn báo "This image couldn't be loaded". Đây là lỗi của Mangayomi 0.9.97; tiện ích tự nhận ra máy và tránh lỗi. Khi đó chế độ lật trang không phóng to được. Có thể đổi trong cài đặt từng nguồn: Tự động, Luôn bật, Tắt.
- **Mangayomi phát phim nhưng đen hình** (gặp trên Galaxy Note 9): mở tệp `Mangayomi/mpv/mpv.conf`, xoá dòng `glsl-shaders=""` rồi mở lại app. Tệp này thuộc về ứng dụng nên tiện ích không sửa được.

## Sửa lỗi nguồn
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

## Icon tiện ích
- So icon của 197 tiện ích với logo hiện tại của từng trang, thay hoặc sửa 51 icon.
- **MotPhim** không còn mang nhầm logo của Phimmoi. 14 nguồn phim từng dùng chung hình mảnh ghép (HHPanda, HotPhim, LuPhim, VTV Go…) nay hiện logo riêng của trang.
- Nhiều nguồn chỉ có chữ cái (Kho Truyện Chữ, Truyện Full, Web Truyện Chữ, Bilibili, BL Bất Tử…) nay có logo thật; GuPhim, Si Truyện CV, TruyenC, Hang Truyện Chữ… theo logo mới của trang.
- 10 icon nền trong suốt được sửa và thêm nhãn loại Phim, Truyện, Tiểu thuyết như các nguồn khác.

## Lưu ý
- Đo mạng thật 30/12/2026: 126/197 nguồn đạt (Phim 28/45, Truyện tranh 29/37, Tiểu thuyết 69/115); 0.1.4 đo sáng cùng ngày được 124/197. Phần còn lại chủ yếu do trang ngừng hoạt động, đòi đăng nhập, có Cloudflare/CAPTCHA hoặc bị chặn mạng.
- MotPhim lúc mở được lúc không vì nhà mạng chặn từng lúc. HHPanda chỉ phát được tập đã có ở kho phim công khai.
- Có cho cả 9 ứng dụng: Aniyomi, Nekoyomi, Mangayomi, YomiHub, LNReader, IReader, vBook, LeechText và Aidoku. Bản Aidoku chỉ được kiểm bằng trình mô phỏng.
- RoPhim bị một số nhà mạng Việt Nam chặn, cần VPN. CBHentai và Sonako đòi xác minh trong trình duyệt.
- Cập nhật thẳng từ 0.1.4: tên gói APK, khoá ký và ID nguồn không đổi.

---

# YomiHub Extension Repo — v0.1.4 (25/12/2026)

## Điểm mới
- **Phim phát bằng trình phát của ứng dụng, không qua WebView:** khi trình phát của trang được bảo vệ, tiện ích tìm đúng phim, đúng phần, đúng tập ở các kho phim công khai (KKPhim, VSMOV, AnimeAPI). Có cho Phimmoi, GuPhim, HHPanda, Anime47 và AVSub. Phim không có ở kho công khai thì báo rõ, không mở nhầm phim khác.
- **Thể loại thật của từng trang:** 114 nguồn đọc danh sách thể loại ngay trên trang; bỏ danh sách mẫu dùng chung ở mọi ứng dụng. Trang không có thể loại thì không hiện mục này.
- **Bộ lọc:** lọc trạng thái chạy cả khi không nhập từ khoá; bộ lọc trong APK Aniyomi, Tachiyomi và Nekoyomi dùng danh sách của từng trang.
- **YomiHub Samsung TV:** mỗi nguồn Phim có thêm tệp ES5 trong `repo/tv/` cho TV đời cũ (đã kiểm cú pháp và nạp thử, chưa chạy trên TV thật).
- **APK mới** cho Aniyomi, Tachiyomi và Nekoyomi (0.1.3 → 0.1.4 chỉ cần bấm Cập nhật).

## Sửa lỗi nguồn
- **AVSub:** đọc lại từ `animevietsub.zone`, đủ tập (Conan tới tập 1224), 47 thể loại, phụ đề.
- **AnimeHay:** chuyển sang `animevsub.fm`, có 28 thể loại và năm, tìm được khi gõ không dấu.
- **Anime47:** không còn đưa trang nhúng cho trình phát; ghép đúng phim và phần ở kho công khai.
- **Phimmoi, GuPhim, PhimMoiHD:** chuyển sang `phimmoiw.co`, `guphim.cfd`, `phimmoihd.shop`.
- **Hồng Quả:** danh sách và tập đọc lại được. **HayChill:** bỏ phim của menu khỏi kết quả tìm. **SexVietTop:** danh sách nhanh hơn.
- **Sonako:** viết lại theo API của wiki, đủ mục lục, 18 thể loại.
- **Dâm Cô Nương:** thể loại đúng theo trang, tìm kiếm và lọc trạng thái đúng, có trạng thái và tác giả.
- **TruyenQQ:** tìm được khi gõ không dấu.
- **LNReader:** hiện bìa, mục lục dài tải nhanh hơn.
- **73 nguồn truyện tranh và tiểu thuyết** được sửa thêm hai đợt cùng Google Antigravity (Novel Next hoạt động lại).
- **RoPhim:** `rophim.mobile` là tên miền mặc định (trang `www.rophim.info` nay chuyển hướng sang đây). Nhà mạng Việt Nam chặn các tên miền cũ nên phim quay khoảng 90 giây rồi báo trống. Tên miền cũ vẫn chọn được trong cài đặt tiện ích; lịch sử xem không đổi. Riêng `www.rophimhd.com` nay chỉ còn trang giới thiệu không có phim (khi bật WARP thì hiện "Không có kết quả"), nên lựa chọn này tự chuyển sang `rophim.mobile`. Phim đã lưu trong thư viện từ bản trước (link kiểu cũ) cũng mở được: tiện ích tự dò sang trang và tập tương ứng. Sau khi làm mới phim, nút Webview và Chia sẻ mở đúng trang mới.
- **NguonC:** trang đã bỏ danh sách "Phim đang chiếu", nên mục Mới nhất hiện "Không có kết quả". Mục này nay lấy danh sách Phim bộ.
- **TruyenQQ:** hiện lại tên truyện ở trang chi tiết (trang đổi thẻ tiêu đề).
- **Moyue:** truyện từ nguồn 番茄 hiện lại tên, tác giả và ảnh bìa khi mở từ danh sách khám phá; máy chủ của trang đang trả thông tin trống.
- **Trạng thái:** RoPhim hoạt động lại. Alicesw: nội dung chương nay chỉ đọc được bằng trình duyệt, hãy mở trong WebView. Deqixs: máy chủ của trang đang báo lỗi 500 (24/12/2026).
- **Cài đặt tiện ích trong YomiHub/Mangayomi:** ô "Tên miền tuỳ chỉnh" không còn hiện hai lần (45 nguồn).

## Lưu ý
- Có cho cả 9 ứng dụng: Aniyomi, Nekoyomi, Mangayomi, YomiHub, LNReader, IReader, vBook, LeechText và Aidoku.
- Anime47 khi đăng nhập và Sonako chưa được thử trong ứng dụng.
- Dailymotion chưa phát được (máy chủ trả lỗi 403).
- Mangayomi 0.9.97 trên Galaxy Note9 phát phim có tiếng nhưng hình đen, kể cả với video ngoài kho này. YomiHub phát cùng phim bình thường.
- Đo mạng thật 25/12/2026: 127/197 nguồn đạt (0.1.3: 124/197). Phần còn lại chủ yếu do trang ngừng hoạt động, đòi đăng nhập, có Cloudflare/CAPTCHA hoặc bị chặn mạng.

---

# YomiHub Extension Repo — v0.1.3 (16/12/2026)

> Cập nhật thẳng từ 0.1.2: tên gói APK, khoá ký và ID nguồn **không đổi** — chỉ cần "Cập nhật" / "Cập nhật tất cả".

## Tính năng mới
- **Nguồn mới: AnimeHay** (Phim, `animehay.*`) cho cả 9 app. Lưu ý: trang chặn IP nước ngoài và một số nhà mạng VN chặn SNI — nếu không tải được, bật **DNS riêng tư** (vd. `1dot1dot1dot1.cloudflare-dns.com`).
- **YomiHub trên Samsung TV:** `anime_index.json` (gốc kho + `repo/tv/`) chỉ còn nguồn Phim đang hoạt động, mỗi nguồn một mục (ưu tiên bản YomiHub viết tay) — 48 → 39 nguồn.
- **Bộ lọc mới:** NetTruyenZ (thể loại + trạng thái), VinaHentai (172 thể loại), WebtoonScan (18 thể loại).
- **README song ngữ Việt – Anh** tạo tự động; logo thương hiệu mới cho các tiện ích còn dùng logo chung.
- **AVSub:** thêm miền dự phòng `animevietsub.zone`, `.news`, `.best` (miền `.nl` nay chuyển hướng sang `.zone`).

## Sửa lỗi nguồn (42 nguồn, Claude + Google Antigravity + GitHub Copilot `/swarm`)
- **Phim & Video:** Anime47, AVSub, BLVietsub, Douyin, FapReel, FreeReels, HentaiVietsub.com, HHPanda, HiHiPhim, Hồng Quả, HotPhim, Kwiky, LuPhim, NextPhim, SexVietTop, TikTok, VTV Go, WatchHentai.net, XemPhimGi, Xôi Lạc.
- **Truyện tranh:** Góc Truyện Tranh, NetTruyenZ, VinaHentai, WebtoonScan.
- **Tiểu thuyết (chủ yếu sửa tìm kiếm):** Truyện Full (2 bản), Syosetu, Tinh Linh, Matt Reading Translations, Xbanxia, Web Truyện Chữ, TruyenCV.io, Mê Đọc Truyện, Novelpia Global, Dưa Hấu (hoạt động lại, miền `www.zuanqianyi.com`), 75zw, douban, MangaDM, Novel Next, Qimao, sohu, Viblo.
- **Trạng thái:** RoPhim → bị chặn (luồng gắn token theo trình duyệt, nhà mạng VN chặn); Vfilm → Ngừng hoạt động; ixdzs8, Kho Truyện Chữ, 75zw (tìm kiếm có CAPTCHA) → được bảo vệ; Dailymotion, Twitch, All in 1, STV App, Novelpia Global bỏ nhãn API (đạt).

## Kiểm thử
- Mạng thật: **124/197** nguồn đạt trọn chuỗi — Phim 24/45, Truyện tranh 29/37, Tiểu thuyết 71/115 (0.1.2: 127/196). Nguồn còn lỗi chủ yếu do Cloudflare/Turnstile, bắt đăng nhập, trang chết hoặc nhà mạng/IP chặn.
- Aidoku (mô phỏng) 99/152; YomiHub viết tay 14/29; bản Mangayomi/YomiHub 121/124; category-check OK; filter-extension 9/9; domain-switch OK.
- Galaxy Note9 (Android 10), ảnh/video trong `tests/test app/0.1.3/`: Aniyomi — **AnimeHay** duyệt/chi tiết/**phát** ✅, **AVSub** tìm "Frieren" + phát ✅, **Anime47** duyệt + danh sách tập ✅ (phát cần đăng nhập trên trang); Nekoyomi — VinaHentai danh sách + bảng lọc ✅.

---

# YomiHub Extension Repo — v0.1.2 (13/12/2026)

> Cập nhật thẳng từ 0.1.1: tên gói APK, khoá ký và ID nguồn **không đổi** — chỉ cần "Cập nhật" / "Cập nhật tất cả". Trên YomiHub/Mangayomi nên bấm **Cập nhật tất cả** ở cả Truyện tranh và Phim (bản cũ 0.5.7–0.6.8 còn trỏ tên miền chết như `damconuong.help`, `rophim.at`).

## Tính năng mới
- **Tìm kiếm AVSub – AnimeVietsub theo tên thật:** tìm nhiều tầng (API → bỏ đuôi mùa/"Movie N"/"-hen" → tên tiếng Anh qua AniList → trang `animevietsub.zone`), tìm được tên romaji như "Yasei no Last Boss ga Arawareta! 2nd Season", "Tensei shitara Slime Datta Ken Movie 2" (có hoặc không dấu ":"); thêm miền .zone/.news/.best.
- **Tìm kiếm TruyenQQ:** khi `/tim-kiem` trả trang rỗng (chưa có phiên) thì dùng ô tìm AJAX của chính trang và thử cụm từ ngắn.
- **Trình phát Mangayomi/YomiHub:** playlist dạng `data:` (media_kit không mở được) được thay bằng URL HTTPS gốc qua trường `original` (NguonC, Phimmoi…).
- **Trang tiếng Trung GBK/GB2312/GB18030** đọc đúng trên LNReader và Aidoku (Po18, Piaotian, Faloo, 75zw…).
- Công cụ kiểm tìm kiếm mới `tools/test/search-check.mjs` (tìm → chi tiết → chương/tập → nội dung/luồng).

## Sửa lỗi nguồn (~50 nguồn, Claude + Google Antigravity `/swarm`)
- **Phim & Video:** AVSub, NguonC, BLVietsub, HayChill, Hồng Quả, MotPhim, Phimmoi, PhimTV, RoPhim, SexVietTop, Vfilm, Bilibili, FikFap, NextPhim; Anime47 vẫn bắt đăng nhập (báo lỗi rõ).
- **Truyện tranh:** TruyenQQ, VinaHentai (thêm `vinahentai.love`), Cosplaytele, Dưa Leo Truyện, Góc Truyện Tranh, Hắc Ám Chi Các, Jelly Comics, Misskon, MoeTruyen, My Reading Manga, NetTruyenViet, NetTruyenZ, Roads Team, SayHentai, Thế Giới Truyện, Weeb Central, BL Bất Tử, Destin Team, ManhwaBuddy, MangaDex.
- **Tiểu thuyết:** XTruyen (bỏ thực thể HTML trong tên/mô tả), App Truyện Chữ, Kho Truyện Chữ, Hako, LNKuro, Mint Tea Novel, Monkey D, Sĩ Truyện CV, Truyện Mới, 52shuku, 69shuba, 75zw, 8book, Faloo, Idejian, Piaotian, Po18, Shubenshu, Weibo…; Boylove Bất Tử → Ngừng hoạt động.
- YomiHub meta 0.6.9: RoPhim, SexVietTop, Vfilm dùng bản kho.

## Kiểm thử
- Mạng thật (lần đo cuối): **127/196** — Phim 26/44, Truyện tranh 29/37, Tiểu thuyết 72/115 (0.1.1: 122/196; đầu phiên 13/12: 115/196 do trang đổi miền).
- Aidoku (mô phỏng) 102/152; YomiHub viết tay 16/29; bản Mangayomi/YomiHub 122/127; category-check OK; Antigravity search-check Phim 44/44 + Truyện tranh 56/56 cặp.
- Galaxy Note9 (Android 10), ảnh/video trong `tests/test app/0.1.2/`: Aniyomi — AVSub tìm/phát/Resume, NguonC phát ✅; Nekoyomi — tab tách đúng loại, TruyenQQ đọc + tìm ✅; Mangayomi — TruyenQQ tìm ✅; YomiHub 0.7.1 — AVSub tìm/phát ✅, MotPhim phát ✗ (trình phát YomiHub chưa hỗ trợ luồng chỉ nhận HTTP/2 — đã báo lỗi app); LNReader — Bàn Long đọc + tìm ✅; vBook — XTruyen tìm/đọc ✅; LeechText văng (lỗi app).

---

# YomiHub Extension Repo — v0.1.1 (04/12/2026)

> Cập nhật thẳng từ 0.1.0: tên gói APK, khoá ký và ID nguồn **không đổi** — chỉ cần "Cập nhật". Nếu bạn dùng **kho tổng hợp** `repo/index.min.json` cho Nekoyomi, hãy thêm kho **`repo/novel/index.min.json`** để tiếp tục thấy tiện ích Tiểu thuyết (kho tổng hợp nay chỉ còn Anime + Manga).

## Tính năng mới
- **Phân loại chặt Anime / Manga / Novel trên mọi app:** bộ kiểm mới `tools/test/category-check.mjs` đối chiếu toàn bộ chỉ mục (Aniyomi/Nekoyomi 3 kho + kho tổng hợp, Mangayomi/YomiHub tổng hợp + tách mục, LNReader/IReader, vBook/LeechText, Aidoku) với loại của từng nguồn và chạy trong `build_all.ps1`. Phát hiện và sửa lỗi 115 tiện ích Tiểu thuyết hiện nhầm trong mục **Truyện tranh** khi dùng kho tổng hợp.
- **HTTP/2 cho luồng Cloudflare chặn HTTP/1.1:** NguonC phát lại được (tồn đọng #82); bộ kiểm tự động thử lại HTTP/2 (GET và POST) giống OkHttp trong APK.
- **Báo lỗi rõ ràng:** trang chỉ dành cho thành viên → "ĐĂNG NHẬP: … mở WebView, đăng nhập rồi tải lại" (Dâm Cô Nương, Tu Tiên Pro…); chương bảo vệ bằng Cloudflare Turnstile → hướng dẫn mở WebView (HentaiCube, một số server MotPhim).
- **Ảnh trên Mangayomi/YomiHub:** ảnh bìa/ảnh chương trên CDN dùng `Referer` của trang gốc (TruyenGG, MimiHentai…); MangaDex dùng User-Agent ứng dụng (máy chủ ảnh chặn UA trình duyệt).
- **Kiểm thử YomiHub vào dây chuyền chính:** `tools/test/yhtest.mjs` (29 nguồn viết tay YomiHub) và `tools/test/mgtest.mjs` (bản Mangayomi/YomiHub của mọi nguồn đạt) chạy trong `build_all.ps1`; gói `mangayomi-yomihub.zip` nay kèm `repo/yomihub/`.
- **Logo:** cập nhật 9 logo theo tên miền mới (RoPhim, MotPhim, WebtoonScan, LuotTruyen, XSW, NetTruyenZ, NovelPhoenix, Dâm Cô Nương, LOFTER — tách khỏi logo trùng với Sudugu).

## Sửa lỗi nguồn
- **Phim & Video:** RoPhim (→ `www.rophim.info`), MotPhim (→ `motchill.one`, phát qua streamc như NguonC, nhiều server), NguonC (HTTP/2), Xôi Lạc, Vfilm, HayChill, NextPhim (luồng KKPhim HLS trực tiếp); AnimeVN.net đánh dấu Ngừng hoạt động (trang báo "website has been stopped").
- **Truyện tranh:** Dâm Cô Nương (→ `damconuong.cafe`, viết lại theo giao diện mới — đọc bằng trình duyệt đã đăng nhập của chủ dự án), HentaiCube (chương qua WebView/trình duyệt vBook), TruyenGG (tìm kiếm POST + ảnh dự phòng), LuotTruyen (→ `luottruyen.net`), JulyComic (API), VinaHentai (→ `.one`), WebtoonScan (→ `.org`), NetTruyenZ (→ `nettruyenar.com`), Truyện Tranh Đam Mỹ (→ `meomeoteam.site`), BL Bất Tử (InitManga v2), NavyTeam, Ưng Tỷ.
- **Tiểu thuyết:** LOFTER, Sudugu, Truyện CV, Hako, Sweetastes, Alicesw, 75zw, ixdzs8, Quanben, Truyện Zhihu Tổng Hợp, Matt Reading, LNKuro, Mê Truyện Chữ, XTruyen, NovelPhoenix (→ `.com`), Po18sm, Moyue, XSW (→ `twkan.cc`), Ciyuanji, Qimao, Douban (đọc thử).
- **YomiHub:** HayChill, Xôi Lạc, MotPhim, Dâm Cô Nương dùng bản kho đã sửa (bản viết tay trỏ tên miền cũ) — `meta.json` 0.6.8.

## Kiểm thử
- Mạng thật: **122/196** nguồn đạt trọn chuỗi (0.1.0: 94/196; đầu phiên 04/12: 100/196) — Phim 24/44, Truyện tranh 29/37, Tiểu thuyết 69/115. 74 nguồn còn lỗi đều do Cloudflare/Turnstile, bắt đăng nhập, trang chết hoặc nhà mạng chặn (đã chạy lại từng nguồn, không có lỗi dao động mạng).
- Aidoku (mô phỏng) 99/152; YomiHub viết tay 16/29; bản Mangayomi/YomiHub 121/122; unit test domain-fallback 7/7, domain-switch, filter-extension 9/9; category-check OK.
- Galaxy Note9 (Android 10): Aniyomi — NguonC (bộ lọc 10 ô, phát, Resume), AVSub (phát, chuyển tập, Resume) ✅; Nekoyomi — tab Truyện tranh chỉ có truyện tranh, tab Tiểu thuyết chỉ có tiểu thuyết, TruyenGG + XTruyen đọc được ✅; YomiHub — cập nhật AVSub 0.6.8, phát được (ảnh trình phát ra đen do app chặn chụp màn hình); vBook 1.1.57 — thêm kho, cài và đọc XTruyen ✅; LeechText văng (lỗi phía app). RoPhim trên Note9 đứng 00:00 vì DNS nhà mạng không phân giải CDN `a.kvp726.com` → bật **DNS riêng tư** (vd. `1dot1dot1dot1.cloudflare-dns.com`) trong Cài đặt Android.
- Máy ảo Android (Google Antigravity): Mangayomi — 3 kho tách mục, TruyenGG (10 ô lọc, đọc), RoPhim phát, XTruyen đọc ✅; LNReader — XTruyen, NovelPhoenix đọc ✅; Aniyomi — RoPhim, MotPhim (Server 1), NextPhim phát ✅; Xôi Lạc mở trình phát (trận chưa bắt đầu).

---

# YomiHub Extension Repo — v0.1.0 (26/11/2026)

> Kho đã đổi tên: **`YomiHub-Project/Kiritokmn---Extension-Repo` → `YomiHub-Project/YomiHub-Extension-Repo`** (GitHub tự chuyển hướng link cũ; nên thêm lại kho bằng link mới trong README). Tên gói APK, khoá ký và ID nguồn **không đổi** — chỉ cần "Cập nhật", không phải gỡ cài lại.

## Tính năng mới
- **Tự chuyển tên miền dự phòng (9 app):** khi tên miền đang dùng chết (DNS, hết giờ, bị chặn) hoặc Cloudflare 52x/502–504, tiện ích tự thử các tên miền khác của trang (danh sách Excel + `DOMAIN.values`), nhớ tên miền dùng được; Tên miền tuỳ chỉnh luôn được ưu tiên; vị trí xem/đọc (Resume) không bị mất.
- **Tab "Shorts (Video ngắn)"** cho 11 nguồn Short (PornHub `/shorties`, Tik.Porn, Kwiky, xFree, FreeReels, SexVietTop, FikFap, TikTok, Douyin, FapReel, YouTube) → nút/feed Short của YomiHub mở đúng video dọc.
- **Logo kết hợp:** mỗi tiện ích giữ logo riêng của trang web; logo **YomiHub Extensions** làm icon kho, icon README và icon dự phòng (bỏ favicon Google).
- **APK nhẹ hơn ~14%** (196 APK: 125,95 MB → 108,5 MB): Rhino rút gọn (`android/libs/rhino-1.7.15-slim.jar`, bỏ trình biên dịch bytecode/shell không dùng).
- Bộ lọc 10 ô (Filter Extension) đầy đủ cho thêm ~50 nguồn Truyện tranh/Tiểu thuyết (`genre.js` thật từ trang nguồn, `search.js` nhận `filters`).

## Sửa lỗi
- **Phim:** LuPhim phát HLS trực tiếp (`/geturl` → `/streaming`); Anime47 không còn quay mãi — báo rõ "trang bắt đăng nhập" (API trả 401 PRIVATE_MODE); AVSub – AnimeVietsub kiểm sâu 11/11 luồng (Vietsub/Thuyết Minh/Lồng Tiếng, phát/tua/chuyển tập/Resume trên Note9).
- **Truyện tranh/Tiểu thuyết (58 nguồn, Google Antigravity):** khôi phục HentaiVN (`hentaivnreal.com`), MangaDex (API v5), NovelNext, MangaDM, Kakuyomu, NovelPhoenix, NovelpiaGlobal, WebTruyenChu, Wikidich, Syosetu/Syosetu R18, Piaotia, CBunu, WeebCentral, Cosplaytele, FanMTL, AbcBiquge…; DamCoNuong sang tên miền mới (`damconuong.help/.tech`, cần đăng nhập).
- **YomiHub – AVSub:** bản YomiHub riêng hết đọc được danh sách vì animevsub.co.uk đổi giao diện → nay dùng chung mã AVSub của kho (cùng id, tự cập nhật lên 0.6.7).
- Trạng thái nguồn rõ ràng hơn trong README: PornHub/Tik.Porn (nhà mạng VN chặn IP → bật Tor/VPN), NextPhim (trang tin, không có phim), BLVietsub (Cloudflare Turnstile), HHPanda (luồng mã hoá), Kwiky (cần đăng nhập), VinaHentai/Phimmoi (chết mọi tên miền).

## Kiểm thử
- Mạng thật **94/196** nguồn đạt trọn chuỗi; Aidoku mô phỏng 77/152; unit test 28/28.
- Galaxy Note9: Aniyomi, Nekoyomi (3 kho tách biệt), Mangayomi, YomiHub (AVSub), LNReader — ảnh + video trong `_work/shots/v010/` (máy chủ dự án). vBook 1.1.57 bắt cập nhật app trước khi cài tiện ích; LeechText 2.0.0 crash trên Android 10 (lỗi phía app).
- Mới: kiểm tự động 29 nguồn riêng của YomiHub (15/29, phần lỗi đều do trang nguồn) và bản Mangayomi/YomiHub của 94 nguồn đạt (92/94).

---

# Kiritokmn Extension Repo — v0.0.9 (23/11/2026)

## Điểm nổi bật & Tính năng mới
- **Hệ thống Bộ Lọc thống nhất 10 mục (Filter Extension + Chuẩn Tiyo):**
  - Tích hợp schema 10 bộ lọc chuẩn: (1) Sắp Xếp (*Mặc định, Mới cập nhật, Phổ biến nhất, Xem nhiều nhất, Đánh giá cao, Tên A-Z*), (2) Tình Trạng (*Tất Cả, Đang Tiến Hành, Tạm Ngưng, Hoàn Thành*), (3) Danh Mục (tự động từ tabs nguồn), (4) Phân Loại Nội Dung (*An toàn SFW, 18+ NSFW*), (5) Quốc Gia Phát Hành (*Việt Nam, Trung Quốc, Nhật Bản, Hàn Quốc, Âu Mỹ, Khác*), (6) Năm Phát Hành (2026 → 2020, Trước 2020), (7) Tìm Theo (Tên, Tác giả, Từ khóa), (8) Đánh Giá (9+, 8+, 7+, 5+ sao), (9) Bản Dịch (*Vietsub/Dịch, Thuyết minh/Lồng tiếng, Convert, Raw/Gốc*), (10) Thể Loại (nhóm CheckBox đa lựa chọn).
  - Hoạt động đồng bộ 100% trên `runtime/engine.js`, `runtime/rhino-prelude.js`, `hosts/mangayomi.tail.js`, `hosts/lnreader.js`, `hosts/aidoku.tail.js` (Aidoku `BRIDGE_REV = 5`), và các module Android Kotlin (`VBookAnimeFactory`, `VBookMangaFactory`, `VBookNovelFactory`).
- **Tách riêng 3 kho độc lập Anime / Manga / Novel (44 Anime + 37 Manga + 115 Novel):**
  - Aniyomi: Kho độc lập `repo/anime/index.min.json` + `repo.json` (44 tiện ích Anime / Phim / Video).
  - Nekoyomi: Kho độc lập `repo/manga/index.min.json` + `repo.json` (37 tiện ích Manga) và kho `repo/novel/index.min.json` (115 tiện ích Novel).
  - Bổ sung module Android `novel-core` và `novel` kế thừa chuẩn ABI `NovelSource` của Nekoyomi (`tachiyomi.novelextension` feature, `isNovelSource = true`, `fetchPageText`), xuất xưởng **196 APK riêng biệt** (`APK_REV = 2`).
  - Mangayomi / YomiHub: Bổ sung 3 chỉ mục tách mục `repo/mangayomi/anime.json`, `repo/mangayomi/manga.json`, `repo/mangayomi/novel.json`.
- **Bắt buộc phát video trực tiếp trong app (Direct In-App Playback — KHÔNG qua WebView):**
  - Loại bỏ hoàn toàn `type: 'webview'` cho các luồng phát; `lib/lib_generic.js` (`track()`) và `runtime/engine.js` (`videos()`) tự động bóc iframe đa tầng (tối đa depth 3), trích xuất trực tiếp URL `.m3u8` / `.mp4` kèm đầy đủ headers `Referer`, `Origin`, `User-Agent`.
  - Khắc phục triệt để các nguồn video: Anime47, Dailymotion, HentaiVietsub, Bilibili TV, VTV Go, WatchHentai, Xôi Lạc TV, FapReel, Hồng Quả, AVSub – AnimeVietsub.
- **Tích hợp Chặn quảng cáo & Giải mã (Tampermonkey Adblock + DevTools Project + Tiyo):**
  - `lib/lib_common.js`: Bổ sung `C.cleanAds(docOrHtml)` loại bỏ popup, banner quảng cáo, overlay, iframe rác theo bộ lọc Tampermonkey Adblock không kích hoạt anti-adblock; tích hợp vào `C.cleanContent()`, lọc banner ảnh trong `pages()` và lọc iframe rác trong `track()`.
  - Tối ưu `C.cleanDevTools` bypass anti-debugging và `C.sniff` bóc luồng Dean Edwards unpack đa khối, base64, giải bọc `?url=`.
- **Chuyển kho chính thức sang tổ chức YomiHub-Project:**
  - Chuyển `origin` và tất cả đường dẫn tài nguyên sang `https://github.com/YomiHub-Project/Kiritokmn---Extension-Repo`.

## Sửa chữa & Phục hồi nguồn
- **Nhóm Phim & Video (20/44 PASS mạng thật, phát trực tiếp không qua web):**
  - Sửa lỗi stream kiểm thử tự động cho `anime47`, `dailymotion`, `hentaivietsubcom`.
  - Nâng cấp bóc tách player cho `vtvgo`, `watchhentainet`, `xoilac`, `fapreel`, `hongqua`, `avsubanimevietsub`.
- **Nhóm Truyện tranh & Tiểu thuyết (80 nguồn PASS):**
  - Khôi phục và ổn định: `truyencvio`, `truyennet`, `syosetur18`, `sweetastes`, `po18sm`, `webtruyendich`, `deqixs`, `tinhlinh`, `07br`, `hacamchicac`, `abcbiquge`, `stvappvi`, `allin1`.
  - Rà soát 196/196 logo biểu tượng 256×256 PNG sắc nét, tăng `version` +1 cho 100% 196 nguồn so với bản 0.0.8.

## Kết quả kiểm thử & Thiết bị thật Galaxy Note9
- **Kiểm thử tự động trên mạng thật:** Đạt **100/196 PASS** (51.0%, tăng +6 nguồn so với 94/196 của 0.0.8) gồm 20 Anime, 21 Manga, 59 Novel.
- **Mô phỏng Aidoku:** Đạt **81/152 PASS** (tăng +7 nguồn so với 74/152 của 0.0.8).
- **Unit Tests:** 12/12 domain-switch tests PASS, 9/9 filter-extension test suites PASS (100%).
- **Kiểm thử thiết bị thật Samsung Galaxy Note9 (SM-N960N, Android 10):**
  - Cài đặt thành công 196/196 APKs (44 Anime + 37 Manga + 115 Novel) qua ADB.
  - Thu thập 6 video screenrecord (.mp4) và 50+ ảnh chụp màn hình xác minh trực quan 100% lưu tại `_work/shots/v009/`:
    - Aniyomi: Tách kho Anime, Filter Extension 10 mục, `DOMAIN_CUSTOM`, phát video trực tiếp trong `PlayerActivity`, Resume A Video.
    - Nekoyomi: Tách riêng 3 kho (Anime, Manga, Novel sources), đọc Manga TruyenQQ, duyệt Novel.
    - Mangayomi & YomiHub: Duyệt các kho tổng hợp & tách mục, bộ lọc, Shorts video dọc.
    - LNReader: Duyệt Bàn Long, đọc tiểu thuyết tiếng Việt chương dài sắc nét.
    - vBook v1.1.57 & LeechText: Thư viện 25 nguồn vBook.
  - Hoàn trả nguyên trạng cài đặt máy theo `phone_settings_before.txt`.

---

# Kiritokmn Extension Repo — v0.0.8 (23/11/2026)

## Điểm nổi bật & Tính năng mới
- **Tách riêng kho lưu trữ Aniyomi & Nekoyomi:**
  - Aniyomi có chỉ mục chuyên biệt `repo/anime/index.min.json` + `repo.json` (chỉ nạp 44 tiện ích Anime / Phim / Video).
  - Nekoyomi có chỉ mục chuyên biệt `repo/manga/index.min.json` + `repo.json` (chỉ nạp 37 tiện ích Manga / Truyện tranh).
  - Tách bạch hoàn toàn nội dung, không còn hiện tượng hiển thị lẫn lộn giữa truyện và phim trên từng ứng dụng.
- **Tùy biến tên miền linh hoạt (Feature Check Row 8):**
  - Cập nhật toàn bộ 44/44 nguồn Phim & Video ngắn có cấu hình `DOMAIN_CUSTOM` trong `plugin.json` và `src/config.js`. Người dùng có thể tự nhập tên miền mới bất kỳ trong Cài đặt tiện ích khi bị nhà mạng chặn.
- **Nâng cấp bộ dò luồng & Trích xuất video (Feature Check Row 3 & 10):**
  - Bổ sung `C.sniff` trong `lib_common.js` hỗ trợ giải mã Dean Edwards unpack, base64 decode, trích xuất m3u8/mp4 động kiểu StreamSniper.
  - Bổ sung `C.cleanDevTools` vô hiệu hóa mã chống debug / inspect của các trang web.
  - Tăng version +1 cho toàn bộ 149 nguồn sử dụng `lib_generic` / `lib_common`.
- **Tối ưu video ngắn & YomiHub (Feature Check Row 6):**
  - Chuẩn hóa cờ `shorts: true` / `short_video: true` trên toàn bộ 11 nguồn video ngắn (`douyin`, `freereels`, `tiktok`, `youtube`, `pornhub`, `fikfap`, `tikporn`, `kwiky`, `xfree`, `fapreel`, `sexviettop`). Khôi phục trích xuất mp4 dọc mượt mà cho `fapreel`.
- **Tính năng Resume A Video (Feature Check Row 7):**
  - Giữ vững định danh tập phim qua cơ chế `canon()` / `decanon()` trong `runtime/engine.js`, đảm bảo mốc thời gian xem tiếp khi người dùng chuyển đổi tên miền.
- **TikTok & Douyin API chuẩn (Feature Check Row 9):**
  - Tích hợp giao thức tiêu chuẩn `Evil0ctal/Douyin_TikTok_Download_API` trong `sources/douyin/src/svx.js` (polling task, API key, exponential backoff).
- **Rà soát biểu tượng 196 nguồn (Feature Check Row 11):**
  - 100% (196/196) nguồn sở hữu logo nhận diện 256x256 PNG chuẩn riêng biệt, không phụ thuộc dịch vụ favicon Google.

## Sửa chữa & Phục hồi nguồn
- **Nhóm Phim & Video ngắn (20/44 PASS mạng thật, tăng +5 nguồn):**
  - **VTV Go (`vtvgo`):** Chuyển sang REST API v21.0 (`api.vtvdigital.org`), phát live stream HLS m3u8 trực tiếp (PASS 100%).
  - **WatchHentai (`watchhentainet`):** Sửa selector danh sách tập và trích xuất `data-primary-player-url` (PASS 100%).
  - **Xôi Lạc TV (`xoilac`):** Khôi phục phát luồng trực tiếp bóng đá HLS m3u8 và hỗ trợ `DOMAIN_CUSTOM` (PASS 100%).
  - **FapReel (`fapreel`):** Khôi phục trích xuất mp4 dọc trực tiếp và tối ưu tìm kiếm thông minh (PASS 100%).
  - **Hồng Quả (`hongqua`):** Cập nhật search API `/api/search/result` và player episode selector (PASS 100%).
  - **AVSub – AnimeVietsub (`avsubanimevietsub`, v14.1008):** Khử trùng danh sách tập và ưu tiên luồng `.m3u8` trực tiếp, sửa `track.js` bóc `?url=` trước khi kiểm tra đuôi m3u8/mp4 kèm header `Referer`/`User-Agent`, sửa lỗi `DOMAIN_CUSTOM` và `author`, gỡ khỏi danh sách `dead` — **phát video trực tiếp bằng trình phát có sẵn trên Aniyomi (không cần mở web/WebView)**, PASS 100% kiểm thử `--stream` trên cả 8 CDN host và đã xác minh phát thật trên Galaxy Note9.
  - **Anime47, Phimmoi, AnimeVN, FikFap, SexVietTop:** Khôi phục tên miền mới và dự phòng kết nối.
- **Nhóm Truyện tranh & Tiểu thuyết:**
  - **Syosetu R18 (`syosetur18`):** Sửa Nocturne ranking selector, cookie `over18=yes`, kết nối `noc.syosetu.com` (PASS 100%).
  - **Truyện Net (`truyennet`):** Đổi tên miền sang `truyennet.org`, loại bỏ vòng lặp fetch 20 request đồng bộ tránh lỗi Cloudflare 429 (PASS 100%).
  - **Truyện CV (`truyencvio`):** Viết lại sang WordPress REST API của theme init-manga (PASS 100%).
  - **Web Truyện Dịch (`webtruyendich`):** Loại bỏ lỗi hoisting biến và bổ sung thông báo Cloudflare Turnstile chuẩn.
  - **Sweetastes & PO18SM:** Cấu hình bảng mã GBK và selector nội dung đọc chương (PASS 100%).
  - **Khôi phục nguồn dead:** Gỡ bỏ `deqixs` và `tinhlinh` khỏi danh sách `dead` do máy chủ gốc đã hoạt động trở lại bình thường (PASS 100%).
- **Gắn nhãn 18+ (NSFW):**
  - Chuẩn hóa cờ `nsfw: 1` cho `hentaivn`, `mimimoe`, `nettruyen18`, `vinahentai`, `ehentai`. Ứng dụng sẽ tự động ẩn các nguồn này nếu tắt nội dung 18+.

## Lưu ý nâng cấp APK E-Hentai cho người dùng Nekoyomi/Aniyomi
Vì E-Hentai chuyển ngôn ngữ từ Tiếng Việt sang Đa ngôn ngữ (`global`), gói APK đổi tên từ `eu.kanade.tachiyomi.extension.vi.kiriehentai` sang `eu.kanade.tachiyomi.extension.all.kiriehentai`.
Sau khi cập nhật lên bản 0.0.8, bạn sẽ thấy 2 tiện ích E-Hentai. Hãy gỡ bản cũ:
1. Mở Nekoyomi/Aniyomi → **Duyệt** → **Tiện ích**.
2. Tìm **E-Hentai** có nhãn ngôn ngữ **Tiếng Việt** (bản cũ) → bấm vào → **Gỡ cài đặt**.
3. Giữ bản mới ở nhóm **Đa ngôn ngữ**. Truyện trong thư viện từ bản cũ cần chuyển nguồn (Migrate) sang bản mới.

## Kết quả kiểm thử & Thiết bị thật Galaxy Note9
- **Kiểm thử mạng thật toàn bộ:** Đạt **94/196 PASS** (48.0%) ở lượt đo toàn bộ (+17 nguồn so với 0.0.7), bổ sung **AVSub – AnimeVietsub (`avsubanimevietsub` v14.1008)** PASS 100% (`popular✓ search✓ detail✓ chapters✓ videos✓ stream✓`).
- **Mô phỏng Aidoku:** 74/152 nguồn PASS trọn chuỗi.
- **Kiểm thử trực quan trên Samsung Galaxy Note9 (SM-N960N, Android 10):** Cài đặt thành công 81/81 APK + cập nhật `avsubanimevietsub-v14.1008.apk`, xác minh trực quan 100% với **8 video screenrecord (.mp4)** và **44 ảnh chụp màn hình (.png)** tại `_work/shots/v008/`:
  - **Aniyomi:** NguonC phát HLS + lưu tiến độ Resume (`0:43/23:19`), **AVSub – AnimeVietsub v14.1008** phát trực tiếp trong `PlayerActivity` (`00:54/24:14`, không qua web), Anime47 hiển thị tuỳ chỉnh tên miền (`Tên miền / Custom domain`).
  - **Nekoyomi:** Chỉ hiển thị nguồn Manga (có `E Hentai` nhóm `Đa Ngôn Ngữ`), TruyenQQ tải & vuốt đọc trang mượt.
  - **LNReader:** `Bàn Long` mở chi tiết & đọc chương tiếng Việt đầy đủ.
  - **YomiHub:** Duyệt nguồn Manga/Video, VTVgo tải danh sách kênh VTV1–VTV4 (bản cài trên máy chưa bật tab Shorts riêng).
  - **Mangayomi:** Duyệt TruyenQQ & Twitch thành công (các bản tiện ích cũ `0.0.3`/`0.0.6` cài sẵn trên máy cần bấm *Update all* sau khi phát hành Release v0.0.8).
  - **vBook (`v1.1.57`):** Mở sạch, hiển thị Thư viện 25 nguồn. **LeechText (`2.0.0`):** tự dừng khi mở trên Android 10 (lỗi ứng dụng).

---

# Kiritokmn Extension Repo — v0.0.7 (18/11/2026)

## Sửa & Tối ưu hóa nguồn
- **Twitch (Khắc phục triệt để treo media_kit trên Mangayomi / YomiHub):**
  - Chuyển đổi usher playlist từ data URI sang các luồng variant HTTPS trực tiếp (1080p60, 720p60, 480p, 360p, 160p, audio only).
  - Bổ sung đầy đủ Origin / Referer HTTP headers, hỗ trợ tua, chuyển chất lượng mượt mà trên cả ExoPlayer (Aniyomi) và media_kit / libmpv (Mangayomi, YomiHub).
- **Dailymotion:** Chuẩn hóa streaming resolver qua CDN direct manifest kèm phụ đề đa ngôn ngữ .srt.
- **Chuyển đổi sang REST API chính thức:**
  - **Bilibili (`bilibili`):** Viết lại toàn bộ từ scraping sang Bilibili TV REST API quốc tế (`api.bilibili.tv/intl/gateway/`), hỗ trợ xem danh mục thịnh hành, tìm kiếm search_v2, hiển thị 1200+ tập phim và đa luồng mp4 Akamai.
  - **VTV Go (`vtvgo`):** Chuyển từ web SPA sang VTV Digital REST API (`api.vtvdigital.org`), lấy chính xác lịch phát sóng trực tiếp và luồng live HLS m3u8.
  - **Novelpia Global (`novelpiaglobal`):** Chuyển sang Nuxt 3 REST API (`api-global.novelpia.com`), tải danh mục 200 truyện và nội dung chương hoàn chỉnh.
- **Sửa chữa & phục hồi các nguồn:**
  - **PhimTV (`phimtv`):** Khắc phục tìm kiếm minlength, trích xuất luồng HLS m3u8 và 31 phụ đề rời qua API geturl.
  - **Hắc Ám Chi Các (`hacamchicac`):** Giải mã script base64 nén bởi WP-Rocket, hỗ trợ lazy-load attributes `data-original-src` và `data-mce-src`.
  - **Mimimoe (`mimimoe`):** Cập nhật routes `/lib`, `/manga/` và bộ chọn trang truyện.
  - **Sáng Tác Việt (`stvappvi` & `allin1`):** Hỗ trợ tìm kiếm POST, bộ chọn `:self@href` và API tải mục lục AJAX động (`/index.php?ngmar=chapterlist`).
  - **Biquge (`abcbiquge`):** Cấu hình giải mã bảng ký tự GBK, chống chặn với delay chương và bộ chọn mục lục/phân trang mới.
  - **TikTok & Douyin:** Tối ưu hóa bộ đệm và điều tiết tần suất gọi (rate-limit backoff).

## Phiên bản
- `package.json` 0.0.7.
- Cả 196 nguồn được đồng bộ biên dịch lại.
- Dựng đủ 81 APK Android (44 Anime + 37 Manga), ký số SHA-256 (`b92c172d4939aa8a...`).

## Kiểm thử
- **Kiểm thử tự động trên mạng thật:**
  - `run-tests --conc 8 --dns 1.1.1.1,8.8.8.8`: **77/196 PASS** (tăng +8 nguồn so với 69/196 của bản 0.0.6).
  - Vượt qua rào cản phân giải DNS của các ISP tại Việt Nam.
- **Kiểm thử thực tế trên Samsung Galaxy Note9 (SM-N960N):**
  - Cài đặt và xác nhận tương thích trên 6 ứng dụng chính: Aniyomi, Nekoyomi, Mangayomi, YomiHub, LNReader, vBook.
  - Lưu trữ 19 ảnh chụp màn hình và 6 video màn hình MP4 đầy đủ tại `_work/shots/v007/`.

---

# Kiritokmn Extension Repo — v0.0.6 (16/11/2026)

## Tính năng mới
- **Đổi tên miền linh hoạt trên cả 9 app.** Khi trang đổi địa chỉ, bạn tự đổi trong cài đặt nguồn, không phải chờ bản cập nhật.
  - Mỗi nguồn (cả 196) có **danh sách tên miền**, gồm tên miền hiện tại, các tên miền gương và tên miền ghi trong Excel của dự án.
  - Thêm ô **"Tên miền tuỳ chỉnh"** để gõ bất kỳ tên miền mới nào. Ô này được ưu tiên trước danh sách; để trống thì dùng danh sách.
  - Cách hiện trên từng app:
    - Aniyomi/Nekoyomi: danh sách chọn kèm ô nhập.
    - Mangayomi/YomiHub: danh sách kèm ô nhập.
    - **LNReader/IReader: lần đầu có mục cài đặt plugin.**
    - Aidoku: ô chọn kèm ô nhập.
    - vBook/LeechText: dùng cấu hình của app.
  - Nguồn có địa chỉ viết cứng trong mã cũng tự đi theo tên miền đã chọn: engine chuyển hướng request tới tên miền cũ hoặc gương sang tên miền mới.
  - Link truyện/phim được lưu theo tên miền gốc, nên **thư viện, lịch sử và vị trí xem tiếp (Resume) không mất khi đổi tên miền**.
- **Short Video tương thích YomiHub 0.5.7:** kho khai báo `additionalParams = {"shorts": true}` cho mọi nguồn có cờ Short. Trước đây kho ghi chữ `shorts` trần, và bộ nhận diện ShortsDetect của YomiHub không đọc được dạng này.
- **Giảm dung lượng:** bỏ bảng mã hoá thực thể HTML (23 KB mỗi gói), vốn không bao giờ được dùng.
  - Mangayomi/YomiHub: 42,6 → 38,0 MB (−10,8%).
  - LNReader/IReader: 30,0 → 27,3 MB (−9%).
  - Aidoku: 23,1 → 19,8 MB (−14%).

## Sửa nguồn
- **TikTok:** tikwm.com giới hạn 1 yêu cầu/giây và hay báo "Oops, an error occurred".
  - Nay tiện ích giãn cách các lần gọi, thử lại tối đa 4 lần và luân phiên `www.tikwm.com` / `tikwm.com`.
  - Lưu thông tin clip vào cache để giảm số lần gọi; lỗi được báo bằng tiếng Việt rõ ràng.
- **Twitch, Dailymotion:** viết lại theo API JSON công khai, thay cho trang SPA.
- **Đạt trọn chuỗi trên mạng thật:** HiHiPhim, HentaiVietsub, Mê Truyện Chữ, Wiki Dịch, XTruyện, Tu Tiên Pro, 52shuku, html5.qq.
- **Sửa một phần** (danh sách và tìm kiếm chạy, còn bước chương/nội dung): PhimTV, Truyện CV, TruyenH, Hắc Ám Chi Các, abcbiquge.
- **Douyin:** muốn xem video vẫn cần máy chủ Douyin_TikTok_Download_API riêng (cài `DTK_SERVER`), vì tiện ích không đưa thuật toán ký chống bot vào.

## Phiên bản
- `package.json` 0.0.6.
- Mọi nguồn tăng `version` 1 bậc, vì engine dùng chung thay đổi.
- Aidoku `BRIDGE_REV 4`.

## Kiểm thử
- **Tự động** (Windows, 16/11/2026):
  - `run-tests --stream`: 69/196 (0.0.5: 66).
  - Ghi riêng 17 nguồn vừa sửa: 11 đạt.
  - `aidoku-sim`: 63/152.
  - `test/domain-switch.test.mjs`: 12/12.
  - Lưu ý: DNS nhà mạng VNPT chặn vài trang truyện, nên kiểm thử có thêm tuỳ chọn `--dns 1.1.1.1`.
- **Galaxy Note9** (16/11/2026):
  - Aniyomi: 81/81 APK cài đè thành công. Cài đặt tên miền mới hiện đúng. Twitch phát được. "Tiếp tục" xem đúng chỗ. ✅
  - Nekoyomi: đọc TruyenQQ. ✅
  - Mangayomi 0.9.96: cài đặt tên miền mới, danh sách và chi tiết Twitch ✅. Trình phát Twitch quay mãi ❌, để bản sau.
  - LNReader: cập nhật plugin, ô "Tên miền" trong cài đặt plugin, đọc Bàn Long. ✅
  - YomiHub 0.5.7: cập nhật kho. Cờ Short kiểm bằng đúng quy tắc ShortsDetect của YomiHub. ✅
  - Không kiểm được trên máy:
    - IReader: Play Protect chặn cài app.
    - vBook 1.1.54: bắt cập nhật app 1.1.57.
    - LeechText 2.0.0: app tự dừng khi mở, lỗi thiếu lớp Compose của chính app.
- Sửa thêm khi kiểm thử: Dailymotion bị đổi ngôn ngữ thành "Đa Ngôn Ngữ", nên Aniyomi hiện 2 tiện ích Dailymotion. Đã trả về Tiếng Việt theo Excel.

---

# Kiritokmn Extension Repo — v0.0.5 (13/11/2026)

## Tính năng mới
- **Aniyomi / Nekoyomi: mỗi nguồn là một tiện ích (APK) riêng.** Trước đây chỉ có 4 APK gộp (Phim, Phim 18+, Truyện, Truyện 18+) nên trong danh sách Tiện ích mọi nguồn trông giống nhau. Nay có **81 APK** (44 Phim + 37 Truyện tranh). Mỗi APK mang **tên và logo của nguồn**, nên phân biệt được ở cả tab *Tiện ích* lẫn *Nguồn*, và bạn chỉ cần cài nguồn mình dùng.
  - Gói: `eu.kanade.tachiyomi.animeextension.<ngôn ngữ>.kiri<id>` (Phim) / `eu.kanade.tachiyomi.extension.<ngôn ngữ>.kiri<id>` (Truyện).
  - **Source ID giữ nguyên** như 0.0.4. Gỡ 4 APK gộp cũ rồi cài APK mới thì thư viện, lịch sử và vị trí xem tiếp vẫn còn (đã kiểm trên Galaxy Note9).
  - Phiên bản APK theo phiên bản từng nguồn (`14.1xxx` / `1.4.1xxx`), nên sửa nguồn nào thì chỉ nguồn đó báo cập nhật.
- **Rãnh âm thanh riêng cho luồng phát:** nguồn có thể trả hình và tiếng tách rời (`audios`). Aniyomi/Nekoyomi dùng `audioTracks`, Mangayomi/YomiHub dùng `audios`.
- Kiểm thử tự động có thêm bước **tải thử luồng phát** (`run-tests.mjs --stream`): tải vài KB đầu của link phát hoặc segment HLS đầu tiên, thử cả HTTP/2.

## Sửa lỗi
- **NguonC không phát trong Aniyomi (lỗi 403):** CDN segment của NguonC chỉ trả dữ liệu qua **HTTP/2** và từ chối HTTP/1.1, trong khi trình phát mpv của Aniyomi chỉ nói HTTP/1.1. APK nay có **cầu nối HTTP/2 nội bộ** (`127.0.0.1`): mpv gọi cầu nối, cầu nối tải lại bằng OkHttp (HTTP/2) của ứng dụng. Playlist cả phim (khoảng 1500 đoạn, gửi dạng `data:`) cũng được phục vụ đúng. **Kết quả trên điện thoại thật:** phim 1:43:26 phát được, tua được, thoát ra mở lại thì xem tiếp.
- **YouTube quay mãi trong Aniyomi:** client iOS của YouTube chỉ trả luồng hình và luồng tiếng tách rời. Trước đây tiện ích đưa luồng hình không tiếng cho mpv. Nay mỗi chất lượng (1080p, 720p, 480p…) ghép với luồng tiếng AAC tốt nhất, thành rãnh "Âm thanh gốc". **Đã phát được trên điện thoại thật.**
- **Sửa nguồn:**
  - Sohu và Syosetu đạt trọn chuỗi.
  - Mangadm hết báo "đạt nhầm" do link "Skip to content".
  - Wiki Dịch, NetTruyenViet, Weeb Central, Sudugu, Lofter, PO18, Sweetastes, NovelNext, HiHiPhim, HentaiVietsub: sửa bộ chọn, các nguồn này qua thêm bước.
- `lib_generic.js`:
  - Link chương tương đối được tính theo trang hiện tại.
  - Link `?page=2` giữ nguyên đường dẫn trang.
  - Bỏ qua link `#…` và `javascript:`.
  - Thêm `pages_suffix`.

## Phiên bản
- `package.json` 0.0.5.
- Mọi nguồn tăng `version` 1 bậc.
- APK `versionCode = 1000 + version nguồn`.
- Aidoku `BRIDGE_REV 3`, 152 gói dựng lại.

## Kiểm thử
- `run-tests.mjs --stream` trên mạng thật (máy Windows, 13/11/2026 23:19): **66/196** (0.0.4: 60). Phim 5/44, Truyện tranh 21/37, Tiểu thuyết 40/115. Bước tải thử luồng phát đạt với NguonC, HotPhim, XemPhimGi, YouTube, TikTok.
  - Mới đạt: Sohu, Syosetu, Sudugu, Lofter, Shubenshu, Weeb Central.
  - Không đạt lần này do trang lỗi hoặc mạng: PornHub (bị chặn ở VN), PhimNhựa (HTTP 530), Tinh Linh (HTTP 525), ixdzs8, Mê Truyện Chữ.
- `aidoku-sim.mjs --all`: **64/152** (0.0.4: 58). Aidoku: 152/152 gói dựng lại.
- Gradle: **81/81 APK** (44 Phim, 26,6 MB + 37 Truyện, 22,4 MB), đã ký bằng khoá `b92c172d…aa39d` như các bản trước.
- **Điện thoại thật Galaxy Note9** (Android 10). Ảnh và video ở `_work/shots/v005/`:
  - Gỡ 4 APK gộp, cài 81 APK mới ✅.
  - Aniyomi: mỗi tiện ích/nguồn hiện **tên + logo riêng** ✅.
  - NguonC: phát phim 1:43:26, tua, thoát ra mở lại xem tiếp ✅.
  - YouTube: phát được, có rãnh "Âm thanh gốc" ✅.
  - Nekoyomi: nguồn truyện tranh có logo riêng, TruyenQQ đọc 160 trang ✅.

---

# Kiritokmn Extension Repo — v0.0.4 (13/11/2026)

## Tính năng mới
- **Logo cho từng tiện ích (196 nguồn).** Mỗi nguồn có logo 256×256 riêng (`sources/<id>/icon.png`, `repo/icons/<id>.png`). Logo lấy từ chính trang web: apple-touch-icon, `<link rel=icon>`, web manifest, favicon. Trang không có logo, hoặc có logo mặc định trùng với trang khác (biểu tượng của bộ mã CMS, trang lỗi Cloudflare, chữ W của WordPress), được tạo **logo chữ viết tắt** với màu riêng. Góc logo có huy hiệu **▶ Phim / T Truyện tranh / N Tiểu thuyết** và nhãn **18**. Nhờ đó các tiện ích phân biệt được với nhau trên Mangayomi, YomiHub, LNReader, IReader, vBook, LeechText và Aidoku. Trước đây Mangayomi/LNReader lấy favicon qua dịch vụ Google, nên trang chết hiện hình quả địa cầu giống hệt nhau.
  - Aniyomi/Nekoyomi dùng một biểu tượng cho mỗi APK đa nguồn. Đây là giới hạn của ứng dụng; các nguồn bên trong phân biệt bằng tên.
- **YouTube viết lại** theo API InnerTube (API của chính ứng dụng YouTube). Dùng client WEB để tìm kiếm và client iOS để lấy link phát trực tiếp, không cần giải mã chữ ký. Có tab **Shorts**, Âm nhạc, Tin tức, Hoạt hình, Game; dán link YouTube vào ô tìm kiếm cũng mở được video.
- **TikTok và Douyin**:
  - Đã quét bộ *TikTok & Douyin Project* (Evil0ctal/Douyin_TikTok_Download_API).
  - Cả hai tiện ích có ô cài đặt **Máy chủ Douyin_TikTok_Download_API** và **Khoá API**. Khi đặt máy chủ, tiện ích gọi REST API v1 của máy chủ đó (`/{platform}/video`, `/user/posts`, `/hashtag/posts`, `/trending`). Máy chủ tự ký yêu cầu (X-Bogus/a_bogus) bằng nhóm danh tính của nó, nên tiện ích không phải mang thuật toán ký.
  - TikTok khi không có máy chủ: dùng tikwm.com, gồm bảng tin đề xuất theo quốc gia (cài đặt **Khu vực**, mặc định VN), hashtag, tìm kiếm, video của người dùng. Có link HD/SD không logo.
  - Douyin khi không có máy chủ: chỉ có bảng **tìm kiếm nóng** (iesdouyin, không cần chữ ký); bấm vào chủ đề thì mở trên Douyin. **Xem video Douyin trong ứng dụng cần máy chủ**, vì Douyin từ chối khách và mọi API video đều đòi chữ ký.
  - Liên kết video luôn là địa chỉ gốc (`tiktok.com/@user/video/<id>`, `douyin.com/video/<id>`), nên ứng dụng giữ đúng lịch sử xem / Resume A Video.
- **Cài đặt nguồn mở rộng:** mọi mục `config` trong `plugin.json` (ngoài Tên miền) hiện thành ô nhập trong cài đặt nguồn của Mangayomi/YomiHub và của APK Aniyomi/Nekoyomi.
- **Đánh dấu nguồn ngừng hoạt động:** 37 nguồn có tên miền chết, đang rao bán, thành trang cờ bạc hoặc lỗi máy chủ vĩnh viễn. Các nguồn này **vẫn giữ trong kho** nhưng tên có thêm **(Ngừng hoạt động)** và mô tả ghi lý do, áp dụng ở mọi định dạng kể cả tiện ích YomiHub. Danh sách và lý do ở `data/status.json`.
- **README** ghi trạng thái từng nguồn: ✅ / ⛔ / 🛡️ Cloudflare / 🌐 bị chặn ở VN / 🔐 cần đăng nhập / 🔒 chống lấy dữ liệu / 🧩 cần API.
- **Hướng dẫn sửa YomiHub** để nhận Shorts theo cờ của kho (`docs/YOMIHUB_SHORTS_GUIDE.md`). Theo quyết định của chủ dự án, phần này để bản sau.

## Sửa lỗi
- **Kiểm thử báo "đạt" nhầm:** danh sách lấy phải mục menu hoặc thể loại ("Manhwa | Manhua | Manga", "MORE"). `run-tests.mjs` nay đánh trượt khi từ 50% mục trở lên giống menu. Phép kiểm phát hiện **NetTruyenViet**, **TruyenQQ (truyenqq.com.vn)** và **Novelpia**; hai nguồn đầu đã được viết lại bộ chọn.
- **Navy Team Novel:** trước đây lấy cả truyện tranh. Nay dùng mục *Tiểu thuyết*, sửa tên truyện (`h2`) và nội dung chương (`.reader-content`).
- **TruyenC:** mục lục lấy nhầm liên kết menu → chỉ lấy `/chuong-`, đảo thứ tự. **Viblo:** mỗi bài viết là một "chương", đọc được nội dung. **PornHub:** trang video là tập duy nhất, có link phát. **ixdzs8:** chạy lại được.
- **Đổi tên miền:** Wiki Dịch → `wikicv.org`, LuotTruyen → `luottruyen21.com`, PhimTV → `phimtv2.com` (`phimtv.my` bị chặn), XTruyen → `xtruyen.vn`, Xôi Lạc → `xoilacxl.cc`. Tên miền cũ vẫn có trong danh sách chọn.
- **Madara (Đọc Truyện Tranh BL):** khi trang bật "WP Manga Images Protection" (bắt đăng nhập Google), tiện ích báo rõ "cần đăng nhập trong WebView" thay vì trả về 0 ảnh.
- `lib_generic.js`: thêm `ch_from` để lấy mục lục từ API AJAX theo mã trong trang chi tiết (kiểu novelfull/novelnext).

## Tối ưu
- **LNReader/IReader nhỏ đi ~55%:** mã sau khi hạ xuống ES5 được nén lại. Thư mục `repo/lnreader` giảm từ 64 MB xuống 29 MB; tải plugin và cập nhật nhanh hơn.
- Logo lưu dạng PNG bảng màu 128 màu, tổng 2,2 MB cho 196 logo, nhỏ hơn khoảng 4 lần so với PNG RGB.
- Công cụ phát triển: `run-tests.mjs --record/--replay` ghi lại phản hồi HTTP trên mạng thật để sửa bộ chọn ngoại tuyến; `tools/test/one.mjs` chạy từng bước một nguồn; `tools/gen/make_icons.py` dựng logo.

## Phiên bản
- `package.json` 0.0.4 · APK Aniyomi/Nekoyomi `versionCode 4` (`14.4` anime, `1.4.4` manga) · mọi nguồn tăng `version` (có logo mới) · Aidoku `BRIDGE_REV 2` (gói `2xx`).

## Kiểm thử
- `run-tests.mjs` (mạng thật, máy Windows của chủ dự án, 13/11/2026): **60/196** nguồn đi trọn chuỗi; bản 0.0.3 chạy lại cùng ngày được 54. `aidoku-sim.mjs`: 58/152. Aidoku: 152/152 gói dựng thành công.
- **Máy ảo Android (API 37):**
  - Aniyomi: XemPhimGi phát phim, **Resume A Video** phát tiếp đúng mốc 1:34 ✅.
  - Nekoyomi: TruyenQQ đọc chương ✅.
  - Mangayomi: cập nhật tiện ích, cài đặt mới của TikTok, TikTok phát video ✅.
  - LNReader: thêm kho, Navy Team Novel đọc chương ✅.
  - vBook: thêm kho (221 tiện ích, có logo) ✅; app bắt cập nhật lên 1.1.57 mới cho cài tiện ích.
  - Lỗi còn lại, để bản sau: NguonC trả 403 ở luồng phát trong Aniyomi; YouTube trong mpv của Aniyomi quay mãi.
  - Ảnh và video ở `_work/shots/v004/` trên máy của chủ dự án.

---

# Kiritokmn Extension Repo — v0.0.3 (08/11/2026)

## Tính năng mới
- **Aidoku (iOS / iPadOS):** lần đầu có nguồn cho Aidoku, gồm **152 nguồn** (37 truyện tranh + 115 tiểu thuyết). Thêm vào Aidoku bằng đường dẫn `https://raw.githubusercontent.com/kiritokmn1403/Kiritokmn---Extension-Repo/main/repo/aidoku/index.min.json`, hoặc mở liên kết `aidoku://addSourceList?url=…`.
  - Mỗi nguồn là một gói `.aix`: WebAssembly viết bằng Rust (`aidoku/bridge`), bên trong chạy **chung engine JavaScript** với Mangayomi/LNReader/vBook qua JavaScriptCore của iOS. Nhờ vậy sửa nguồn một lần là cả 9 ứng dụng cùng được sửa.
  - Truyện chữ hiển thị bằng trình đọc chữ của Aidoku (Markdown). Ảnh truyện tranh gửi kèm `Referer` của trang chương. Đọc được trang mã hoá GBK (Trung Quốc). Mỗi tab trang chủ của nguồn thành một mục trong Browse. Đổi được tên miền trong cài đặt nguồn.
  - Cần Aidoku 0.8.3 trở lên. Chi tiết: `docs/AIDOKU.md`.
- **Resume A Video (làm lại cho đúng):** Aniyomi, Nekoyomi, Mangayomi và YomiHub tự lưu vị trí xem theo **địa chỉ (URL) của tập phim**. Từ bản này, địa chỉ phim/truyện/tập/chương luôn được ghi theo **tên miền mặc định** của nguồn, dù người dùng chọn tên miền nào trong cài đặt. Vì vậy khi trang đổi tên miền, ứng dụng vẫn nhận ra đúng tập cũ, vẫn **xem tiếp từ chỗ đã thoát** và không mất lịch sử đọc/xem. Áp dụng cho cả 4 APK, Mangayomi/YomiHub, LNReader/IReader và Aidoku.
- **Tăng tốc:** engine giữ lại các trang vừa tải trong 60 giây (tối đa 6 trang). Khi mở một truyện/phim, `detail.js` và `toc.js` dùng chung một lần tải trang chi tiết, nên bớt một lượt mạng mỗi lần mở.
- **Short Video (YomiHub):** ghi thêm cờ `additionalParams: "shorts"` trong `index.json` cho các nguồn có Short Video, để bản YomiHub sau đọc được mà không cần ghi cứng ID tiện ích.

## Sửa lỗi
- **Resume A Video của 0.0.2 không hoạt động:** `engine.js` có đọc vị trí đã lưu (`resumeStorage.get`) nhưng không chỗ nào ghi vào, vì tiện ích không nhận được thông báo từ trình phát. Vì thế mốc `#t=` luôn bằng 0 và nhãn "[Tiếp tục mm:ss]" không bao giờ hiện. Hơn nữa, ExoPlayer/mpv bỏ qua `#t=` trên link HLS. Đã gỡ phần mã này cùng tuỳ chọn `RESUME_VIDEO` (bật/tắt không có tác dụng) và thay bằng cơ chế ở mục *Tính năng mới*.
- **Đổi tên miền làm mất lịch sử:** trước đây đổi tên miền thì ứng dụng tạo tập/chương mới, mất vị trí xem và trạng thái đã đọc. Đã sửa nhờ địa chỉ ổn định.
- `tools/win/publish.ps1`: lời nhắn commit bị ghi cứng nội dung của 0.0.2. Nay đọc từ biến `PUB_MSG`.
- `Output/` còn sót tệp của bản cũ khi phát hành: `make-output.mjs` nay tự xoá các tệp `Kiritokmn-Extension-<phiên bản khác>-*`.

## Phiên bản
- `package.json` 0.0.3 · APK Aniyomi/Nekoyomi `versionCode 3` (`14.3` anime, `1.4.3` manga) · Mangayomi/YomiHub `0.5.x` · LNReader/IReader `1.4.x` · Aidoku `1xx` (= 100 + phiên bản nguồn).

## Kiểm thử
- `run-tests.mjs` (mạng thật, máy chủ dự án): **63/196** nguồn đi trọn chuỗi; bản 0.0.2 là 57.
- `aidoku-sim.mjs` (adapter Aidoku trong ngữ cảnh JS trần giống JavaScriptCore, mạng thật): **61/152** nguồn đạt. Nguồn nào đạt ở `run-tests` thì cũng đạt ở Aidoku.
- `aidoku-test-runner` (WASM + JS + mạng, công cụ chính thức của aidoku-rs): đạt trọn chuỗi với 2 nguồn mẫu (truyện tranh + truyện chữ, có chương GBK) trên máy chủ giả lập. `aidoku verify`: 152/152 gói đạt.
- Galaxy Note9: cài 4 APK 0.0.3 và kiểm tra Nekoyomi, Aniyomi, Mangayomi, YomiHub, LNReader, vBook, LeechText. Ảnh và video ở `_work/shots/v003/`.

---

# Kiritokmn Extension Repo — v0.0.2 (08/11/2026)

## Tính năng mới & Cải tiến trong bản 0.0.2
- **Tích hợp "Resume A Video" cho toàn bộ 44 nguồn Phim & Video**:
  - Ghi nhớ tiến trình và thời gian xem phim (`resumeStorage` thông qua `localStorage` / `SharedPreferences`).
  - Tự động gắn mốc phát Media Fragment (`#t=` hoặc `&t=`) trực tiếp vào URL luồng phát (HLS / MP4), giúp ExoPlayer (Aniyomi / Nekoyomi) và trình phát Mangayomi / YomiHub tự động tiếp tục phát từ chính xác giây người dùng thoát ra trước đó.
  - Hiển thị nhãn trực quan `[Tiếp tục mm:ss]` trên danh sách server/chất lượng video.
  - Bổ sung tùy chọn `RESUME_VIDEO` (Bật/Tắt tiếp tục phát từ vị trí đã thoát) trong cài đặt nguồn tiện ích.
- **Hỗ trợ tính năng "Short Video" chuẩn YomiHub**:
  - Cấu hình 11 nguồn video ngắn dọc 9:16 (YouTube Shorts, TikTok, Douyin, FreeReels, Tik.Porn, FikFap, Kwiky, xFree, FapReel, SexVietTop, PornHub shorties).
  - Bổ sung trường `shorts: true` và `hasShorts: true` vào metadata tiện ích và `repo/index.json`.
  - Bổ sung bộ lọc `SelectFilter` (Chế độ Shorts / Mặc định) trong `getFilterList()` để YomiHub nhận diện và kích hoạt chế độ cuộn dọc 9:16.
- **Nâng cấp phiên bản toàn hệ thống**:
  - `package.json` lên `0.0.2`.
  - Bộ 4 APK Aniyomi/Nekoyomi lên `versionCode = 2`, `versionName = 14.2` (anime) và `1.4.2` (manga).
  - Tiện ích Mangayomi/YomiHub lên `0.4.x`, LNReader/IReader lên `1.3.x`.
- **Tối ưu hóa hiệu năng & Dung lượng**:
  - Tinh gọn mã nguồn trung gian, loại trừ thư viện mã hóa `crypto-js` dư thừa đối với các nguồn không cần thiết.
  - Đóng gói toàn bộ các file cài đặt vào thư mục `Output/` và cập nhật danh sách link tải Releases trên `README.md`.
- **Kiểm thử thiết bị thực tế**:
  - Cài đặt và kiểm thử trực tiếp trên điện thoại Samsung Galaxy Note9 (SM-N960N).
  - Kiểm thử giao diện và tương thích trên các ứng dụng: Aniyomi, Nekoyomi, Mangayomi, YomiHub, LNReader, vBook, LeechText.
  - Chụp ảnh màn hình và quay video toàn bộ quá trình kiểm thử lưu tại `_work/shots/`.

---

# Kiritokmn Extension Repo — v0.0.1 (04/11/2026)

Bản đầu tiên: dựng lại toàn bộ repo (trước đó chỉ có README/LICENSE).


## Cập nhật 06/11/2026 — nhận 29 tiện ích website từ YomiHub 0.5.3
- Thêm thư mục `sources-yomihub/` (mã nguồn tiện ích YomiHub định dạng Mangayomi JS + `_common.js` + `meta.json`) và đầu ra `repo/yomihub/<tên>.js` (tự chứa).
- `repo/index.json` có thêm 29 tiện ích (Hako, Sonako, AnimeVN, AVSub, RoPhim, HotPhim, Anime47, VTVgo, YouTube, Pornhub 18+, FikFap 18+, HihiSex 18+, Tik.Porn 18+, Kwiky 18+, xFree 18+, FapReel 18+, SexVietTop 18+, HayChill, XemPhimGi, NextPhim, Vfilm, CBHentai 18+, Dâm Cô Nương 18+, SayHentai 18+, Xôi Lạc TV, Phimmoi, MotPhim, HiHiPhim, PhimMoiHD), **giữ nguyên id** 920260001… của bản tích hợp cũ → bản đã cài trong YomiHub nhận cập nhật từ kho (phiên bản 0.5.3).
- 20 mục Mangayomi chuyển đổi từ vBook trùng trang web được bỏ khỏi `index.json` (vẫn còn ở định dạng vBook / LNReader / Aniyomi).
- Công cụ: `tools/build/yomihub-sources.mjs` (chạy tự động cuối `build-all.mjs`); README có bảng "Tiện ích YomiHub".

## Tính năng mới
- **Một kho, một thư mục gốc cho 8 ứng dụng**: Aniyomi, Nekoyomi, Mangayomi, YomiHub, LNReader, IReader, vBook, LeechText (`repo/`).
- **196 nguồn** từ sheet *Extension Repo Main*: 44 Phim & Video, 36 Truyện tranh, 116 Tiểu thuyết; gắn cờ 18+ (22 nguồn) theo chuẩn từng ứng dụng.
- **APK đa nguồn cho Aniyomi/Nekoyomi**: *Kiritokmn Phim*, *Kiritokmn Phim 18+*, *Kiritokmn Truyện*, *Kiritokmn Truyện 18+* (thay vì hàng trăm APK riêng lẻ → nhẹ, cập nhật một lần).
- **Đổi tên miền** ngay trong cài đặt nguồn (Aniyomi, Nekoyomi, Mangayomi, YomiHub, vBook).
- Bộ chuyển đổi tự động vBook → Mangayomi / LNReader / IReader / Rhino-APK; bộ kiểm thử trực tiếp và offline.

## Cập nhật trong ngày 04/11/2026 (tối) — sửa nguồn dính Cloudflare
- Viết lại selector cho 9 nguồn dính Cloudflare (101kks, czbooks, uukanshu, luvevaland, mattreadingtranslations, ciyuanji, novelfull.net, tik.porn 18+, xfree 18+) — phiên bản nguồn 2.
- Mangayomi/YomiHub: đọc đúng trang mã GBK (69shuba).
- Báo lỗi rõ ràng khi gặp Cloudflare: "CLOUDFLARE: … mở nguồn bằng WebView".
- 5 nguồn cần người dùng tự xác minh Cloudflare trong WebView: 101minc, hhtqhay.vip, sonako, cbhentai, myreadingmanga.

## Cài đặt
| Ứng dụng | Đường dẫn repo |
|---|---|
| Aniyomi / Nekoyomi | `https://raw.githubusercontent.com/kiritokmn1403/Kiritokmn---Extension-Repo/main/repo/index.min.json` |
| Mangayomi / YomiHub | `https://raw.githubusercontent.com/kiritokmn1403/Kiritokmn---Extension-Repo/main/repo/index.json` |
| LNReader / IReader | `https://raw.githubusercontent.com/kiritokmn1403/Kiritokmn---Extension-Repo/main/repo/plugins.min.json` |
| vBook / LeechText | `https://raw.githubusercontent.com/kiritokmn1403/Kiritokmn---Extension-Repo/main/repo/plugin.json` |

## Lưu ý
- Trạng thái từng nguồn: xem bảng trong README. Nguồn không truy cập được thường do đổi tên miền → đổi trong cài đặt nguồn.
- Aidoku (iOS) chưa có nguồn trong bản này.
