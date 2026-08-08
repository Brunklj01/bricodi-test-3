/* ============================================================
   BRICODI — menu.js
   Controla a abertura/fecho do menu de navegação em ecrãs
   pequenos, incluindo acessibilidade por teclado.
   ============================================================ */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var toggle = document.querySelector(".menu-toggle");
    var nav = document.querySelector(".main-nav");

    if (!toggle || !nav) return;

    function closeMenu() {
      toggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
      document.body.style.overflow = "";
    }

    function openMenu() {
      toggle.setAttribute("aria-expanded", "true");
      nav.classList.add("is-open");
      document.body.style.overflow = "hidden";
    }

    toggle.addEventListener("click", function () {
      var isOpen = toggle.getAttribute("aria-expanded") === "true";
      isOpen ? closeMenu() : openMenu();
    });

    // Fecha o menu ao escolher um link (navegação para outra página).
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    // Fecha o menu com a tecla Escape, devolvendo o foco ao botão.
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        closeMenu();
        toggle.focus();
      }
    });

    // Se o ecrã crescer para desktop com o menu aberto, repõe o estado.
    window.addEventListener("resize", function () {
      if (window.innerWidth > 720) closeMenu();
    });
  });
})();
