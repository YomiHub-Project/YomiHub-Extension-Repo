load('config.js');
load('lib_shortvideo.js');
load('svx.js');
function execute(url) {
  var out = [], why = null;
  try {
    if (SV.server()) out = SV.dtkStreams(SV.dtk('tiktok/video', { url: url }).data);
    else out = SV.twStreams(SV.twVideo(url, true));
  } catch (e) {
    why = e;
    // 0.1.8: bản miễn phí của tikwm.com cho 1 yêu cầu/giây; vừa chạm giới hạn này thì chờ rồi hỏi lại đúng một lần
    if (SV.server() || e.svCode === 'LIMIT' && !/HTTP 429/.test(e.message)) {
      if (!SV.server()) SV.nap(1500);
      try { out = SV.twStreams(SV.twVideo(url, true)); } catch (e2) { out = []; if (!SV.server()) why = e2; }
    }
  }
  // 0.1.8: nói đúng lý do thay vì luôn báo "không tìm thấy luồng"
  if (!out.length) return Response.error(why && why.message ? why.message : 'Bài này không có video (có thể là bài ảnh) hoặc đã bị gỡ');
  return Response.success(out);
}
