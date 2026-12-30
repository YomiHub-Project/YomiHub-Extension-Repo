load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute() { return RP_NET ? X.genre() : Response.success([]); }
