// 0.1.6.1: the vBook app reads every entry of detail().genres as an object { title, input, script }. A plain string
// stops the whole page ("Value … at 0 of type java.lang.String cannot be converted to JSONObject"). Our own engine
// accepts both, so many sources return strings; only the packed copy of detail.js for vBook is changed here.
const HELPER = `
function VB_genres(l) {
  var out = [], i, g, t;
  if (!l || typeof l === 'string' || !(l.length > 0)) return out;
  for (i = 0; i < l.length; i++) {
    g = l[i];
    if (!g) continue;
    if (typeof g === 'object' && g.title) { out.push(g); continue; }
    t = String(typeof g === 'object' ? (g.name || g.label || '') : g).replace(/\\s+/g, ' ').trim();
    if (t) out.push({ title: t, input: t, script: 'search.js' });
  }
  return out;
}
function VB_detail(d, next) {
  if (d && typeof d === 'object' && d.genres !== undefined) d.genres = VB_genres(d.genres);
  if (VB_VIDEO && d && typeof d === 'object') { d.type = 'video'; d.format = d.format || 'series'; }
  return next === undefined ? Response.success(d) : Response.success(d, next);
}
`;
// Same version: without type 'video' in detail() vBook opens every film in its text reader (seen on a real phone, vBook 1.1.57).
export function vbookDetail(code, video) {
  const out = String(code).replace(/\bResponse\.success\(/g, 'VB_detail(').replace(/\bres\.data\.genres = (.*);[ \t]*$/gm, 'res.data.genres = VB_genres($1);');
  return out === code ? code : out.replace(/\s*$/, '\n') + `var VB_VIDEO = ${!!video};` + HELPER;
}
// X.detail of lib_generic.js answers for the film sources whose detail.js only calls the library.
export function vbookLib(name, code, video) {
  if (video && name === 'lib_public.js') return one(code, /Response\.success\(all\)/g, 'Response.success(all[0])');
  if (!video || name !== 'lib_generic.js') return code;
  let n = 0;
  const out = code.replace(/genres: (?:genres|\[\]),\s*host: BASE_URL/g, m => { n++; return m + ", type: 'video', format: 'series'"; });
  if (n !== 2) throw new Error('lib_generic.js: X.detail changed, update vbookLib (' + n + ')');
  return out;
}
// track() of the other apps may answer a list (one entry per quality); vBook takes a single stream: the first, best one.
export function vbookTrack(code) {
  return code.replace(/Response\.success\((?:tracks\.length === 1 \? tracks\[0\] : tracks|tracks)\)/g, 'Response.success(tracks[0])');
}
function one(code, re, to) {
  if ((code.match(re) || []).length !== 1) throw new Error('lib_public.js: biliTrack changed, update vbookLib');
  return code.replace(re, to);
}
