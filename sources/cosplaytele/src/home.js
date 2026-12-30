load('config.js');

function execute() {
  return Response.success([
    {
      title: "Latest",
      input: "/",
      script: "gen.js",
    },
    {
      input: "/24-hours",
      title: "Popular Cosplay",
      script: "top-view.js",
    },
    {
      input: "/category/cosplay-ero/",
      title: "Cosplay Ero",
      script: "gen.js",
    },
  ]);
}
