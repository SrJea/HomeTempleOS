// Language selector of the web wiki: send each language link to the same page
// of the other language (/wiki/Page.html <-> /en/wiki/Page.html).
(function () {
  var m = location.pathname.match(/^(.*?)(\/en)?\/wiki\/(.*)$/);
  if (!m) return;
  var root = m[1], page = m[3];
  document.querySelectorAll("a.md-select__link[hreflang]").forEach(function (a) {
    a.href = root + (a.hreflang === "en" ? "/en" : "") + "/wiki/" + page + location.hash;
  });
})();
