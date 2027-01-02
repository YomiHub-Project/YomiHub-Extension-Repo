var BASE_URL = "https://jellycomics.online";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
  "tabs": {
    "Xem nhiều": "/manga/[page/{p}/]?m_orderby=views",
    "Mới cập nhật": "/manga/[page/{p}/]?m_orderby=latest",
    "Đánh giá cao": "/manga/[page/{p}/]?m_orderby=rating",
    "Truyện mới": "/manga/[page/{p}/]?m_orderby=new-manga"
  },
  "search": "/[page/{p}/]?s={q}&post_type=wp-manga",
  "item": ".comic-list-item",
  "title": "h3.comic-block-title || a.comic-block-link@title || img@alt",
  "link": "a.comic-block-link@href || a@href",
  "cover": "img.koi-img@img || img@img",
  "s_item": ".search-item, .c-tabs-item__content",
  "s_title": ".search-post-title h3 a || .post-title h3 a || a@title || img@alt",
  "s_link": ".search-post-title h3 a@href || .search-thumb a@href || a@href",
  "s_cover": ".search-thumb img@img || img@img",
  "next": "a.next.page-numbers, a[rel=next], .nav-previous a",
  "d_title": "h2.comic-title || h1.comic-title || .post-title h1 || meta[property=og:title]@content",
  "d_cover": ".xbato-manga-cover img@img || .summary_image img@img || meta[property=og:image]@content",
  "d_author": ".comic-desc-list li:has(strong:contains(Tác giả)) || .author-content a",
  "d_genres": ".comic-desc-list a[href*='/the-loai/'], .genres-content a",
  "d_desc": ".description-summary .summary__content@html || .summary__content@html || meta[name=description]@content",
  "ch_list": ".chapter-list .chapter-item a.chapter-link, li.wp-manga-chapter a",
  "ch_reverse": true,
  "pages": ".reading-content img.manga-page, .page-break img, .reading-content img:not([src*='HEADER.webp']):not([src*='FOOTER.webp'])",
  "genre": "a[href*='/the-loai/']"
};
function jcInstallGuard() {
  if (typeof C === 'undefined' || !C || C._jcGuarded) return;
  C._jcGuarded = true;
  var origCheck = C.check;
  C.check = function (r, url) {
    if (r && r.status >= 520 && r.status <= 526) {
      var origin = String(url || BASE_URL).split('/').slice(0, 3).join('/');
      if (r.status === 522) {
        throw new Error('MÁY CHỦ: Máy chủ gốc của Jelly Comics (' + origin + ') không phản hồi (Cloudflare HTTP 522: Connection timed out). Thử lại sau.');
      }
      throw new Error('MÁY CHỦ: Không kết nối được tới máy chủ gốc của Jelly Comics (' + origin + ', Cloudflare HTTP ' + r.status + '). Thử lại sau.');
    }
    return origCheck.call(C, r, url);
  };
}
