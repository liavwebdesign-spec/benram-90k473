/* Header search (Liav, 7.12.2026): the pill in the header opens a panel that searches the whole catalog as you type.
   Results go straight to the product page; Enter or "all results" opens the shop filtered by the same words.
   Reads window.BENRAM_CATALOG (js/catalog.js, or live from WooCommerce) and window.BENRAM_URLS on WordPress. */
(function () {
  var C = window.BENRAM_CATALOG, U = window.BENRAM_URLS || { shop: "shop.html", img: "images/stock/" };
  var pill = document.querySelector(".hd-search");
  if (!C || !pill) return;
  var shopUrl = U.shop.split("#")[0];
  var norm = function (s) { return String(s || "").replace(/[\u05F3\u2019`]/g, "'").toLowerCase(); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var money = function (v) { return (Math.abs(v - Math.round(v)) < .005 ? Math.round(v).toLocaleString("en-US") : v.toFixed(2)) + " ₪"; };
  var items = Object.keys(C).map(function (id) {
    var p = C[id];
    return { id: id, p: p, q: " " + norm([p.n, p.by, p.g, p.k ? "כשר" : ""].join(" ")).replace(/[,()/.]/g, " ") };
  });
  var toShop = function (v) { return shopUrl + (v ? "?q=" + encodeURIComponent(v) : "") + "#search"; };

  var box = document.createElement("div");
  box.className = "hs"; box.id = "hs"; box.hidden = true;
  box.innerHTML =
    '<div class="hs-scrim" data-hs-close></div>' +
    '<div class="hs-panel" role="dialog" aria-modal="true" aria-label="חיפוש בחנות">' +
      '<div class="hs-bar"><svg class="ic ic20" aria-hidden="true"><use href="#i-search"/></svg>' +
        '<input class="hs-in" type="search" aria-label="חיפוש מוצר, יקב או ארץ" placeholder="חיפוש מוצר, יקב או ארץ" autocomplete="off" enterkeyhint="search" aria-controls="hs-list">' +
        '<button class="hs-x" type="button" data-hs-close aria-label="סגירת החיפוש"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button></div>' +
      '<div class="hs-body"><p class="hs-hint">אפשר לחפש לפי שם, יקב, ארץ או סוג. למשל: ' +
        ['קוניאק', "ג'ין", 'בת שלמה', "קוג'ירה", 'כשר'].map(function (w) { return '<button type="button" class="hs-chip">' + w + "</button>"; }).join("") + '</p>' +
      '<ul class="hs-list" id="hs-list"></ul><p class="hs-none" hidden></p>' +
      '<a class="hs-all tlink" href="' + shopUrl + '" hidden></a></div>' +
      '<p class="sr" role="status" aria-live="polite"></p>' +
    "</div>";
  document.body.appendChild(box);
  var input = box.querySelector(".hs-in"), list = box.querySelector(".hs-list"), none = box.querySelector(".hs-none"),
      all = box.querySelector(".hs-all"), hint = box.querySelector(".hs-hint"), live = box.querySelector("[role=status]"), back = null;

  function run() {
    var v = input.value.trim(), words = norm(v).split(/\s+/).filter(Boolean);
    hint.hidden = !!words.length;
    if (!words.length) { list.innerHTML = ""; none.hidden = true; all.hidden = true; live.textContent = ""; return; }
    var hits = items.filter(function (it) { return words.every(function (w) { return it.q.indexOf(" " + w) > -1; }); });
    list.innerHTML = hits.slice(0, 8).map(function (it) {
      var p = it.p, url = p.u || toShop(p.n), img = p.img || U.img + it.id + ".webp";
      return '<li><a class="hs-item" href="' + esc(url) + '"><span class="hs-pic"><img src="' + esc(img) + '" alt="" width="' + (p.w || 40) + '" height="' + (p.h || 120) + '" loading="lazy" decoding="async"></span>' +
        '<span class="hs-txt"><span class="hs-name">' + esc(p.n) + "</span>" + (p.by ? '<span class="hs-by">' + esc(p.by) + "</span>" : "") + "</span>" +
        '<span class="hs-price">' + (p.p ? money(p.p) : "") + "</span></a></li>";
    }).join("");
    none.hidden = hits.length > 0;
    none.innerHTML = 'לא מצאתי מוצר כזה. נסו שם של יקב, ארץ או סוג, או חייגו אליי: <a href="tel:+97247402030" dir="ltr">074-740-2030</a>';
    all.hidden = !hits.length; all.href = toShop(v);
    all.textContent = hits.length > 8 ? "לכל " + hits.length + " התוצאות בחנות" : "לתוצאות בעמוד החנות";
    live.textContent = hits.length ? hits.length + " מוצרים" : "לא נמצאו מוצרים";
  }
  function open(e) {
    if (e) e.preventDefault();
    back = document.activeElement; box.hidden = false;
    document.documentElement.classList.add("hs-open");
    void box.offsetWidth; box.classList.add("is-on"); input.focus();
  }
  function close() {
    box.classList.remove("is-on"); box.hidden = true;
    document.documentElement.classList.remove("hs-open");
    if (back && back.focus) back.focus();
  }
  pill.setAttribute("aria-haspopup", "dialog"); pill.setAttribute("aria-controls", "hs");
  pill.addEventListener("click", open);
  input.addEventListener("input", run);
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); var v = input.value.trim(); if (v) location.href = toShop(v); }
    if (e.key === "ArrowDown") { var f = list.querySelector("a"); if (f) { e.preventDefault(); f.focus(); } }
  });
  list.addEventListener("keydown", function (e) {
    var a = [].slice.call(list.querySelectorAll("a")), i = a.indexOf(document.activeElement);
    if (e.key === "ArrowDown" && i < a.length - 1) { e.preventDefault(); a[i + 1].focus(); }
    if (e.key === "ArrowUp") { e.preventDefault(); (i > 0 ? a[i - 1] : input).focus(); }
  });
  box.addEventListener("click", function (e) {
    if (e.target.closest("[data-hs-close]")) close();
    var c = e.target.closest(".hs-chip"); if (c) { input.value = c.textContent; run(); input.focus(); }
  });
  document.addEventListener("keydown", function (e) {
    if (box.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); close(); }
    if (e.key === "Tab") { // keep the focus inside the panel
      var f = [].slice.call(box.querySelectorAll("input, button, a[href]")).filter(function (x) { return x.offsetParent !== null; });
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
