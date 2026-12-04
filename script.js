/* ============================================================
   Cellfie — interações da página
   Sem dependências externas. Não usa cookies.
   Armazena apenas o registro de escolha de privacidade em
   localStorage (dado não pessoal: categorias + data + versão).
   ============================================================ */
(function () {
  "use strict";

  /* Anti-clickjacking (defense-in-depth): o GitHub Pages não envia
     X-Frame-Options e 'frame-ancestors' não vale via <meta>. Se a página
     for carregada dentro de um frame de outra origem, sai do frame.
     Em hospedagem com cabeçalhos, o _headers já cobre isso. */
  try {
    if (window.top !== window.self) {
      window.top.location = window.self.location.href;
    }
  } catch (e) {
    document.documentElement.style.display = "none";
  }

  /* Marca que o JavaScript está ativo (habilita menu e aviso) */
  document.documentElement.classList.remove("no-js");
  document.documentElement.classList.add("js");

  /* ---------------------------------------------------------
     1. Cabeçalho: borda ao rolar
     --------------------------------------------------------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------------------------------------------------------
     2. Menu mobile
     --------------------------------------------------------- */
  var toggle = document.querySelector(".nav__toggle");
  var menu = document.getElementById("menu-principal");

  function closeMenu() {
    if (!menu || !toggle) return;
    menu.classList.remove("is-open");
    document.documentElement.classList.remove("menu-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menu");
  }
  function openMenu() {
    if (!menu || !toggle) return;
    menu.classList.add("is-open");
    document.documentElement.classList.add("menu-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Fechar menu");
  }

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      if (menu.classList.contains("is-open")) { closeMenu(); } else { openMenu(); }
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
    document.addEventListener("click", function (e) {
      if (!menu.classList.contains("is-open")) return;
      if (e.target.closest(".nav") || e.target.closest(".nav__toggle")) return;
      closeMenu();
    });
    var mq = window.matchMedia("(min-width: 861px)");
    var syncMq = function () { if (mq.matches) closeMenu(); };
    if (mq.addEventListener) { mq.addEventListener("change", syncMq); }
    else if (mq.addListener) { mq.addListener(syncMq); }
  }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------------------------------------------------------
     2b. Animações de entrada ao rolar (com atraso escalonado)
     --------------------------------------------------------- */
  var revealEls = document.querySelectorAll("[data-reveal], [data-steps]");
  revealEls.forEach(function (el) {
    var parent = el.parentElement;
    if (!parent) return;
    var siblings = Array.prototype.filter.call(parent.children, function (c) {
      return c.hasAttribute("data-reveal");
    });
    var i = siblings.indexOf(el);
    if (i > 0) el.style.setProperty("--d", Math.min(i * 0.09, 0.5) + "s");
  });
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------------------------------------------------------
     2c. Brilho que segue o cursor (hero + cartões)
     --------------------------------------------------------- */
  if (finePointer && !reduceMotion) {
    var hero = document.querySelector("[data-spotlight]");
    var device = document.querySelector(".device");
    if (hero) {
      var raf = 0;
      hero.addEventListener("pointermove", function (e) {
        if (raf) return;
        raf = window.requestAnimationFrame(function () {
          raf = 0;
          var r = hero.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width;
          var py = (e.clientY - r.top) / r.height;
          hero.style.setProperty("--x", (px * 100).toFixed(1) + "%");
          hero.style.setProperty("--y", (py * 100).toFixed(1) + "%");
          if (device) {
            device.style.setProperty("--ry", ((px - 0.5) * 24 - 6).toFixed(2) + "deg");
            device.style.setProperty("--rx", ((0.5 - py) * 16 + 4).toFixed(2) + "deg");
          }
        });
      });
      hero.addEventListener("pointerleave", function () {
        if (device) {
          device.style.removeProperty("--ry");
          device.style.removeProperty("--rx");
        }
      });
    }

    document.querySelectorAll("[data-glow]").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--mx", (e.clientX - r.left) + "px");
        el.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
  }

  /* ---------------------------------------------------------
     2d. Botão flutuante + link ativo no menu
     --------------------------------------------------------- */
  var heroSection = document.getElementById("inicio");
  if (heroSection) {
    var onScrollFab = function () {
      var limit = heroSection.offsetHeight * 0.6;
      document.body.classList.toggle("show-fab", window.scrollY > limit);
    };
    onScrollFab();
    window.addEventListener("scroll", onScrollFab, { passive: true });
  }

  if (menu && "IntersectionObserver" in window) {
    var links = menu.querySelectorAll('a[href^="#"]');
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = byId[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          links.forEach(function (l) { l.classList.remove("is-active"); });
          link.classList.add("is-active");
        } else {
          link.classList.remove("is-active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(byId).forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) spy.observe(sec);
    });
  }

  /* ---------------------------------------------------------
     2e. Status "aberto agora" (horário de Curitiba)
     Seg–sex 9h–18h · Sáb 9h–13h · Dom fechado
     --------------------------------------------------------- */
  var HOURS = { 0: null, 1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [9, 18], 5: [9, 18], 6: [9, 13] };
  var DAY_NAMES = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

  function nowInCuritiba() {
    try {
      var parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Sao_Paulo",
        weekday: "short",
        hour: "numeric",
        minute: "numeric",
        hour12: false
      }).formatToParts(new Date());
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return { day: days[map.weekday], hour: (parseInt(map.hour, 10) % 24) + parseInt(map.minute, 10) / 60 };
    } catch (e) {
      var d = new Date();
      return { day: d.getDay(), hour: d.getHours() + d.getMinutes() / 60 };
    }
  }

  function nextOpening(day, hour) {
    for (var i = 0; i < 8; i++) {
      var d = (day + i) % 7;
      var h = HOURS[d];
      if (!h) continue;
      if (i === 0 && hour >= h[0]) continue;
      var when = i === 0 ? "hoje" : i === 1 ? "amanhã" : DAY_NAMES[d];
      return "abre " + when + " às " + h[0] + "h";
    }
    return "";
  }

  function updateStatus() {
    var statusEls = document.querySelectorAll("[data-status]");
    var shortEls = document.querySelectorAll("[data-status-short]");
    var dots = document.querySelectorAll("[data-status-dot]");
    if (!statusEls.length && !shortEls.length) return;

    var now = nowInCuritiba();
    var today = HOURS[now.day];
    var open = !!(today && now.hour >= today[0] && now.hour < today[1]);
    var long = open
      ? "Aberto agora · fecha às " + today[1] + "h"
      : "Fechado agora · " + nextOpening(now.day, now.hour);

    statusEls.forEach(function (el) { el.textContent = long; });
    shortEls.forEach(function (el) { el.textContent = open ? "Aberto agora" : "Fechado agora"; });
    dots.forEach(function (el) {
      el.classList.toggle("is-open", open);
      el.classList.toggle("is-closed", !open);
    });
    document.querySelectorAll(".hours tr[data-days]").forEach(function (tr) {
      var days = tr.getAttribute("data-days").split(",");
      tr.classList.toggle("is-today", days.indexOf(String(now.day)) !== -1);
    });
  }
  updateStatus();
  window.setInterval(updateStatus, 60000);

  /* ---------------------------------------------------------
     3. Preferências de privacidade / consentimento
     ---------------------------------------------------------
     Categorias possíveis: necessary (sempre), preferences,
     statistics, marketing.
     Estado atual do site: NENHUMA tecnologia opcional em uso,
     portanto todas as categorias opcionais ficam desativadas.
     A função applyConsent() é o ponto único onde tecnologias
     opcionais devem ser ligadas no futuro — e só se a categoria
     correspondente estiver autorizada.
     --------------------------------------------------------- */
  var CONSENT_KEY = "cellfie.consent";
  var CONSENT_VERSION = "2026-09-05"; /* alterar quando as políticas mudarem */
  var OPTIONAL_CATEGORIES = ["preferences", "statistics", "marketing"];

  var banner = document.getElementById("cookie-banner");
  var dialog = document.getElementById("prefs-dialog");

  function safeGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function safeSet(key, value) {
    try { window.localStorage.setItem(key, value); return true; } catch (e) { return false; }
  }
  function safeRemove(key) {
    try { window.localStorage.removeItem(key); } catch (e) {}
  }

  function readConsent() {
    var raw = safeGet(CONSENT_KEY);
    if (!raw) return null;
    try {
      var parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== CONSENT_VERSION) return null;
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function writeConsent(categories) {
    var record = {
      version: CONSENT_VERSION,
      timestamp: new Date().toISOString(),
      categories: { necessary: true }
    };
    OPTIONAL_CATEGORIES.forEach(function (c) {
      record.categories[c] = !!(categories && categories[c]);
    });
    safeSet(CONSENT_KEY, JSON.stringify(record));
    return record;
  }

  /* Aplica (ou não) tecnologias opcionais conforme o consentimento.
     Hoje é intencionalmente vazio: não há nada opcional para carregar.
     Exemplo de uso futuro:
       if (record.categories.statistics) { carregarAnalyticsProprio(); }
  */
  function applyConsent(record) {
    if (!record) return;
    // Nenhuma tecnologia opcional implementada no momento.
    void record;
  }

  function hideBanner() {
    if (banner) banner.hidden = true;
    document.body.classList.remove("has-banner");
  }
  function showBanner() {
    if (!banner) return;
    banner.hidden = false;
    document.body.classList.add("has-banner");
  }

  function openPrefs() {
    if (!dialog) return;
    syncDialogToState(readConsent());
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }
  function closePrefs() {
    if (!dialog) return;
    if (typeof dialog.close === "function" && dialog.open) { dialog.close(); }
    else { dialog.removeAttribute("open"); }
  }

  function syncDialogToState(record) {
    if (!dialog) return;
    OPTIONAL_CATEGORIES.forEach(function (cat) {
      var box = dialog.querySelector('[data-cat="' + cat + '"]');
      var state = dialog.querySelector('[data-state-for="' + cat + '"]');
      var on = !!(record && record.categories && record.categories[cat]);
      if (box) box.checked = on;
      if (state) {
        state.textContent = on ? "Ativado" : "Não utilizado";
        state.classList.toggle("prefs__state--on", on);
      }
    });
  }

  function handleConsent(action) {
    var categories = {};
    if (action === "accept") {
      /* Autoriza todas as categorias opcionais DISPONÍVEIS.
         Como nenhuma está disponível, na prática equivale a "somente necessários"
         hoje — mas o registro fica marcado como aceite. */
      OPTIONAL_CATEGORIES.forEach(function (c) {
        var box = dialog && dialog.querySelector('[data-cat="' + c + '"]');
        categories[c] = !!(box && box.checked && !box.disabled);
      });
    } else if (action === "reject") {
      OPTIONAL_CATEGORIES.forEach(function (c) { categories[c] = false; });
    } else if (action === "revoke") {
      safeRemove(CONSENT_KEY);
      syncDialogToState(null);
      closePrefs();
      showBanner();
      return;
    }
    var record = writeConsent(categories);
    applyConsent(record);
    syncDialogToState(record);
    hideBanner();
    closePrefs();
  }

  /* Liga os botões (banner + modal + rodapé) */
  document.addEventListener("click", function (e) {
    var consentBtn = e.target.closest("[data-consent]");
    if (consentBtn) { handleConsent(consentBtn.getAttribute("data-consent")); return; }
    if (e.target.closest("[data-open-prefs]")) { e.preventDefault(); openPrefs(); return; }
    if (e.target.closest("[data-close-prefs]")) { closePrefs(); return; }
  });

  if (dialog) {
    dialog.addEventListener("cancel", function () { closePrefs(); });
  }

  /* Estado inicial */
  var current = readConsent();
  if (current) {
    applyConsent(current);
    hideBanner();
  } else {
    showBanner();
  }
})();
