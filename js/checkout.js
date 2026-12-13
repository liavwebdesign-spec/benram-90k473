/* checkout.html and thanks.html: the order summary from the bag (js/cart.js), the form, and the thank-you page.
   Nothing is paid here: the card field belongs to the payment provider. In the sketch a valid form "pays" after a
   short wait and goes to the thank-you page; checkout.html?fail shows how a declined card comes back. */
(function () {
  "use strict";
  var B = window.BenramCart; if (!B) return;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var still = function () { return matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("a11y-still"); };
  var live = document.createElement("p"); live.className = "sr"; live.setAttribute("role", "status"); live.setAttribute("aria-live", "polite");
  document.body.appendChild(live);
  function say(t) { live.textContent = ""; requestAnimationFrame(function () { live.textContent = t; }); }

  /* ---------- dates: business days are Sunday to Thursday (Ben, 8.12.2026: 2 to 4 business days) ---------- */
  var DAY = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"];
  function addWork(d, n) { d = new Date(d); while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() < 5) n--; } return d; }
  function fmt(d) { return "יום " + DAY[d.getDay()] + ", " + d.getDate() + "." + (d.getMonth() + 1); }
  function eta() { var now = new Date(), a = addWork(now, 2), b = addWork(now, 4); return fmt(a) + " עד " + fmt(b); }

  function rowHTML(l) {
    var p = l.item, src = p.img || ((window.BENRAM_URLS && BENRAM_URLS.img) || "images/stock/") + l.id + ".webp";
    var meta = [p.ml ? p.ml + " מ\"ל" : "", p.abv ? p.abv + "%" : ""].filter(Boolean).join(" · ");
    return '<li class="osum-row"><span class="osum-pic"><img src="' + src + '" alt="" width="' + p.w + '" height="' + p.h + '" loading="lazy" decoding="async"><i>' + l.q + '</i></span>' +
      '<span><b>' + esc(p.n) + '</b><small>' + (l.q > 1 ? l.q + " יח׳ · " : "") + meta + '</small></span>' +
      '<span>' + (l.sum != null ? B.money(l.sum) : '<span class="tbd">המחיר יתעדכן</span>') + "</span></li>";
  }
  function sums(T, shipFee, root, pickup) {
    $("[data-osub]", root).textContent = B.money(T.sub);
    $("[data-oship]", root).textContent = pickup ? "איסוף עצמי" : shipFee ? B.money(shipFee) : "חינם";
    $("[data-otot]", root).textContent = B.money(T.sub + shipFee);
  }

  /* ================================================================ the thank-you page */
  var ty = $("[data-thanks]");
  if (ty) {
    var o = null; try { o = JSON.parse(sessionStorage.getItem("benram-order") || "null"); } catch (e) {}
    var wpo = $("[data-wporder]"); if (wpo) { try { var w = JSON.parse(wpo.textContent); if (w && w.no) o = w; } catch (e) {} }
    if (!o) {
      $("[data-tyt]").textContent = "אין כאן הזמנה פתוחה";
      $("[data-typ]").textContent = "אם בדיוק שילמתם ואתם רואים את זה, חייגו אליי ונבדוק יחד.";
      ["[data-tygrid]", "[data-tysum]"].forEach(function (s) { $(s).hidden = true; });
      return;
    }
    var first = (o.name || "").trim().split(/\s+/)[0];
    $("[data-tyt]").textContent = first ? "תודה, " + first + ". ההזמנה אצלי" : "ההזמנה אצלי";
    $("[data-typ]").textContent = o.ship === "pickup"
      ? "אישור עם כל הפרטים נשלח אליכם למייל. אתקשר לתאם איתכם מתי לבוא לאסוף."
      : "אישור עם כל הפרטים נשלח אליכם למייל. אני אורז ושולח, והשליח יתקשר לפני שהוא מגיע.";
    $("[data-tyno]").innerHTML = "מספר הזמנה <b dir=\"ltr\">" + esc(o.no) + "</b>" + (o.real ? "" : " <span>(לדוגמה)</span>");
    $("[data-tyeta-t]").textContent = o.ship === "pickup" ? "מתי אפשר לאסוף" : "מתי זה מגיע";
    $("[data-tyeta]").textContent = o.ship === "pickup" ? "מיום העסקים הבא, בתיאום טלפוני מראש." : o.eta + ".";
    $("[data-olist]", ty).innerHTML = o.lines.map(rowHTML).join("");
    sums(o.totals, o.fee, ty, o.ship === "pickup");
    // the conversion fires once per order, not again on refresh or back
    var k = "benram-purchase-" + o.no;
    if (!sessionStorage.getItem(k)) {
      sessionStorage.setItem(k, "1");
      (window.dataLayer = window.dataLayer || []).push({ event: "purchase", ecommerce: { transaction_id: o.no, value: o.totals.sub + o.fee, currency: "ILS", shipping: o.fee,
        items: o.lines.map(function (l) { return { item_id: l.id, item_name: l.item.n, price: l.item.p || 0, quantity: l.q }; }) } });
    }
    B.clear();
    return;
  }

  /* ================================================================ the checkout */
  var co = $("[data-checkout]"); if (!co) return;
  var form = $("[data-coform]"), osum = $("[data-osum]"), empty = $("[data-coempty]"), addr = $("[data-addr]");
  var fail = /[?&]fail/.test(location.search);
  var KEY = "benram-co";

  $("[data-eta-home]").textContent = "מגיע " + eta();
  $("[data-eta-pick]").textContent = "מיום העסקים הבא, בתיאום טלפוני";

  function method() { var r = $('input[name="ship"]:checked', form); return r ? r.value : "home"; }
  function fee(T) { return method() === "pickup" ? 0 : T.ship; }

  function render() {
    var L = B.lines(), T = B.totals(), none = !L.length;
    form.hidden = none; osum.hidden = none; empty.hidden = !none;
    $(".co-head p", co).textContent = none ? "אין עדיין מה לשלם." : "שלושה צעדים קצרים, בלי להירשם.";
    $("[data-steps]").hidden = none;
    if (none) return;
    $("[data-olist]").innerHTML = L.map(rowHTML).join("");
    var f = fee(T);
    sums(T, f, osum, method() === "pickup");
    $("[data-oshipnote]").textContent = method() === "pickup" ? "" : "";
    $("[data-ship-fee]").textContent = T.ship ? B.money(T.ship) : "חינם";
    $("[data-trust-ship]").textContent = T.left ? "משלוח חינם מ-" + B.ship.qty + " בקבוקים" : "המשלוח עליי";
    var open = L.filter(function (l) { return l.sum == null; }).length, op = $("[data-oopen]");
    op.hidden = !open;
    if (open) {   // nothing can be charged while a line has no price
      op.innerHTML = (open === 1 ? "למוצר אחד אין עדיין מחיר, ולכן אי אפשר לשלם עליו באתר." : "ל-" + open + " מוצרים אין עדיין מחיר, ולכן אי אפשר לשלם עליהם באתר.") +
        ' להזמנה חייגו אליי: <a href="tel:+97247402030">074-740-2030</a>. <button class="osum-edit" type="button" data-drop>' + (open === 1 ? "להסיר אותו ולהמשיך" : "להסיר אותם ולהמשיך") + "</button>";
      if (!T.sub) $("[data-osub]", osum).textContent = "המחיר יתעדכן";
      $("[data-otot]", osum).textContent = "המחיר יתעדכן";
    }
    $("[data-paylabel]").textContent = open ? "לתשלום" : "לתשלום " + B.money(T.sub + f);
  }
  B.on(render);

  /* ---------- the address is only for delivery ---------- */
  function toggleAddr() {
    var home = method() === "home";
    addr.hidden = !home;
    $$("input[required], input[data-req]", addr).forEach(function (i) { if (home) { i.required = true; } else { i.dataset.req = "1"; i.required = false; clearErr(i); } });
    render();
  }
  $$('input[name="ship"]', form).forEach(function (r) { r.addEventListener("change", toggleAddr); });

  /* ---------- validation: after the field is left, and live once it is wrong ---------- */
  function digits(v) { return v.replace(/\D/g, ""); }
  var CHECK = {
    name: function (v) { return v.trim().length >= 2; },
    phone: function (v) { var d = digits(v).replace(/^972/, "0"); return /^0\d{8,9}$/.test(d); },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); },
    city: function (v) { return v.trim().length >= 2; },
    street: function (v) { return /\S{2,}/.test(v) && /\d/.test(v); }
  };
  function fieldOf(i) { return i.closest(".fld") || i.closest(".chk"); }
  function valid(i) {
    if (i.type === "checkbox") return !i.required || i.checked;
    if (!i.required) return true;
    var c = CHECK[i.name]; return c ? c(i.value) : !!i.value.trim();
  }
  function setErr(i) { var f = fieldOf(i); f.classList.add("bad"); i.setAttribute("aria-invalid", "true"); }
  function clearErr(i) { var f = fieldOf(i); if (f) f.classList.remove("bad"); i.removeAttribute("aria-invalid"); }
  function check(i) { if (valid(i)) { clearErr(i); return true; } setErr(i); return false; }
  $$("input, textarea", form).forEach(function (i) {
    if (i.type === "radio") return;
    i.addEventListener("blur", function () { if (i.type !== "checkbox" && i.value.trim()) check(i); });
    i.addEventListener("input", function () { if (fieldOf(i) && fieldOf(i).classList.contains("bad")) check(i); save(); });
    i.addEventListener("change", function () { if (i.type === "checkbox" && fieldOf(i).classList.contains("bad")) check(i); save(); });
  });
  // the phone reads back in the usual shape: 050-123-4567
  var ph = $("#f-phone");
  ph.addEventListener("blur", function () {
    var d = digits(ph.value).replace(/^972/, "0");
    if (/^0\d{9}$/.test(d)) ph.value = d.slice(0, 3) + "-" + d.slice(3, 6) + "-" + d.slice(6);
    else if (/^0\d{8}$/.test(d)) ph.value = d.slice(0, 2) + "-" + d.slice(2, 5) + "-" + d.slice(5);
  });

  /* ---------- the details survive a refresh and a declined card (sessionStorage, never the card) ---------- */
  function save() {
    var v = {}; $$("input, textarea", form).forEach(function (i) { if (!i.name || i.name === "age" || i.name === "terms") return; v[i.name] = i.type === "radio" ? (i.checked ? i.value : v[i.name]) : i.type === "checkbox" ? i.checked : i.value; });
    v.ship = method();
    try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {}
  }
  (function restore() {
    var v = null; try { v = JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch (e) {}
    if (!v) return;
    $$("input, textarea", form).forEach(function (i) {
      if (!(i.name in v)) return;
      if (i.type === "radio") i.checked = v[i.name] === i.value; else if (i.type === "checkbox") i.checked = !!v[i.name]; else i.value = v[i.name] || "";
    });
  })();

  /* ---------- steps: the one being filled is the current one ---------- */
  var steps = $$("[data-steps] li"), boxes = $$("[data-step]", form);
  function step(n) { steps.forEach(function (s, k) { if (k === n - 1) s.setAttribute("aria-current", "step"); else s.removeAttribute("aria-current"); }); }
  form.addEventListener("focusin", function (e) { var b = e.target.closest("[data-step]"); if (b) step(+b.dataset.step); });

  /* ---------- the coupon: behind a link, an honest answer ---------- */
  $("[data-coupon]").addEventListener("submit", function (e) {
    e.preventDefault();
    var v = $("#f-coupon").value.trim(), m = $("[data-couponmsg]");
    m.textContent = v ? "הקוד " + v + " לא מוכר. כדאי לבדוק את האותיות ולנסות שוב." : "הקלידו את הקוד ולחצו הפעלה.";
  });
  $("[data-edit]").addEventListener("click", function () { B.open(this); });
  $("[data-oopen]").addEventListener("click", function (e) {
    if (!e.target.closest("[data-drop]")) return;
    B.lines().filter(function (l) { return l.sum == null; }).forEach(function (l) { B.set(l.id, 0); });
    say("המוצרים בלי מחיר הוסרו מהסל");
    if (B.units()) $("[data-edit]").focus({ preventScroll: true });
  });
  /* ---------- terms and policies open over the form, so nothing typed is lost (Liav 13.12.2026).
     On WordPress the live page is read, so Ben's edits show; elsewhere the copy built into the page is used. ---------- */
  (function () {
    if (!$("[data-checkout]") || !window.HTMLDialogElement) return;
    var BY_TEXT = { "התקנון": "terms", "תקנון": "terms", "תקנון האתר": "terms", "מדיניות הביטול וההחזרות": "terms#cancel",
      "ביטול עסקה": "cancel", "משלוחים והחזרות": "shipping", "מדיניות פרטיות": "privacy", "הצהרת נגישות": "accessibility" };
    function keyOf(a) {
      var t = BY_TEXT[a.textContent.trim()], href = a.getAttribute("href") || "", m = href.match(/\/(terms|shipping|privacy|accessibility|cancel)\/(#[\w-]+)?$/);
      if (t === "terms#cancel") return t;
      return m ? m[1] + (m[2] || "") : t;
    }
    var dlg = document.createElement("dialog");
    dlg.className = "pol"; dlg.setAttribute("aria-labelledby", "pol-t");
    dlg.innerHTML = '<div class="pol-box"><div class="pol-head"><h2 id="pol-t"></h2><button type="button" class="pol-x" aria-label="סגירה">✕</button></div><div class="pol-body" tabindex="0"></div></div>';
    document.body.appendChild(dlg);
    var body = $(".pol-body", dlg), title = $("#pol-t", dlg), opener = null, wanted = "";
    function fill(key, html, heading) {
      var at = key.split("#")[1];
      title.textContent = heading; body.innerHTML = html;
      var form = $("form", body);   // the cancellation form stays on its own page
      if (form) {
        var p = document.createElement("p");
        p.innerHTML = '<a href="/cancel/" target="_blank" rel="noopener" data-newtab>לטופס הביטול (נפתח בלשונית חדשה)</a>';
        form.replaceWith(p);
      }
      body.scrollTop = 0;
      var h = at && body.querySelector('[id="' + at + '"]');
      if (h) body.scrollTop = h.getBoundingClientRect().top - body.getBoundingClientRect().top - 8;
    }
    function open(key, href) {
      var name = key.split("#")[0], tpl = $("#pol-" + name);
      if (!tpl) return false;
      wanted = key;
      if (!dlg.open) { dlg.showModal(); document.documentElement.classList.add("pol-on"); }
      fill(key, tpl.innerHTML, tpl.getAttribute("data-title"));
      var u = null; try { u = new URL(href, location.href); } catch (e) {}
      if (u && u.origin === location.origin && u.pathname.indexOf("/" + name + "/") > -1 && window.fetch) {
        var shown = body.scrollTop;
        fetch(u.pathname, { credentials: "same-origin" }).then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) {
          var live = t && new DOMParser().parseFromString(t, "text/html").querySelector(".plain-body");
          if (live && dlg.open && wanted === key && body.scrollTop === shown) fill(key, live.innerHTML, tpl.getAttribute("data-title"));
        }).catch(function () {});
      }
      return true;
    }
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a");
      if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.hasAttribute("data-newtab")) return;
      var key = keyOf(a);
      if (!key) return;
      var inside = dlg.contains(a);
      if (open(key, a.getAttribute("href"))) { e.preventDefault(); if (inside) body.focus(); else opener = a; }
    });
    $(".pol-x", dlg).addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", function () { document.documentElement.classList.remove("pol-on"); if (opener) opener.focus({ preventScroll: true }); });
  })();

  /* ---------- pay: everything is checked only now; the button locks after the click, never before ---------- */
  var pay = $("[data-pay]"), busy = false;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (busy) return;
    if (B.totals().open) {
      var op = $("[data-oopen]");
      say(op.textContent);
      $("[data-drop]", op).focus({ preventScroll: true });
      op.scrollIntoView({ behavior: still() ? "auto" : "smooth", block: "center" });
      return;
    }
    var bad = $$("input, textarea", form).filter(function (i) { return i.type !== "radio" && !check(i); });
    if (bad.length) {
      say(bad.length === 1 ? "שדה אחד צריך תיקון" : bad.length + " שדות צריכים תיקון");
      bad[0].focus({ preventScroll: true });
      fieldOf(bad[0]).scrollIntoView({ behavior: still() ? "auto" : "smooth", block: "center" });
      return;
    }
    busy = true; pay.setAttribute("aria-busy", "true"); $("[data-paylabel]").textContent = "מעבירים לתשלום מאובטח"; say("מעבירים לתשלום מאובטח");
    save();
    setTimeout(function () {
      if (fail) {   // the sketch of a declined card: back to the same order, nothing lost
        busy = false; pay.removeAttribute("aria-busy"); render();
        var al = $("[data-fail]"); al.hidden = false; al.scrollIntoView({ behavior: still() ? "auto" : "smooth", block: "center" });
        return;
      }
      var T = B.totals(), f = fee(T), L = B.lines();
      var o = { no: "BR-" + String(Date.now()).slice(-6), name: $("#f-name").value, ship: method(), eta: eta(), fee: f, totals: T, lines: L };
      if (window.BENRAM_PAY) {   // WordPress: the real order goes through WooCommerce, then its own thank-you address
        window.BENRAM_PAY({ form: form, ship: method(), lines: L, order: o }).then(function (url) {
          try { sessionStorage.setItem("benram-order", JSON.stringify(o)); sessionStorage.removeItem(KEY); } catch (e3) {}
          location.href = url;
        }, function (msg) {
          busy = false; pay.removeAttribute("aria-busy"); render();
          var al = $("[data-fail]"); al.hidden = false; if (msg) { var t = al.querySelector("p"); if (t) t.textContent = msg; }
          al.scrollIntoView({ behavior: still() ? "auto" : "smooth", block: "center" });
        });
        return;
      }
      try { sessionStorage.setItem("benram-order", JSON.stringify(o)); sessionStorage.removeItem(KEY); } catch (e2) {}
      location.href = (window.BENRAM_URLS && BENRAM_URLS.thanks) || "thanks.html";
    }, still() ? 400 : 1500);
  });

  if (fail) { $("[data-fail]").hidden = false; }
  toggleAddr(); render();
})();
