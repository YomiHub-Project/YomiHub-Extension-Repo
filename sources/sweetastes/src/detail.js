load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
    var doc = C.html(url, G.req);
    var genres = G.d_genres ? doc.select(G.d_genres).map(function (a) { return { title: a.text(), input: C.fix(a.attr('href')), script: 'search.js' }; }) : [];
    var status = X.pick(doc, G.d_status);
    var author = X.pick(doc, G.d_author).replace(/^作者[：:]\s*/, '').trim();
    return Response.success({
        name: X.pick(doc, G.d_title || 'h1'),
        cover: C.fix(X.pick(doc, G.d_cover || 'meta[property=og:image]@content')),
        author: author,
        description: X.pick(doc, G.d_desc || 'meta[name=description]@content'),
        detail: status ? 'Tình trạng: ' + status : '',
        ongoing: C.ongoing(status),
        genres: genres,
        host: BASE_URL
    });
}
