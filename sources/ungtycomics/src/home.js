function execute() {
    return Response.success([
        {
            "input": "/truyen-tranh",
            "title": "Truyện Mới",
            "script": "gen.js"
        },
        {
            "input": "/truyen-hot",
            "title": "Truyện Hot",
            "script": "gen.js"
        },
        {
            "input": "/tim-truyen/yaoi-bl",
            "title": "Đam Mỹ",
            "script": "gen.js"
        },
        {
            "input": "/tim-truyen/manhwa",
            "title": "Manhwa",
            "script": "gen.js"
        }
    ]);
}
