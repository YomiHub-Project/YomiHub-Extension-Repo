load("config.js");

function execute(url) {
    let m = String(url || "").match(/\/read\/(\d+)/);
    if (m) {
        let raw = httpGet(absoluteUrl("/api/v1/chapters/" + m[1]), {
            headers: { 'Accept': 'application/json' }
        });
        if (raw) {
            if (raw.status === 403 || raw.status === 401) {
                let txt = '';
                try { txt = String(raw.text() || ''); } catch (e) {}
                if (/READER_TICKET_REQUIRED/i.test(txt)) {
                    return Response.error("BẢO VỆ: alicesw.com trả HTTP 403 (READER_TICKET_REQUIRED — yêu cầu mở trang bằng trình duyệt). Đọc chương trong WebView.");
                }
                return Response.error("BẢO VỆ: alicesw.com trả HTTP " + raw.status + " khi tải chương. Đọc hoặc đăng nhập trong WebView.");
            }
            if (raw.ok) {
                let res = null;
                try { res = raw.json(); } catch (e) {}
                if (res && res.data) {
                    if (res.data.content) {
                        return Response.success(String(res.data.content).replace(/&nbsp;/g, ""));
                    }
                    if (res.data.can_read === false) {
                        return Response.error("Chương này yêu cầu mở khoá hoặc đăng nhập trên alicesw.com.");
                    }
                }
            }
        }
    }

    let response = httpGet(absoluteUrl(url));
    if (response && response.ok) {
        let doc = response.html();
        if (doc) {
            let content = doc.select("[class*=ChapterContent_content], div.read-content").first();
            if (content && content.html()) {
                return Response.success(content.html().replace(/&nbsp;/g, ""));
            }
        }
    }
    return Response.error("BẢO VỆ: không đọc được nội dung chương công khai từ alicesw.com (có thể cần WebView / READER_TICKET_REQUIRED).");
}
