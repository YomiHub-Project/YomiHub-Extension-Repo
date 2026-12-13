function getToken() {
    let response = fetch("https://www.po18.tw");
    if (response && response.ok) {
        let html = response.text() || "";
        if (html.indexOf("popo_repair") >= 0) {
            throw new Error("ĐĂNG NHẬP: trang www.po18.tw đang tạm ngưng bảo trì hệ thống (POPO).");
        }
        let doc = Html.parse(html, "https://www.po18.tw");
        let el = doc.select("#header-search-form input").first();
        return el ? el.attr("value") : "";
    }
    return null;
}
