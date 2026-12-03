/* BENRAM · the product page. Gallery, the age line (with the small vortex), the bag, the sticky bar, the lightbox.
   Data: <script id="pdp-data"> written by _tools/build-product.py. */
(function () {
  "use strict";
  var pdp = document.querySelector("[data-pdp]"), raw = document.getElementById("pdp-data");
  if (!pdp || !raw) return;
  var DATA = JSON.parse(raw.textContent), doc = document.documentElement;
  var reduced = matchMedia("(prefers-reduced-motion: reduce)");
  var still = function () { return reduced.matches || doc.classList.contains("a11y-still"); };
  var wide = matchMedia("(min-width: 1024px)"), fine = matchMedia("(hover: hover) and (pointer: fine)");
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var money = function (v) { return v.toLocaleString("he-IL", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + " ₪"; };
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); };
  var byKey = function (k) { for (var i = 0; i < DATA.items.length; i++) if (DATA.items[i].key === k) return DATA.items[i]; return null; };
  var hdr = function () { return parseFloat(getComputedStyle(doc).getPropertyValue("--hdr")) || 0; };

  var cur = byKey(DATA.def), gi = 0;
  var track = $(".track", pdp), ths = $(".ths", pdp), stage = $(".stage", pdp);

  /* ---------- the gallery ---------- */
  function slidesHTML(d) {
    return d.imgs.map(function (im, i) {
      return '<figure class="sl" data-i="' + i + '"><img src="' + im.src + '" alt="' + esc(im.alt) + '" width="' + im.w + '" height="' + im.h + '"' + (i ? ' loading="lazy"' : "") + ' decoding="async"></figure>';
    }).join("");
  }
  function thumbsHTML(d) {
    return d.imgs.map(function (im, i) {
      return '<li><button class="th" type="button" data-i="' + i + '"' + (i === gi ? ' aria-current="true"' : "") + ' aria-label="תמונה ' + (i + 1) + ": " + esc(im.alt) + '"><img src="' + im.t + '" alt="" width="' + Math.round(im.w / im.h * 180) + '" height="180" loading="lazy"></button></li>';
    }).join("");
  }
  function setCurrent(i) {
    gi = i;
    $$(".th", ths).forEach(function (b, k) { if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    var n = $("[data-n]", stage); if (n) n.textContent = i + 1;
    var p = $(".st-prev", stage), x = $(".st-next", stage);
    if (p) p.disabled = i <= 0; if (x) x.disabled = i >= cur.imgs.length - 1;
  }
  function go(i, smooth) {
    var s = $$(".sl", track)[i]; if (!s) return;
    var b = still() ? "auto" : (smooth === false ? "auto" : "smooth");
    if (wide.matches) {
      scrollTo({ top: s.getBoundingClientRect().top + scrollY - hdr() - 24, behavior: b });
    } else {
      track.scrollBy({ left: s.getBoundingClientRect().left - track.getBoundingClientRect().left, behavior: b });
    }
    setCurrent(i);
  }
  ths.addEventListener("click", function (e) { var b = e.target.closest(".th"); if (b) go(+b.dataset.i); });
  $(".st-prev", stage).addEventListener("click", function () { go(gi - 1); });
  $(".st-next", stage).addEventListener("click", function () { go(gi + 1); });
  $(".st-zoom", stage).addEventListener("click", function () { openLb(gi); });

  // which picture is in view: vertical on desktop (observer), horizontal on the phone (scroll position, RTL safe)
  var io = new IntersectionObserver(function (es) {
    if (!wide.matches) return;
    es.forEach(function (en) { if (en.isIntersecting) setCurrent(+en.target.dataset.i); });
  }, { rootMargin: "-45% 0px -45% 0px" });
  function watch() { $$(".sl", track).forEach(function (s) { io.observe(s); }); }
  var tick = 0;
  track.addEventListener("scroll", function () {
    if (wide.matches || tick) return;
    tick = requestAnimationFrame(function () { tick = 0; setCurrent(Math.min(cur.imgs.length - 1, Math.round(Math.abs(track.scrollLeft) / track.clientWidth))); });
  }, { passive: true });

  // a lens on desktop: the picture grows under the pointer; a click opens it full screen
  track.addEventListener("pointermove", function (e) {
    if (!fine.matches || !wide.matches || still()) return;
    var s = e.target.closest(".sl"); if (!s) return;
    var r = s.getBoundingClientRect();
    s.style.setProperty("--zx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
    s.style.setProperty("--zy", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
    if (!s.classList.contains("is-zoom")) { $$(".sl.is-zoom", track).forEach(function (o) { o.classList.remove("is-zoom"); }); s.classList.add("is-zoom"); }
  });
  track.addEventListener("pointerleave", function () { $$(".sl.is-zoom", track).forEach(function (o) { o.classList.remove("is-zoom"); }); });
  track.addEventListener("click", function (e) { var s = e.target.closest(".sl"); if (s) openLb(+s.dataset.i); });
  track.addEventListener("keydown", function (e) {
    if (e.key === "Enter") { openLb(gi); return; }
    if (wide.matches) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); go(Math.min(gi + 1, cur.imgs.length - 1)); }
    if (e.key === "ArrowRight") { e.preventDefault(); go(Math.max(gi - 1, 0)); }
  });

  /* ---------- the lightbox ---------- */
  var lb = $("[data-lb]"), lbImg = $("[data-lbimg]"), lbC = $("[data-lbc]"), li = 0;
  function showLb(i) {
    li = (i + cur.imgs.length) % cur.imgs.length;
    var im = cur.imgs[li];
    lbImg.src = im.src; lbImg.alt = im.alt; lbImg.width = im.w; lbImg.height = im.h;
    lbC.textContent = (li + 1) + " / " + cur.imgs.length;
  }
  function openLb(i) {
    showLb(i);
    if (lb.showModal) lb.showModal(); else lb.setAttribute("open", "");
  }
  $("[data-lbx]").addEventListener("click", function () { lb.close(); });
  $("[data-lbp]").addEventListener("click", function () { showLb(li - 1); });
  $("[data-lbn]").addEventListener("click", function () { showLb(li + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb-st")) lb.close(); });
  lb.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") showLb(li + 1);   // RTL: left is forward
    if (e.key === "ArrowRight") showLb(li - 1);
  });
  lb.addEventListener("close", function () { if (!wide.matches) go(li, false); });

  /* ---------- switching the age: the logo's botanicals cross the gallery, and the bottle changes under them ---------- */
  var swirl = $(".swirl", pdp), busy = false;
  function render(d) {
    cur = d; gi = 0;
    var name = d.name;
    $$("[data-name], [data-crumb], [data-sbname], [data-mininame]").forEach(function (el) { el.textContent = name; });
    document.title = name + " · BENRAM Elegant Spirits";
    pdp.setAttribute("aria-label", name);
    $("[data-lat]").textContent = d.lat;
    var pr = $("[data-price]"), per = $("[data-per]"), note = $(".pr-note", pdp);
    if (d.price) {
      pr.textContent = money(d.price); pr.classList.remove("tbd");
      per.hidden = false; per.textContent = money(d.per) + ' ל-100 מ"ל';
      note.hidden = false; note.textContent = 'מחיר לדוגמה, כולל מע"מ';
    } else {
      pr.textContent = "המחיר יתעדכן"; pr.classList.add("tbd"); per.hidden = true; note.hidden = true;
    }
    $("[data-sbprice]").textContent = d.price ? money(d.price) : "המחיר יתעדכן";
    $("[data-attrs]").innerHTML = DATA.rail[d.key];
    $("[data-spec]").innerHTML = DATA.spec[d.key];
    var fc = $("[data-fcask]"); fc.hidden = !d.cask; $("[data-caskv]").textContent = d.cask;
    pdp.style.setProperty("--tint", d.tint);
    io.disconnect();
    track.innerHTML = slidesHTML(d); ths.innerHTML = thumbsHTML(d);
    track.scrollLeft = 0; watch();
    var of = $("[data-of]", stage); if (of) of.textContent = d.imgs.length;
    setCurrent(0);
    $$(".ag", pdp).forEach(function (a) { if (a.dataset.v === d.key) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    $("[data-agecur]").textContent = d.age ? d.label + " שנים" : d.label;
    $("[data-sbimg]").src = d.imgs[0].t; $("[data-miniimg]").src = d.imgs[0].t;
    try { history.replaceState(null, "", "?v=" + d.key + location.hash); } catch (e) {}
  }

  function vortex(mid, done) {
    var els = $$("#bottle svg .el");
    var box = stage.getBoundingClientRect();
    var top = Math.max(box.top, hdr()), bottom = Math.min(box.bottom, innerHeight);
    if (!window.gsap || still() || !els.length || bottom - top < 120) { mid(); done(); return; }
    // seven botanicals, spread across the logo, each in its own colour
    var pick = [], step = els.length / 7;
    for (var k = 0; k < 7; k++) pick.push(els[Math.floor(k * step + Math.random() * step) % els.length]);
    swirl.innerHTML = "";
    Object.assign(swirl.style, { left: box.left + "px", top: top + "px", width: box.width + "px", height: (bottom - top) + "px", visibility: "visible" });
    var parts = pick.map(function (el, k) {
      var c = el.cloneNode(true), b;
      try { b = el.getBBox(); } catch (e) { b = { x: 300, y: 600, width: 120, height: 120 }; }
      swirl.appendChild(c);
      return { el: c, cx: b.x + b.width / 2, cy: b.y + b.height / 2, a0: k / 7 * Math.PI * 2, dir: k % 2 ? 1 : -1 };
    });
    var R = 640, CX = 385, CY = 733, flipped = false, p = { t: 0 };
    pdp.classList.add("is-swap");
    gsap.to(p, {
      t: 1, duration: 1.15, ease: "power1.inOut",
      onUpdate: function () {
        var t = p.t, r = R * (0.22 + 0.78 * Math.abs(1 - 2 * t)), o = Math.sin(Math.PI * t), s = 0.4 + 0.3 * o;
        parts.forEach(function (q) {
          var a = q.a0 + q.dir * t * Math.PI * 2.5;
          var x = CX + r * Math.cos(a), y = CY + r * 0.8 * Math.sin(a);
          q.el.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + (q.dir * t * 300).toFixed(1) + ") scale(" + s.toFixed(3) + ") translate(" + (-q.cx).toFixed(1) + " " + (-q.cy).toFixed(1) + ")");
          q.el.style.opacity = o.toFixed(3);
        });
        if (!flipped && t >= 0.5) { flipped = true; mid(); pdp.classList.remove("is-swap"); }
      },
      onComplete: function () { swirl.innerHTML = ""; swirl.style.visibility = "hidden"; done(); }
    });
  }

  function choose(key, focusIt) {
    var d = byKey(key); if (!d || d === cur || busy) return;
    busy = true;
    // on desktop the switch happens where the eye is: bring the first picture back into view first
    if (wide.matches && $(".sl", track).getBoundingClientRect().top < hdr() - 40) scrollTo({ top: pdp.getBoundingClientRect().top + scrollY - hdr() - 16, behavior: still() ? "auto" : "smooth" });
    vortex(function () { render(d); }, function () { busy = false; });
    if (focusIt) { var a = $('.ag[data-v="' + key + '"]', pdp); if (a) a.focus(); }
  }
  $(".ages", pdp).addEventListener("click", function (e) {
    var a = e.target.closest(".ag"); if (!a) return;
    e.preventDefault(); choose(a.dataset.v);
  });
  $(".ages", pdp).addEventListener("keydown", function (e) {
    var a = e.target.closest(".ag"); if (!a || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    var list = $$(".ag", pdp), i = list.indexOf(a) + (e.key === "ArrowLeft" ? 1 : -1);
    if (list[i]) { e.preventDefault(); list[i].focus(); }
  });

  /* ---------- the bag ---------- */
  var cart = $("[data-cart]"), count = cart && cart.querySelector(".count"), KEY = "benram-cart", QKEY = "benram-qty", items = [], qty = {};
  try { items = JSON.parse(sessionStorage.getItem(KEY) || "[]"); qty = JSON.parse(sessionStorage.getItem(QKEY) || "{}"); } catch (e) {}
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(items)); sessionStorage.setItem(QKEY, JSON.stringify(qty)); } catch (e) {} }
  function badge() {
    if (!count) return;
    var n = items.length; count.hidden = n < 1; count.textContent = n;
    cart.setAttribute("aria-label", "סל הקניות, " + n + " פריטים");
  }
  badge();

  var out = $("[data-qty]"), n = 1, live = document.createElement("p");
  live.className = "sr"; live.setAttribute("role", "status"); pdp.appendChild(live);
  function setN(v) {
    n = Math.max(1, Math.min(12, v)); out.textContent = n;
    $('[data-q="-1"]', pdp).disabled = n <= 1; $('[data-q="1"]', pdp).disabled = n >= 12;
  }
  setN(1);
  $(".qty", pdp).addEventListener("click", function (e) { var b = e.target.closest("[data-q]"); if (b) setN(n + +b.dataset.q); });

  var mini = $("[data-mini]"), miniT = 0, opener = null;
  function closeMini() { mini.hidden = true; clearTimeout(miniT); if (opener && mini.contains(document.activeElement)) opener.focus(); }
  function add(btn) {
    var id = cur.id;
    if (items.indexOf(id) < 0) items.push(id);
    qty[id] = (qty[id] || 0) + n; save(); badge();
    $("[data-miniqty]").textContent = "כמות בסל: " + qty[id];
    $("[data-minitot]").textContent = cur.price ? "סכום לדוגמה: " + money(cur.price * qty[id]) : "המחיר יתעדכן";
    live.textContent = cur.name + " נוסף לסל, כמות " + qty[id];
    var span = btn.lastElementChild; btn.classList.add("is-done"); span.textContent = "נוסף לסל";
    setTimeout(function () { btn.classList.remove("is-done"); span.textContent = "הוספה לסל"; }, 1800);
    opener = btn; mini.hidden = false;
    clearTimeout(miniT); miniT = setTimeout(closeMini, 7000);
    setN(1);
  }
  $("[data-add]").addEventListener("click", function () { add(this); });
  $("[data-add2]").addEventListener("click", function () { add(this); });
  $$("[data-minix]").forEach(function (b) { b.addEventListener("click", closeMini); });
  mini.addEventListener("pointerenter", function () { clearTimeout(miniT); });
  addEventListener("keydown", function (e) { if (e.key === "Escape" && !mini.hidden) closeMini(); });

  // the cards below: the same toggle as on the home page and the shop
  function mark(b, on) { b.classList.toggle("is-added", on); b.lastChild.textContent = on ? "בסל" : "הוספה לסל"; }
  $$(".rel .card-add").forEach(function (b) { if (items.indexOf(b.dataset.id) > -1) mark(b, true); });
  $$(".rel").forEach(function (sec) {
    sec.addEventListener("click", function (e) {
      var b = e.target.closest(".card-add"); if (!b) return;
      var k = b.dataset.id, on = items.indexOf(k) < 0;
      if (on) items.push(k); else { items.splice(items.indexOf(k), 1); delete qty[k]; }
      mark(b, on); badge(); save();
    });
  });

  /* ---------- the panel that stays in reach, and the bar that takes over when it can't ---------- */
  var buy = $(".buy", pdp), buyIn = $(".buy-in", pdp), addBtn = $("[data-add]"), sbar = $("[data-sbar]"), foot = $("footer");
  function place() {
    if (!wide.matches) { buy.style.top = ""; return; }
    buy.style.top = Math.min(hdr() + 24, innerHeight - buyIn.offsetHeight - 24) + "px";
  }
  var footIn = false;
  if (foot) new IntersectionObserver(function (es) { footIn = es[0].isIntersecting; bar(); }).observe(foot);
  function bar() {
    var r = addBtn.getBoundingClientRect(), show = r.height > 0 && r.bottom < hdr() && !footIn;
    /* any other "add to cart" anywhere in the viewport (even tucked under the header) already does the bar's job */
    if (show) {
      var labels = Array.prototype.map.call(sbar.querySelectorAll("a, button"), function (b) { return b.textContent.trim(); });
      show = !Array.prototype.some.call(document.querySelectorAll("a, button"), function (el) {
        if (sbar.contains(el) || labels.indexOf(el.textContent.trim()) < 0) return false;
        var q = el.getBoundingClientRect(); return q.height && q.bottom > 0 && q.top < innerHeight; }); }
    if (show === !sbar.hidden) return;
    sbar.hidden = !show;
  }
  addEventListener("scroll", bar, { passive: true });
  addEventListener("resize", function () { place(); bar(); });
  place(); bar();

  /* ---------- delivery date (a sample until Ben sets the days) ---------- */
  (function eta() {
    var el = $("[data-eta]"); if (!el) return;
    var d = new Date(), left = 3;
    while (left) { d.setDate(d.getDate() + 1); if (d.getDay() !== 5 && d.getDay() !== 6) left--; }
    el.textContent = "עד " + d.toLocaleDateString("he-IL", { weekday: "short", day: "numeric", month: "numeric" }) + " (לדוגמה)";
  })();

  // "how to cancel" opens its answer before the page scrolls to it
  $$("[data-open]").forEach(function (a) {
    a.addEventListener("click", function () { var t = document.getElementById("more-" + a.dataset.open); if (t) t.open = true; });
  });

  /* ---------- the route from Okinawa draws itself ---------- */
  (function route() {
    var org = $("[data-org]"), path = org && $(".org-ink path", org); if (!path) return;
    if (!window.gsap || !window.ScrollTrigger || !window.DrawSVGPlugin || still()) return;
    gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
    gsap.fromTo(path, { drawSVG: "100% 100%" }, { drawSVG: "0% 100%", duration: 1.8, ease: "power2.inOut", scrollTrigger: { trigger: org, start: "top 78%", once: true } });
  })();

  /* ---------- start: the expression in the address, or the default ---------- */
  watch(); setCurrent(0);
  var want = new URLSearchParams(location.search).get("v");
  if (want && byKey(want) && want !== DATA.def) render(byKey(want));
  addEventListener("load", place);
})();
