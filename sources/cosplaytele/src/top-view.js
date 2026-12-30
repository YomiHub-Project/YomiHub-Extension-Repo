load('config.js');

function execute(url, page) {
    // mark params as used to satisfy linters
    if (url || page) {}

    // Top view is a single, non-paginated section on home page
    var response = fetch(BASE_URL + '/', { method: 'GET' });
    if (!response.ok) return Response.error('Failed to load top view');

    var doc = response.html();
    var data = [];

    // Avoid unsupported Jsoup :matchesOwn() — locate the "Popular Cosplay" section container via JS text match
    var slider = null;
    var titles = doc.select('div.section-title-container');
    for (var i = 0; i < titles.size(); i++) {
        var t = String(titles.get(i).text() || '').replace(/\s+/g, ' ').trim();
        if (/popular\s+cosplay/i.test(t)) {
            var nextEl = titles.get(i).nextElementSibling ? titles.get(i).nextElementSibling() : null;
            if (nextEl && nextEl.hasClass && nextEl.hasClass('slider')) {
                slider = nextEl;
                break;
            }
        }
    }

    // Fallback: any slider block that contains .col.post-item
    if (!slider) {
        var sliders = doc.select('div.slider');
        for (var j = 0; j < sliders.size(); j++) {
            if (sliders.get(j).select('.col.post-item').size() > 0) {
                slider = sliders.get(j);
                break;
            }
        }
    }

    if (slider) {
        var items = slider.select('.col.post-item');
        for (var k = 0; k < items.size(); k++) {
            var e = items.get(k);
            var a = e.select('.post-title a').first();
            if (!a) a = e.select('.box-image a').first();
            if (!a) continue;
            var name = String(a.text() || '').trim();
            var link = String(a.attr('href') || '').trim();
            if (!name || !link) continue;
            if (link.indexOf(BASE_URL) === 0) link = link.slice(BASE_URL.length);
            var img = e.select('.box-image img').first();
            var cover = img ? String(img.attr('data-src') || img.attr('data-original') || img.attr('src') || '').trim() : '';
            data.push({ name: name, link: link, cover: cover });
        }
    }

    if (data.length === 0) return Response.error('No items found in top view');

    // No pagination for top view
    return Response.success(data);
}
