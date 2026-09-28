// Jellyfin Wiki — navegación SPA
(function () {
  "use strict";

  var pages = {};
  var links = [];
  var current = null;

  function init() {
    // Recoger todas las páginas
    document.querySelectorAll(".wiki-page").forEach(function (el) {
      pages[el.id] = el;
    });
    // Recoger todos los links del sidebar
    links = Array.from(document.querySelectorAll(".sidebar-link[data-page]"));

    // Evento en todos los links con data-page
    links.forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        showPage(this.dataset.page);
      });
    });

    // También cualquier <a data-page="..."> en el contenido
    document.addEventListener("click", function (e) {
      var t = e.target.closest("a[data-page]");
      if (t) {
        e.preventDefault();
        showPage(t.dataset.page);
      }
    });

    // Leer hash inicial
    var hash = location.hash.replace("#", "") || "intro";
    showPage(hash, true);
  }

  window.showPage = function (id, noScroll) {
    if (!pages[id]) return;
    if (current === id) return;

    // Ocultar todos
    Object.values(pages).forEach(function (el) {
      el.style.display = "none";
    });

    // Mostrar la página pedida
    pages[id].style.display = "block";
    current = id;

    // Actualizar sidebar
    links.forEach(function (a) {
      if (a.dataset.page === id) {
        a.classList.add("active");
      } else {
        a.classList.remove("active");
      }
    });

    // Hash en la URL
    history.replaceState(null, "", "#" + id);

    // Scroll arriba (salvo carga inicial)
    if (!noScroll) window.scrollTo(0, 0);
  };

  function toggleAcc(head) {
    var body = head.nextElementSibling;
    var arrow = head.querySelector(".acc-arrow");
    var open = body.classList.contains("open");
    body.classList.toggle("open", !open);
    arrow.classList.toggle("open", !open);
  }

  // Exponer toggleAcc globalmente
  window.toggleAcc = toggleAcc;

  document.addEventListener("DOMContentLoaded", init);
})();
