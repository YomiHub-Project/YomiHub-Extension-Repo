load('config.js');

function execute() {
    return Response.success([
        {
            title: 'Trending',
            input: BASE_URL + '/trending',
            script: 'gen.js'
        },
        {
            title: 'Truyện vừa cập nhật',
            input: BASE_URL + '/truyen-cap-nhat',
            script: 'gen.js'
        },
        {
            title: 'Mới đăng',
            input: BASE_URL + '/truyen-moi',
            script: 'gen.js'
        },
        {
            title: 'Xem nhiều',
            input: BASE_URL + '/doc-nhieu',
            script: 'gen.js'
        },
        {
            title: 'Truyện hay',
            input: BASE_URL + '/truyen-hay',
            script: 'gen.js'
        },
        {
            title: 'A-Z',
            input: BASE_URL + '/a-z',
            script: 'gen.js'
        }
    ]);
}
