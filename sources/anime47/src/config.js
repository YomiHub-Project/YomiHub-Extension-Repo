var BASE_URL = "https://anime47.best";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && String(DOMAIN_CUSTOM).trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN && String(DOMAIN).trim()) {
    BASE_URL = String(DOMAIN).trim().replace(/\/+$/, "");
  }
} catch (e) {}
// Avoid `var API_URL`: vBook runtime (__vbConsts) injects `const API_URL` from plugin.json config,
// and redeclaring it with `var` throws `SyntaxError: invalid redefinition of lexical identifier`.
var API_BASE = "https://animevui.com/api";
try {
  if (typeof API_URL !== 'undefined' && API_URL && String(API_URL).trim()) {
    API_BASE = String(API_URL).trim().replace(/\/+$/, "");
  } else if (typeof API_URL_CFG !== 'undefined' && API_URL_CFG && String(API_URL_CFG).trim()) {
    API_BASE = String(API_URL_CFG).trim().replace(/\/+$/, "");
  }
} catch (e) {}

// 0.1.4: trang giữ phiên đăng nhập trong localStorage. Người dùng tự đăng nhập ở WebView của app; đoạn dưới chạy trên chính
// trang đó, đổi refresh_token lấy access token đúng như trang làm. Token chỉ nằm trong bộ nhớ và chỉ gửi tới animevui.com.
var A47_JS = "var S=sessionStorage,L=localStorage,at=S.getItem('access_token'),ex=parseInt(S.getItem('token_expires_at')||'0');" +
  "if(at&&ex>Date.now()+60000){done(JSON.stringify({t:at,e:ex}));return;}" +
  "var rt=L.getItem('refresh_token');if(!rt){done('NOLOGIN');return;}" +
  "fetch('https://animevui.com/api/auth/refresh-token',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({refresh_token:rt})})" +
  ".then(function(r){return r.json()}).then(function(j){var d=j&&j.data!==undefined?j.data:j,t=d&&(d.access_token||d.accessToken||d.token),n=d&&(d.refresh_token||d.refreshToken),e=Date.now()+((d&&(d.expires_in||d.expiresIn))||900)*1000;" +
  "if(n)L.setItem('refresh_token',n);if(!t){done('NOLOGIN');return;}S.setItem('access_token',t);S.setItem('token_expires_at',''+e);done(JSON.stringify({t:t,e:e}))}).catch(function(){done('ERR')});";
function siteToken() {
  var G = typeof globalThis !== 'undefined' ? globalThis : (typeof __G !== 'undefined' ? __G : {});
  var c = G.__a47;
  if (c && c.e > Date.now() + 30000) return c.t;
  var o = {};
  try { o = JSON.parse(fetch(BASE_URL + '/robots.txt', { webEval: A47_JS }).text()); } catch (e) {}
  // chưa đăng nhập: một phút sau mới hỏi lại
  G.__a47 = o.t ? { t: o.t, e: o.e } : { t: '', e: Date.now() + 90000 };
  return G.__a47.t;
}

function requestApiJson(endpoint, opt) {
  opt = opt || {};
  var url = (/^https?:\/\//i.test(endpoint)) ? endpoint : (API_BASE + endpoint);
  var headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': BASE_URL + '/'
  };
  var res = fetch(url, { method: opt.method || 'GET', headers: headers });
  if (res && res.status === 401 && /^https:\/\/animevui\.com\//.test(url)) {
    var token = siteToken();
    if (token) { headers.Authorization = 'Bearer ' + token; res = fetch(url, { method: opt.method || 'GET', headers: headers }); }
  }

  if (!res) {
    throw new Error('Không nhận được phản hồi từ máy chủ Anime47.');
  }

  var text = res.text() || '';
  if (/<!DOCTYPE|<html|<head|<body/i.test(text)) {
    throw new Error('Máy chủ Anime47 trả về HTML (' + res.status + ') thay vì dữ liệu JSON. Vui lòng kiểm tra lại URL API trong Cài đặt hoặc mở WebView để đăng nhập.');
  }

  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error('Lỗi phân tích JSON từ Anime47: ' + e.message);
  }
}

// Danh sách tập của phim (cần đăng nhập): [{ id, no, title }], mỗi số tập một mục
function siteEpisodes(id) {
  var d = {};
  try { d = requestApiJson('/anime/' + id + '/episodes'); } catch (e) { return []; }
  var root = d.data && !Array.isArray(d.data) ? d.data : d, teams = root.teams || [{ groups: root.groups || [] }], out = [], seen = {};
  for (var t = 0; t < teams.length; t++) {
    var gs = teams[t].groups || [];
    for (var g = 0; g < gs.length; g++) {
      var es = gs[g].episodes || [];
      for (var i = 0; i < es.length; i++) {
        var no = parseFloat(es[i].number || es[i].sort_number);
        if (!es[i].id || isNaN(no) || seen[no]) continue;
        seen[no] = 1;
        out.push({ id: es[i].id, no: no, title: es[i].title });
      }
    }
  }
  out.sort(function (a, b) { return a.no - b.no; });
  return out;
}
