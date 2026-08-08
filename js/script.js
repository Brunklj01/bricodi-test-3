/* ============================================================
   BRICODI — script.js
   Inicializações partilhadas por todas as páginas: cabeçalho
   com comportamento ao scroll e ano atual no rodapé.
   ============================================================ */

(function () {
  "use strict";

  /**
   * Atualiza o ano no rodapé automaticamente.
   */
  function setCurrentYear() {
    var yearEl = document.querySelector("[data-current-year]");
    if (yearEl) {
      yearEl.textContent = new Date().getFullYear();
    }
  }

  /**
   * Dá sombra ao cabeçalho depois de um pequeno scroll e
   * esconde-o suavemente ao descer, mostrando-o ao subir —
   * mantém mais campo de visão em ecrãs pequenos sem esconder
   * a navegação quando o utilizador precisa dela.
   */
  function initHeaderScroll() {
    var header = document.querySelector(".site-header");
    if (!header) return;

    var lastScrollY = window.scrollY;
    var ticking = false;
    var threshold = 120;

    function update() {
      var currentY = window.scrollY;

      header.classList.toggle("is-scrolled", currentY > 12);

      if (currentY > threshold && currentY > lastScrollY) {
        header.classList.add("is-hidden");
      } else {
        header.classList.remove("is-hidden");
      }

      lastScrollY = currentY;
      ticking = false;
    }

    window.addEventListener("scroll", function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    setCurrentYear();
    initHeaderScroll();
  });
})();
