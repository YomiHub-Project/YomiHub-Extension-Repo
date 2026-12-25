load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute() {
  return Response.success([
    { title: 'Truyện ma', input: '/tim-truyen-ma[?page={p}]', script: 'browse.js' },
    { title: 'Truyện 18+', input: '/tim-truyen-18[?page={p}]', script: 'browse.js' },
    { title: 'Truyện cười', input: '/tim-truyen-cuoi[?page={p}]', script: 'browse.js' },
    { title: 'Chưa phân loại', input: '/tim-truyen-chua-phan-loai[?page={p}]', script: 'browse.js' }
  ]);
}
