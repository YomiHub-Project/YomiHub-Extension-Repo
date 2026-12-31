load("config.js");

function execute() {
    return Response.success([
        { title: "Truyện hot", input: BASE_URL + "/truyen-hot", script: "source.js" },
        { title: "Mới nhất", input: BASE_URL + "/truyen-moi-nhat", script: "source.js" },
        { title: "Ngọc phiếu (tuần)", input: BASE_URL + "/top-ngoc-phieu", script: "source.js" },
        { title: "Thịnh hành tuần", input: BASE_URL + "/thinh-hanh-tuan", script: "source.js" },
        { title: "Yêu thích tháng", input: BASE_URL + "/yeu-thich-thang", script: "source.js" },
        { title: "Hoàn thành", input: BASE_URL + "/truyen-hoan-thanh", script: "source.js" },
        { title: "Độc quyền", input: BASE_URL + "/doc-quyen", script: "source.js" }
    ]);
}
