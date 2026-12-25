load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');
// Trình phát v*.streamvsmov.com/video/<mã>: xem PUB.track
function execute(data) { return PUB.track(data) || X.track(data); }
