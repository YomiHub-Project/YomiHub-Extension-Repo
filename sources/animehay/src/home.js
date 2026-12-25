load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute() { return Response.success(TABS.map(function (t) { return { title: t[0], input: t[1], script: 'browse.js' }; })); }
