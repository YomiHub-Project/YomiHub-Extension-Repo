var BASE_URL = "https://fapreel.com";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}
var G = {
  "tabs": {
    "Shorts": "/",
    "Reels": "/reels[?page={p}]",
    "Blowjob": "/reels/blowjob[?page={p}]",
    "MILF": "/reels/milf[?page={p}]",
    "POV": "/reels/pov[?page={p}]",
    "Teen 18+": "/reels/teen-18[?page={p}]"
  },
  "search": "/reels/{q}",
  "item": "article.reel",
  "link": ":self@data-src",
  "title": "a.reel-name || a.reel-topniche || :self@id",
  "cover": "img.reel-poster@src",
  "single": "Play Reel"
};
