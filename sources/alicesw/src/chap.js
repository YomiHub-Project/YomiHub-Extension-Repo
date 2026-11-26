load("config.js");

function execute(url) {
    let m = String(url || "").match(/\/read\/(\d+)/);
    if (m) {
        let res = fetchJson("/api/v1/chapters/" + m[1]);
        if (res && res.data) {
            if (res.data.content) {
                return Response.success(String(res.data.content).replace(/&nbsp;/g, ""));
            }
            if (res.data.can_read === false) {
                return Response.error("Chương này yêu cầu mở khoá hoặc đăng nhập trên alicesw.com.");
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
    return null;
}
