/* BENRAM · the bag. One store for every page (home, shop, product, checkout), the side drawer, and the bottle that flies
   into the bag (MV:b74: a clone of the photo rides a soft arc to the bag in the header, the bag answers with a short
   sway, the number rolls up). Ids are the image stems; names and prices come from js/catalog.js (built from the table).
   Shipping (Ben, 8.12.2026): 35 ₪, free from 6 bottles in the bag (the "בהשראת הלוגו" tools are not bottles). */
(function () {
  "use strict";
  var C = window.BENRAM_CATALOG || {}, KEY = "benram-cart", QKEY = "benram-qty", MAXQ = 12;
  var SHIP = window.BENRAM_SHIP || { fee: 35, qty: 6 };
  var NOTBOTTLE = "בהשראת הלוגו";
  // where the pages live: the static sketch by default, WordPress passes its own (theme benram, functions.php)
  var U = window.BENRAM_URLS || { shop: "shop.html", checkout: "checkout.html", img: "images/stock/" };
  var doc = document.documentElement, rm = matchMedia("(prefers-reduced-motion: reduce)");
  var still = function () { return rm.matches || doc.classList.contains("a11y-still"); };
  var money = function (v) { return v.toLocaleString("he-IL", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " ₪"; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var ic = function (n, cls) { return '<svg class="ic ' + (cls || "") + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };

  /* ---------- the store ---------- */
  var items = [], qty = {}, subs = [];
  try { items = JSON.parse(sessionStorage.getItem(KEY) || "[]"); qty = JSON.parse(sessionStorage.getItem(QKEY) || "{}"); } catch (e) {}
  items = items.filter(function (id) { return C[id]; });
  items.forEach(function (id) { qty[id] = Math.max(1, Math.min(MAXQ, +qty[id] || 1)); });
  Object.keys(qty).forEach(function (id) { if (items.indexOf(id) < 0) delete qty[id]; });
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(items)); sessionStorage.setItem(QKEY, JSON.stringify(qty)); } catch (e) {} }
  function units() { return items.reduce(function (a, id) { return a + qty[id]; }, 0); }
  // the branded gift bag (x = extra, not a bottle): offered in the drawer once there is a bottle in the bag
  var GIFT = "prod-giftbag";
  function bottles() { return items.reduce(function (a, id) { return a + (C[id].g === NOTBOTTLE || C[id].x ? 0 : qty[id]); }, 0); }
  function lines() { return items.map(function (id) { var p = C[id]; return { id: id, item: p, q: qty[id], sum: p.p ? p.p * qty[id] : null }; }); }
  function totals() {
    var sub = 0, open = 0;
    items.forEach(function (id) { if (C[id].p) sub += C[id].p * qty[id]; else open++; });
    var b = bottles(), ship = !items.length ? 0 : b >= SHIP.qty ? 0 : SHIP.fee;
    return { sub: sub, open: open, ship: ship, left: Math.max(0, SHIP.qty - b), bottles: b, total: sub + ship, units: units() };
  }
  function changed(how) { save(); subs.forEach(function (f) { f(how); }); }
  function set(id, n) {
    if (!C[id]) return;
    n = Math.max(0, Math.min(MAXQ, n));
    if (!n) { var i = items.indexOf(id); if (i > -1) items.splice(i, 1); delete qty[id]; }
    else { if (items.indexOf(id) < 0) items.push(id); qty[id] = n; }
  }

  /* ---------- the drawer ---------- */
  var cartBtn = document.querySelector("[data-cart]"), badgeEl = cartBtn && cartBtn.querySelector(".count");
  var live = document.createElement("p"); live.className = "sr"; live.setAttribute("role", "status"); live.setAttribute("aria-live", "polite");
  document.body.appendChild(live);
  function say(t) { live.textContent = ""; requestAnimationFrame(function () { live.textContent = t; }); }
  var onCheckout = !!document.querySelector("[data-checkout]");

  var bag = document.createElement("div");
  bag.className = "bag"; bag.id = "bag";
  bag.innerHTML =
    '<div class="bag-scrim" data-bagx></div>' +
    '<div class="bag-panel" role="dialog" aria-modal="true" aria-labelledby="bag-t" tabindex="-1">' +
      '<div class="bag-top"><h2 id="bag-t">הסל שלי <span class="bag-n"></span></h2>' +
      '<button class="bag-x" type="button" data-bagx aria-label="סגירת הסל">' + ic("a-close") + "</button></div>" +
      '<div class="bag-ship" hidden><p class="bag-ship-t"></p><span class="bag-bar" aria-hidden="true"><i></i></span></div>' +
      '<div class="bag-body"><ul class="bag-list"></ul>' +
      (C[GIFT] ? '<div class="bag-up" hidden><span class="bag-pic"><img src="' + (C[GIFT].img || U.img + GIFT + ".webp") + '" alt="" width="' + C[GIFT].w + '" height="' + C[GIFT].h + '" loading="lazy" decoding="async"></span>' +
        '<p><b>לעטוף כמתנה?</b>שקית BENRAM ממותגת עם איורי הלוגו, ' + money(C[GIFT].p) + "</p>" +
        '<button class="btn btn-ghost bag-up-add" type="button">הוספה</button></div>' : "") +
      '<div class="bag-empty" hidden><svg class="bag-art" viewBox="0 0 120 160" aria-hidden="true"><use href="#i-bottle"/></svg>' +
      "<p><b>הסל עדיין ריק</b>מה שתבחרו יחכה כאן עד שתסיימו.</p>" +
      '<a class="btn btn-ghost" href="' + U.shop + '">לכל המוצרים</a></div></div>' +
      '<div class="bag-foot" hidden>' +
        '<dl class="bag-sum"><div><dt>סכום ביניים</dt><dd data-bsub></dd></div>' +
        '<div><dt>משלוח<small data-bshipnote></small></dt><dd data-bship></dd></div>' +
        '<div class="bag-tot"><dt>סה"כ לתשלום</dt><dd data-btot></dd></div></dl>' +
        '<p class="bag-open" data-bopen hidden></p>' +
        '<a class="btn btn-primary bag-go" href="' + U.checkout + '">' + ic("shield", "ic20") + "<span>לתשלום מאובטח</span></a>" +
        '<button class="bag-more" type="button" data-bagx>להמשיך לבחור</button>' +
        '<p class="bag-legal">' + ic("a-age", "a16") + "<span>המכירה לבני 18 ומעלה. בקבלת המשלוח תתבקשו להציג תעודה.</span></p>" +
      "</div>" +
    "</div>";
  document.body.appendChild(bag);
  var panel = bag.querySelector(".bag-panel"), list = bag.querySelector(".bag-list"), opener = null, closeT = 0;

  function lineHTML(l) {
    var p = l.item, name = esc(p.n) + (p.by ? '<small>' + esc(p.by) + "</small>" : "");
    var meta = [p.ml ? p.ml + ' מ"ל' : "", p.abv ? p.abv + "%" : "", p.k ? "כשר" : ""].filter(Boolean).join(" · ");
    return '<li class="bag-row" data-id="' + l.id + '">' +
      '<span class="bag-pic"><img src="' + (p.img || U.img + l.id + ".webp") + '" alt="" width="' + p.w + '" height="' + p.h + '" loading="lazy" decoding="async"></span>' +
      '<div class="bag-info">' + (p.u ? '<a class="bag-name" href="' + p.u + '">' + name + "</a>" : '<span class="bag-name">' + name + "</span>") +
        '<span class="bag-meta">' + meta + "</span>" +
        '<div class="bag-ctl"><div class="bag-qty" role="group" aria-label="כמות: ' + esc(p.n) + '">' +
          '<button type="button" data-d="-1" aria-label="הפחתה">' + ic("a-minus", "a16") + "</button>" +
          '<output aria-live="polite">' + l.q + "</output>" +
          '<button type="button" data-d="1" aria-label="הוספה"' + (l.q >= MAXQ ? " disabled" : "") + ">" + ic("a-plus", "a16") + "</button></div>" +
          '<button class="bag-rm" type="button" aria-label="הסרת ' + esc(p.n) + ' מהסל">הסרה</button></div>' +
      "</div>" +
      '<span class="bag-price">' + (l.sum != null ? money(l.sum) : '<span class="tbd">המחיר יתעדכן</span>') + "</span></li>";
  }
  function render() {
    var L = lines(), T = totals(), n = T.units;
    bag.querySelector(".bag-n").textContent = n ? "(" + n + ")" : "";
    // keep rows that stay (so focus inside a row survives a +/-), rebuild the rest
    var have = {};
    [].slice.call(list.children).forEach(function (li) { have[li.dataset.id] = li; });
    L.forEach(function (l, i) {
      var li = have[l.id];
      if (li) {
        li.querySelector("output").textContent = l.q;
        li.querySelector('[data-d="1"]').disabled = l.q >= MAXQ;
        li.querySelector(".bag-price").innerHTML = l.sum != null ? money(l.sum) : '<span class="tbd">המחיר יתעדכן</span>';
        delete have[l.id];
      } else {
        var t = document.createElement("template"); t.innerHTML = lineHTML(l); li = t.content.firstChild;
        list.insertBefore(li, list.children[i] || null);
      }
    });
    Object.keys(have).forEach(function (k) { have[k].remove(); });
    bag.querySelector(".bag-empty").hidden = !!n;
    bag.querySelector(".bag-foot").hidden = !n;
    var up = bag.querySelector(".bag-up");
    if (up) up.hidden = !T.bottles || items.indexOf(GIFT) > -1;
    var ship = bag.querySelector(".bag-ship");
    ship.hidden = !n || !T.bottles;
    if (T.bottles) {
      ship.querySelector(".bag-ship-t").innerHTML = T.left ? "עוד <b>" + (T.left === 1 ? "בקבוק אחד" : T.left + " בקבוקים") + "</b> ומקבלים משלוח חינם" : "<b>המשלוח עליי.</b> מגיע אליכם בחינם";
      ship.querySelector(".bag-bar i").style.transform = "scaleX(" + Math.min(1, T.bottles / SHIP.qty) + ")";
      ship.classList.toggle("is-free", !T.left);
    }
    bag.querySelector("[data-bsub]").textContent = T.open && !T.sub ? "המחיר יתעדכן" : money(T.sub);
    bag.querySelector("[data-bship]").textContent = T.ship ? money(T.ship) : "חינם";
    bag.querySelector("[data-bshipnote]").textContent = "";
    bag.querySelector("[data-btot]").textContent = T.open ? "המחיר יתעדכן" : money(T.total);
    var op = bag.querySelector("[data-bopen]");
    op.hidden = !T.open;
    op.textContent = (T.open === 1 ? "למוצר אחד בסל אין עדיין מחיר" : "ל-" + T.open + " מוצרים בסל אין עדיין מחיר") + ", ולכן אי אפשר לשלם עליהם באתר. להזמנה חייגו אליי: 074-740-2030.";
    if (T.open === 1) op.textContent = op.textContent.replace("לשלם עליהם", "לשלם עליו");
  }

  var outside = [];
  function setOpen(v, from) {
    clearTimeout(closeT);
    if (v) {
      opener = from || document.activeElement;
      render();
      outside = [].slice.call(document.body.children).filter(function (x) { return x !== bag && x !== live && !x.inert && x.tagName !== "SCRIPT"; });
      outside.forEach(function (x) { x.inert = true; });
      bag.classList.add("open"); doc.classList.add("bag-on");
      if (cartBtn && !onCheckout) cartBtn.setAttribute("aria-expanded", "true");
      setTimeout(function () { (bag.querySelector(".bag-go:not([hidden])") && units() ? panel : panel).focus({ preventScroll: true }); }, 60);
    } else {
      if (!bag.classList.contains("open")) return;
      bag.classList.remove("open"); doc.classList.remove("bag-on");
      outside.forEach(function (x) { x.inert = false; }); outside = [];
      if (cartBtn && !onCheckout) cartBtn.setAttribute("aria-expanded", "false");
      var back = opener && opener.offsetParent ? opener : onCheckout ? document.querySelector("[data-coempty] a") : opener;
      if (back && back.focus && document.contains(back)) back.focus({ preventScroll: true });
    }
  }
  if (onCheckout) bag.querySelector(".bag-go span").textContent = "חזרה לתשלום";
  bag.addEventListener("click", function (e) {
    if (e.target.closest("[data-bagx]")) { setOpen(false); return; }
    if (onCheckout && e.target.closest(".bag-go")) { e.preventDefault(); setOpen(false); return; }
    if (e.target.closest(".bag-up-add")) {
      set(GIFT, 1); changed("add"); render(); badge(units(), 1);
      say("נוספה לסל: " + C[GIFT].n + ". " + words(units()));
      var gr = list.querySelector('[data-id="' + GIFT + '"] .bag-rm'); if (gr) gr.focus();
      return;
    }
    var row = e.target.closest(".bag-row"); if (!row) return;
    var id = row.dataset.id, d = e.target.closest("[data-d]");
    if (d) {
      var nq = qty[id] + +d.dataset.d;
      if (nq < 1) return remove(id, row);
      set(id, nq); changed("qty"); render(); badge(units(), +d.dataset.d);
      say(C[id].n + ", כמות " + nq);
    } else if (e.target.closest(".bag-rm")) remove(id, row);
  });
  function remove(id, row) {
    var name = C[id].n, next = row.nextElementSibling || row.previousElementSibling;
    var go = function () {
      set(id, 0); changed("remove"); render(); badge(units(), -1);
      say("הוסר מהסל: " + name + ". " + words(units()));
      var f = next && next.isConnected ? next.querySelector(".bag-rm") : (units() ? panel : bag.querySelector(".bag-empty .btn"));
      if (f) f.focus({ preventScroll: true });
    };
    if (window.gsap && !still()) gsap.to(row, { opacity: 0, x: -24, height: 0, paddingBlock: 0, marginBlock: 0, duration: .32, ease: "power2.inOut", onComplete: go });
    else go();
  }
  addEventListener("keydown", function (e) {
    if (!bag.classList.contains("open")) return;
    if (e.key === "Escape") { e.preventDefault(); setOpen(false); return; }
    if (e.key !== "Tab") return;
    var f = [].slice.call(panel.querySelectorAll("a[href],button:not([disabled])")).filter(function (x) { return x.offsetParent; });
    if (!f.length) return;
    var a = f[0], z = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === a || document.activeElement === panel)) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });

  /* ---------- the badge on the bag: the old number leaves upward, the new one comes in from below ---------- */
  var shown = units();
  function words(n) { return n === 0 ? "הסל ריק" : n === 1 ? "בסל פריט אחד" : "בסל " + n + " פריטים"; }
  function label(n) { if (cartBtn) cartBtn.setAttribute("aria-label", "סל הקניות, " + (n === 0 ? "ריק" : n === 1 ? "פריט אחד" : n + " פריטים")); }
  function badge(n, dir) {
    label(n);
    if (!badgeEl) return;
    badgeEl.hidden = n < 1;
    if (n === shown || !badgeEl.animate || n < 1) { badgeEl.textContent = n; shown = n; return; }
    shown = n;
    if (still()) { badgeEl.textContent = n; badgeEl.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 200 }); return; }
    var o = { duration: 280, easing: "cubic-bezier(.2,.6,.2,1)" };
    badgeEl.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(" + (-60 * (dir || 1)) + "%)", opacity: 0 }], o).onfinish = function () {
      badgeEl.textContent = n;
      badgeEl.animate([{ transform: "translateY(" + (60 * (dir || 1)) + "%)", opacity: 0 }, { transform: "scale(1.25)", opacity: 1, offset: .6 }, { transform: "none", opacity: 1 }], { duration: 360, easing: "cubic-bezier(.2,.6,.2,1)" });
    };
  }
  function sway() {
    if (still() || !cartBtn) return;
    var svg = cartBtn.querySelector("svg");
    svg.animate([{ transform: "rotate(0)" }, { transform: "rotate(-14deg)" }, { transform: "rotate(10deg)" }, { transform: "rotate(-6deg)" }, { transform: "rotate(3deg)" }, { transform: "rotate(0)" }],
      { duration: 700, easing: "ease-out" });
    cartBtn.animate([{ transform: "scale(1)" }, { transform: "scale(1.12)", offset: .3 }, { transform: "scale(1)" }], { duration: 420, easing: "cubic-bezier(.2,.6,.2,1)" });
  }

  /* ---------- the flight (MV:b74): a clone of the photo, so the card never moves and the grid never reflows.
     A quadratic arc whose control point lifts upward; the bag is measured again on every frame (a scroll mid-flight
     still lands). Without GSAP or with reduced motion: no flight, the bag answers at once. ---------- */
  function fly(img, done) {
    var tg = cartBtn && cartBtn.getBoundingClientRect();
    if (!img || !window.gsap || still() || !tg || !tg.width) return done();
    var r = img.getBoundingClientRect(); if (!r.width) return done();
    var c = img.cloneNode(false);
    c.removeAttribute("loading"); c.className = "bag-fly"; c.setAttribute("aria-hidden", "true"); c.alt = "";
    c.style.left = r.left + "px"; c.style.top = r.top + "px"; c.style.width = r.width + "px"; c.style.height = r.height + "px";
    document.body.appendChild(c);
    var sx = r.left + r.width / 2, sy = r.top + r.height / 2;
    function T() { var t = cartBtn.getBoundingClientRect(); return { x: t.left + t.width / 2, y: t.top + t.height / 2 }; }
    var t0 = T(), dx0 = t0.x - sx, dy0 = t0.y - sy, len = Math.hypot(dx0, dy0) || 1;
    var nx = -dy0 / len, ny = dx0 / len; if (ny > 0) { nx = -nx; ny = -ny; }   // the arc always rises
    var bow = Math.min(140, len * .28), o = { p: 0 }, end = Math.min(.9, 30 / Math.max(r.width, r.height)), dur = Math.min(.95, .55 + len / 2400);
    gsap.set(c, { transformOrigin: "50% 50%" });
    gsap.timeline({ onComplete: function () { c.remove(); done(); } })
      .to(o, { p: 1, duration: dur, ease: "power2.inOut", onUpdate: function () {
        var t = T(), dx = t.x - sx, dy = t.y - sy, cx = dx / 2 + nx * bow, cy = dy / 2 + ny * bow, k = o.p, u = 1 - k;
        gsap.set(c, { x: 2 * u * k * cx + k * k * dx, y: 2 * u * k * cy + k * k * dy });
      } }, 0)
      .to(c, { scale: end, rotation: -18, duration: dur, ease: "power2.in" }, 0)
      .to(c, { opacity: 0, duration: .12, ease: "none" }, dur - .12);
  }

  /* ---------- add (cards, the product page) ---------- */
  function add(id, n, img, opts) {
    if (!C[id]) return;
    opts = opts || {};
    var was = qty[id] || 0;
    set(id, was + (n || 1)); changed("add");
    var q = qty[id], name = C[id].n;
    say((was ? "עוד " + (n || 1) + " לסל: " : "נוסף לסל: ") + name + ". " + words(units()));
    fly(img, function () {
      badge(units(), 1); sway();
      if (opts.open) setTimeout(function () { setOpen(true, opts.from); }, still() ? 0 : 160);
    });
    return q;
  }

  // the card buttons, on every page: first click adds and flies, a click on a card already in the bag opens the bag
  function mark(b, on) {
    b.classList.toggle("is-added", on);
    var s = b.querySelector("span"); if (s) s.textContent = on ? "בסל ✓" : "הוספה לסל";
    var nm = C[b.dataset.id] ? C[b.dataset.id].n : "";
    b.setAttribute("aria-label", on ? "בסל: " + nm + ". פתיחת הסל" : "הוספה לסל: " + nm);
  }
  function markAll() { document.querySelectorAll(".card-add[data-id]").forEach(function (b) { mark(b, items.indexOf(b.dataset.id) > -1); }); }
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".card-add[data-id]");
    if (b) {
      e.preventDefault();
      var id = b.dataset.id;
      if (items.indexOf(id) > -1) { setOpen(true, b); return; }
      var card = b.closest(".card, .kit"), img = card && card.querySelector(".card-pic img, img");
      add(id, 1, img);
      mark(b, true);
      b.classList.add("is-pop"); setTimeout(function () { b.classList.remove("is-pop"); }, 600);
      return;
    }
    if (cartBtn && e.target.closest("[data-cart]")) { e.preventDefault(); if (onCheckout) { var s = document.querySelector("[data-osum]"); if (s) s.scrollIntoView({ behavior: still() ? "auto" : "smooth", block: "start" }); } else setOpen(true, cartBtn); }
  });
  if (cartBtn && !onCheckout) { cartBtn.setAttribute("aria-haspopup", "dialog"); cartBtn.setAttribute("aria-controls", "bag"); cartBtn.setAttribute("aria-expanded", "false"); }
  subs.push(markAll);
  // the bag of another tab (or the back button after a checkout)
  addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    try { items = JSON.parse(sessionStorage.getItem(KEY) || "[]"); qty = JSON.parse(sessionStorage.getItem(QKEY) || "{}"); } catch (er) {}
    markAll(); badge(units()); render();
  });

  markAll(); badge(units()); render();
  if (/[?&]bag=open/.test(location.search)) setTimeout(function wait() {
    if (doc.classList.contains("is-intro")) return setTimeout(wait, 400);
    setOpen(true, cartBtn);
  }, 400);

  window.BenramCart = {
    add: add, set: function (id, n) { set(id, n); changed("set"); render(); badge(units()); },
    clear: function () { items = []; qty = {}; changed("clear"); render(); badge(0); },
    lines: lines, totals: totals, units: units, money: money, catalog: C, ship: SHIP,
    open: function (from) { setOpen(true, from); }, close: function () { setOpen(false); },
    on: function (f) { subs.push(f); }, has: function (id) { return items.indexOf(id) > -1; }, qty: function (id) { return qty[id] || 0; }
  };
})();
