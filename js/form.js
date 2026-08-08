/* ============================================================
   BRICODI — form.js
   Validação client-side e submissão dos formulários de
   Contacto e Pedir Orçamento, incluindo pré-visualização de
   fotografias carregadas. Sem dependências externas.
   ============================================================ */

(function () {
  "use strict";

  /**
   * Regras de validação simples reutilizáveis por campo.
   */
  var validators = {
    required: function (value) {
      return value.trim().length > 0;
    },
    email: function (value) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
    },
    phone: function (value) {
      return /^[+]?[\d\s()-]{9,}$/.test(value.trim());
    },
  };

  var messages = {
    required: "Este campo é obrigatório.",
    email: "Introduza um email válido.",
    phone: "Introduza um número de telefone válido.",
  };

  /**
   * Valida um único campo com base nos atributos data-validate
   * (lista separada por espaços, ex.: "required email"). Campos
   * checkbox/radio são avaliados pelo estado "checked" (e, no
   * caso de grupos de rádio, pelo grupo inteiro), e usam
   * data-error-target para apontar para o elemento de erro
   * correspondente, já que não estão dentro de um .form-field.
   */
  function validateField(field) {
    var rules = (field.dataset.validate || "").split(" ").filter(Boolean);
    var wrapper = field.closest(".form-field");
    var errorEl = field.dataset.errorTarget
      ? document.getElementById(field.dataset.errorTarget)
      : (wrapper ? wrapper.querySelector(".form-error") : null);

    var isGroupInput = field.type === "checkbox" || field.type === "radio";

    function currentValue() {
      if (field.type === "checkbox") return field.checked ? "x" : "";
      if (field.type === "radio") {
        var group = document.querySelectorAll('input[name="' + field.name + '"]:checked');
        return group.length ? "x" : "";
      }
      return field.value;
    }

    for (var i = 0; i < rules.length; i++) {
      var rule = rules[i];
      if (validators[rule] && !validators[rule](currentValue())) {
        if (wrapper) wrapper.classList.add("has-error");
        if (errorEl) errorEl.textContent = messages[rule];
        return false;
      }
    }

    if (wrapper) wrapper.classList.remove("has-error");
    if (errorEl) errorEl.textContent = "";
    return true;
  }

  /**
   * Valida todos os campos marcados dentro de um formulário.
   */
  function validateForm(form) {
    var fields = form.querySelectorAll("[data-validate]");
    var isValid = true;

    fields.forEach(function (field) {
      if (!validateField(field)) isValid = false;
    });

    return isValid;
  }

  /**
   * Liga validação em tempo real (ao sair do campo) a um formulário.
   */
  function wireLiveValidation(form) {
    form.querySelectorAll("[data-validate]").forEach(function (field) {
      var liveEvent = field.type === "checkbox" || field.type === "radio" ? "change" : "blur";
      field.addEventListener(liveEvent, function () { validateField(field); });
      field.addEventListener("input", function () {
        var wrapper = field.closest(".form-field");
        if (wrapper && wrapper.classList.contains("has-error")) {
          validateField(field);
        }
      });
    });
  }

  /**
   * Liga o comportamento de submissão: valida, e se estiver tudo
   * correto, redireciona para a página de agradecimento. A
   * integração com um serviço de envio real (email/CRM) deve ser
   * ligada aqui, no ponto assinalado abaixo.
   */
  function wireSubmit(form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!validateForm(form)) {
        var firstError = form.querySelector(".has-error input, .has-error textarea, .has-error select");
        if (firstError) firstError.focus();
        return;
      }

      // Ponto de integração: enviar `new FormData(form)` para o
      // endpoint/serviço de email da Bricodi antes do redirecionamento.
      window.location.href = "obrigado.html";
    });
  }

  /**
   * Zona de upload de fotografias com pré-visualização em lista
   * e suporte a arrastar-e-largar.
   */
  function initUploadZone() {
    var zone = document.querySelector(".upload-zone");
    if (!zone) return;

    var input = zone.querySelector("input[type='file']");
    var list = document.querySelector(".upload-preview-list");
    var files = [];

    function renderList() {
      if (!list) return;
      list.innerHTML = "";
      files.forEach(function (file, index) {
        var item = document.createElement("li");
        item.className = "upload-preview-item";

        var name = document.createElement("span");
        name.textContent = file.name.length > 26
          ? file.name.slice(0, 23) + "…"
          : file.name;

        var remove = document.createElement("button");
        remove.type = "button";
        remove.setAttribute("aria-label", "Remover " + file.name);
        remove.textContent = "×";
        remove.addEventListener("click", function () {
          files.splice(index, 1);
          syncInputFiles();
          renderList();
        });

        item.appendChild(name);
        item.appendChild(remove);
        list.appendChild(item);
      });
    }

    function syncInputFiles() {
      var dataTransfer = new DataTransfer();
      files.forEach(function (file) { dataTransfer.items.add(file); });
      input.files = dataTransfer.files;
    }

    function addFiles(newFiles) {
      Array.prototype.forEach.call(newFiles, function (file) {
        if (file.type.indexOf("image/") === 0) files.push(file);
      });
      syncInputFiles();
      renderList();
    }

    input.addEventListener("change", function (event) {
      addFiles(event.target.files);
    });

    ["dragenter", "dragover"].forEach(function (eventName) {
      zone.addEventListener(eventName, function (event) {
        event.preventDefault();
        zone.classList.add("is-dragover");
      });
    });

    ["dragleave", "drop"].forEach(function (eventName) {
      zone.addEventListener(eventName, function (event) {
        event.preventDefault();
        zone.classList.remove("is-dragover");
      });
    });

    zone.addEventListener("drop", function (event) {
      if (event.dataTransfer && event.dataTransfer.files) {
        addFiles(event.dataTransfer.files);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("form[data-validated-form]").forEach(function (form) {
      wireLiveValidation(form);
      wireSubmit(form);
    });
    initUploadZone();
  });
})();
