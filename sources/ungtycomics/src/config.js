var BASE_URL = "https://ungtycomics.net";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
if (typeof host !== "undefined" && host && /^https?:\/\//i.test(host)) {
    BASE_URL = String(host).replace(/\/+$/, "");
}
