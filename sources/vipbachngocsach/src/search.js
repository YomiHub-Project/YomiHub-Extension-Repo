load("config.js");

function execute(key, page) {
    var q = encodeURIComponent(String(key || "").trim());
    var url = BASE_URL + "/tim-kiem?search=" + q;
    return fetchBookList(url, page);
}
