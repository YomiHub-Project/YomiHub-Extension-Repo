load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute() {
  return Response.success([
    { title: 'All Novels', input: '/novels/', script: 'browse.js' },
    { title: 'Complete', input: 'status:complete', script: 'browse.js' },
    { title: 'Ongoing', input: 'status:ongoing', script: 'browse.js' },
    { title: 'Hiatus', input: 'status:hiatus', script: 'browse.js' },
    { title: 'Dropped', input: 'status:dropped', script: 'browse.js' }
  ]);
}
