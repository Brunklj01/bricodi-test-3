/* ============================================================
   BRICODI — animations.js
   Revelação ao scroll (IntersectionObserver), acordeão de FAQ
   e parallax subtil na imagem de destaque. Tudo respeita
   prefers-reduced-motion.
   ============================================================ */

(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /**
   * Revela elementos marcados com [data-reveal] quando entram
   * no viewport, com um pequeno atraso escalonado por secção.
   */
  function initScrollReveal() {
    var items = document.querySelectorAll("[data-reveal]");
    if (!items.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (item) { item.classList.add("is-visible"); });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -60px 0px" }
    );

    items.forEach(function (item, index) {
      item.style.transitionDelay = prefersReducedMotion
        ? "0ms"
        : (index % 4) * 70 + "ms";
      observer.observe(item);
    });
  }

  /**
   * Acordeão simples e acessível para a secção de FAQ.
   */
  function initFaqAccordion() {
    var questions = document.querySelectorAll(".faq-question");
    if (!questions.length) return;

    questions.forEach(function (question) {
      question.addEventListener("click", function () {
        var expanded = question.getAttribute("aria-expanded") === "true";
        var answer = document.getElementById(
          question.getAttribute("aria-controls")
        );

        questions.forEach(function (otherQuestion) {
          if (otherQuestion !== question) {
            otherQuestion.setAttribute("aria-expanded", "false");
            var otherAnswer = document.getElementById(
              otherQuestion.getAttribute("aria-controls")
            );
            if (otherAnswer) otherAnswer.style.maxHeight = null;
          }
        });

        question.setAttribute("aria-expanded", String(!expanded));
        if (answer) {
          answer.style.maxHeight = expanded ? null : answer.scrollHeight + "px";
        }
      });
    });
  }

  /**
   * Parallax muito subtil na imagem do hero — desloca a imagem
   * a uma fração da velocidade do scroll para dar profundidade
   * sem distrair.
   */
  function initHeroParallax() {
    if (prefersReducedMotion) return;
    var media = document.querySelector(".hero-media img");
    if (!media) return;

    var ticking = false;

    function update() {
      var offset = Math.min(window.scrollY, 600) * 0.08;
      media.style.transform = "scale(1.02) translateY(" + offset + "px)";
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
    initScrollReveal();
    initFaqAccordion();
    initHeroParallax();
  });
})();
