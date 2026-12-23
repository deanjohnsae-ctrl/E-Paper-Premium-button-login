/* =================================================================
   e-Paper — Deccan Herald & Prajavani (design replica)
================================================================= */
(function () {
  "use strict";
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  const state = { edition: "dh", page: 1, pages: 3, authed: false };
  const PAGE_W = 1120; // natural design width of a newspaper page

  /* ---- scale the whole page to fit the stage width (never reflow) --- */
  function fitPage() {
    const stage = $("#stage");
    const wrap = $("#page-wrap");
    if (!stage || !wrap) return;
    const pad = window.innerWidth <= 920 ? 72 : 120; // room for the edge arrows
    const avail = stage.clientWidth - pad;
    const scale = Math.min(1, Math.max(0.12, avail / PAGE_W));
    wrap.style.zoom = scale; // Chromium/Edge: scales layout box too (no phantom space)
  }

  /* ---- switch edition language + branding ------------------------ */
  function applyEdition(ed) {
    state.edition = ed;
    document.body.dataset.edition = ed;

    // swap every bilingual string
    $$("[data-dh]").forEach((el) => {
      const t = ed === "pv" ? el.getAttribute("data-pv") : el.getAttribute("data-dh");
      if (t != null) el.textContent = t;
    });

    // real masthead logo (swap the whole SVG per edition)
    const logo = $("#app-logo-img");
    logo.src = ed === "pv" ? "assets/pv-logo.svg" : "assets/dh-logo.svg";
    logo.alt = ed === "pv" ? "Prajavani e-Paper" : "Deccan Herald e-Paper";
    $("#np-url").textContent = ed === "pv" ? "www.prajavani.net" : "www.deccanherald.com";

    // the two cover mastheads
    $('[data-flag="dh"]').hidden = ed === "pv";
    $('[data-flag="pv"]').hidden = ed !== "pv";

    // only the EDITION buttons here — NOT the view-toggle buttons (they also use .edsw__btn)
    $$(".edsw__btn[data-edition]").forEach((b) => b.classList.toggle("is-active", b.dataset.edition === ed));

    setPrimaryButton();
    buildPageSelect();
    buildCityOptions();
    showPage(state.page);
  }

  /* ---- bottom "page" dropdown ------------------------------------ */
  function buildPageSelect() {
    const sel = $("#sel-page");
    sel.innerHTML = "";
    $$(".np").forEach((pg) => {
      const n = Number(pg.dataset.page);
      const title = state.edition === "pv" ? pg.dataset.titlePv : pg.dataset.title;
      const o = document.createElement("option");
      o.value = n;
      o.textContent = String(n).padStart(2, "0") + " " + title;
      sel.appendChild(o);
    });
    sel.value = state.page;
  }

  function buildCityOptions() {
    $$("#sel-city option").forEach((o) => {
      o.textContent = state.edition === "pv" ? o.getAttribute("data-pv") : o.getAttribute("data-dh");
    });
  }

  /* ---- show a page ----------------------------------------------- */
  let pendingPage = null;
  function showPage(n) {
    const target = Math.min(Math.max(n, 1), state.pages);

    // front page is free; any later page needs a subscription
    if (target > 1 && !state.authed) {
      pendingPage = target;
      $("#sel-page").value = state.page;   // keep the dropdown on the current page
      openPaywall();
      return;
    }

    state.page = target;
    $$(".np").forEach((pg) => (pg.hidden = Number(pg.dataset.page) !== state.page));

    $("#btn-prev").disabled = state.page === 1;
    $("#btn-next").disabled = state.page === state.pages;
    $("#sel-page").value = state.page;

    fitPage();
    $("#stage").scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---- toast ------------------------------------------------------ */
  let tTimer;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg; el.hidden = false;
    requestAnimationFrame(() => el.classList.add("is-show"));
    clearTimeout(tTimer);
    tTimer = setTimeout(() => { el.classList.remove("is-show"); setTimeout(() => (el.hidden = true), 220); }, 1800);
  }

  /* ---- primary button: Subscribe  <->  Premium Articles ---------- */
  function setPrimaryButton() {
    const btn = $("#btn-subscribe");
    const pv = state.edition === "pv";
    btn.classList.add("subscribe--premium");          // always the gold Nandi button
    btn.classList.add("subscribe--cta");              // same 3D style + shine in both guest and subscriber views
    let full, short;
    if (state.authed) {
      full  = pv ? "ಪ್ರೀಮಿಯಂ ಲೇಖನಗಳು" : "Premium Articles";
      short = pv ? "ಪ್ರೀಮಿಯಂ" : "Premium";
      btn.title = pv ? "ಪ್ರೀಮಿಯಂ ಲೇಖನಗಳು" : "Premium Articles";
    } else {
      full  = pv ? "ಚಂದಾದಾರರಾಗಿ" : "Subscribe";
      short = pv ? "ಚಂದಾದಾರರಾಗಿ" : "Subscribe";
      btn.title = "Subscribe";
    }
    if (state.authed) {
      // subscriber view: label rolls  Premium -> Articles  in a loop
      const w = pv ? ["ಪ್ರೀಮಿಯಂ", "ಲೇಖನಗಳು"] : ["Premium", "Articles"];
      btn.setAttribute("aria-label", full);
      btn.innerHTML =
        '<img class="subscribe__nandi" src="assets/nandi.svg" alt="" />' +
        '<span class="roll" aria-hidden="true"><span class="roll__track">' +
        "<span>" + w[0] + "</span><span>" + w[1] + "</span><span>" + w[0] + "</span>" +
        "</span></span>";
      return;
    }
    btn.removeAttribute("aria-label");
    btn.innerHTML =
      '<img class="subscribe__nandi" src="assets/nandi.svg" alt="" />' +
      '<span class="lbl-full">' + full + "</span>" +
      '<span class="lbl-short">' + short + "</span>";
  }

  /* ---- premium articles screen ----------------------------------- */
  function openPremium()  { $("#premium-screen").hidden = false; }
  function closePremium() { $("#premium-screen").hidden = true; }

  /* ---- subscriber-only paywall ----------------------------------- */
  function openPaywall()  { $("#paywall").hidden = false; }
  function closePaywall() { $("#paywall").hidden = true; }

  /* ---- login prompt (cover-page articles) ------------------------ */
  function openLoginWall()  { $("#loginwall").hidden = false; }
  function closeLoginWall() { $("#loginwall").hidden = true; }

  /* ---- view toggle: subscriber  <->  non-subscriber -------------- */
  function setView(authed) {
    state.authed = authed;
    $("#btn-login").classList.toggle("is-authed", authed);
    $$(".viewsw__btn").forEach((b) =>
      b.classList.toggle("is-active", (b.dataset.view === "sub") === authed)
    );
    if (!authed) closePremium();    // leaving subscriber view closes the premium screen
    setPrimaryButton();
    toast(authed
      ? (state.edition === "pv" ? "ಚಂದಾದಾರರ ನೋಟ" : "Subscriber view")
      : (state.edition === "pv" ? "ಚಂದಾದಾರರಲ್ಲದ ನೋಟ" : "Non-subscriber view"));
  }

  /* ---- init ------------------------------------------------------- */
  function init() {
    // edition switch
    $$(".edsw__btn[data-edition]").forEach((b) => b.addEventListener("click", () => applyEdition(b.dataset.edition)));

    // paging
    $("#btn-prev").addEventListener("click", () => showPage(state.page - 1));
    $("#btn-next").addEventListener("click", () => showPage(state.page + 1));
    $("#sel-page").addEventListener("change", (e) => showPage(Number(e.target.value)));
    $("#sel-city").addEventListener("change", (e) =>
      toast((state.edition === "pv" ? "ಆವೃತ್ತಿ: " : "Edition: ") + e.target.selectedOptions[0].textContent));
    $("#dock-date").addEventListener("click", () => toast(state.edition === "pv" ? "ಆರ್ಕೈವ್ ಶೀಘ್ರದಲ್ಲೇ" : "Date archive — demo"));

    // top-bar actions — subscribers open Premium Articles; guests get the subscribe prompt
    $("#btn-subscribe").addEventListener("click", () =>
      state.authed ? openPremium() : toast(state.edition === "pv" ? "ಚಂದಾದಾರರಾಗಿ — ಡೆಮೊ" : "Subscribe — demo"));
    $("#premium-back").addEventListener("click", closePremium);
    $("#btn-login").addEventListener("click", () => toast(state.edition === "pv" ? "ಖಾತೆ — ಡೆಮೊ" : "Account — demo"));
    const deviceMsg = () => toast(state.edition === "pv" ? "ಮೊಬೈಲ್ ಆ್ಯಪ್" : "Get the mobile app");
    $("#btn-device").addEventListener("click", deviceMsg);
    $("#dock-device").addEventListener("click", deviceMsg);
    $("#btn-menu").addEventListener("click", () => toast("Menu — demo"));

    // view toggle (preview subscriber vs non-subscriber)
    $$(".viewsw__btn").forEach((b) =>
      b.addEventListener("click", () => setView(b.dataset.view === "sub")));

    // paywall actions
    $$("#paywall [data-pw-close]").forEach((el) => el.addEventListener("click", closePaywall));
    $("#pw-plans").addEventListener("click", () => {
      closePaywall();
      toast(state.edition === "pv" ? "ಚಂದಾ ಯೋಜನೆಗಳು — ಡೆಮೊ" : "Subscription plans — demo");
    });
    $("#pw-login").addEventListener("click", (e) => {
      e.preventDefault();
      closePaywall();
      setView(true);                       // become a subscriber...
      if (pendingPage) showPage(pendingPage); // ...and continue to the page they wanted
    });

    // login prompt — appears when a guest taps an article on the cover page
    const COVER_ART = ".flag__hl,.flag__sub,.teaser,.np-hl,.np-story";
    const cover = $('.np[data-page="1"]');
    if (cover) cover.addEventListener("click", (e) => {
      if (state.page !== 1 || !e.target.closest(COVER_ART)) return;
      if (state.authed) toast(state.edition === "pv" ? "ಲೇಖನ ತೆರೆಯಲಾಗುತ್ತಿದೆ — ಡೆಮೊ" : "Opening article — demo");
      else openLoginWall();
    });
    $$("#loginwall [data-lw-close]").forEach((el) => el.addEventListener("click", closeLoginWall));
    $("#lw-login").addEventListener("click", () => {
      closeLoginWall();
      setView(true);
      toast(state.edition === "pv" ? "ಲೇಖನ ತೆರೆಯಲಾಗುತ್ತಿದೆ — ಡೆಮೊ" : "Opening article — demo");
    });
    $("#lw-subscribe").addEventListener("click", (e) => {
      e.preventDefault();
      closeLoginWall();
      openPaywall();                        // promote subscription from the login prompt
    });

    // keyboard paging
    document.addEventListener("keydown", (e) => {
      if (!$("#paywall").hidden) { if (e.key === "Escape") closePaywall(); return; }
      if (!$("#loginwall").hidden) { if (e.key === "Escape") closeLoginWall(); return; }
      if (!$("#premium-screen").hidden) { if (e.key === "Escape") closePremium(); return; }
      if (e.key === "ArrowRight") showPage(state.page + 1);
      if (e.key === "ArrowLeft")  showPage(state.page - 1);
    });

    window.addEventListener("resize", fitPage);
    applyEdition("dh");
    fitPage();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
