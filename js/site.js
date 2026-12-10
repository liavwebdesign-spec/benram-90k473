/* BENRAM · homepage sketch.
   The signature: the 43 botanicals of Ben's logo swirl as a vortex around the age question, then each one spirals home and
   the bottle closes around the name, docks into the hero and keeps breathing. Around it: header (MV:hd2 + MV:b65 + drawer),
   the recurring drawn botanical (MV:g86), the category corridor (C12), the shelf (C4), the sentence that inks itself
   (MV:g48), the house of brands with the picture that changes (MV:g05), and the reveal base layer. */
(function () {
  "use strict";
  var doc = document.documentElement;
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var still = function () { return reduced || doc.classList.contains("a11y-still"); };
  if (window.gsap) gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
  document.querySelectorAll("[data-year]").forEach(function (e) { e.textContent = new Date().getFullYear(); });

  // in-page links glide to their section (only on a click, so scripted scrolls stay instant)
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="#"]'); if (!a || ev.defaultPrevented || a.hasAttribute("data-cart")) return;
    var id = a.getAttribute("href").slice(1); if (!id) return; var t = document.getElementById(id); if (!t) return;
    ev.preventDefault();
    t.scrollIntoView({ behavior: still() ? "auto" : "smooth", block: "start" });
    // the focus moves with the scroll (skip link, keyboard users)
    if (!t.matches("a,button,input,select,textarea,[tabindex]")) t.setAttribute("tabindex", "-1");
    t.focus({ preventScroll: true });
    if (history.replaceState) history.replaceState(null, "", "#" + id);
  });

  function inView(el, f, frac) {
    function chk() { var r = el.getBoundingClientRect(); if (r.top < innerHeight * (frac || .88) && r.bottom > 0) { off(); f(); } }
    function off() { removeEventListener("scroll", chk); removeEventListener("resize", chk); }
    addEventListener("scroll", chk, { passive: true }); addEventListener("resize", chk);
    requestAnimationFrame(chk); setTimeout(chk, 300);
  }

  /* ---------- header: always on top (Ben, 2.12.2026: "נעול ומוקפא למעלה גם אם גוללים מטה"), a soft shadow once scrolled ---------- */
  var hd = document.getElementById("hd");
  (function pinned() {
    var raf = 0;
    function upd() { raf = 0; hd.classList.toggle("is-scrolled", scrollY > 8); }
    addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); upd();
  })();

  /* ---------- mega menu (MV:b65): hover intent, click, keyboard ---------- */
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var megas = [].slice.call(document.querySelectorAll(".mega"));
  function setMega(li, v, focusFirst) {
    var trig = li.querySelector(".nav-trig"), links = li.querySelectorAll(".mg a");
    if (v) megas.forEach(function (o) { if (o !== li) setMega(o, false); });
    var was = li.classList.contains("open");
    li.classList.toggle("open", v); trig.setAttribute("aria-expanded", String(v));
    links.forEach(function (a) { a.tabIndex = v ? 0 : -1; });
    hd.classList.toggle("menu-open", megas.some(function (o) { return o.classList.contains("open"); }));
    if (v && !was) li.querySelectorAll('[data-draw-on="menu"] svg').forEach(function (s) { pen(s, .9); });
    if (v && focusFirst && links[0]) setTimeout(function () { links[0].focus(); }, 60);
  }
  megas.forEach(function (li) {
    var trig = li.querySelector(".nav-trig"), tOpen, tClose;
    setMega(li, false);
    trig.addEventListener("click", function () { setMega(li, !li.classList.contains("open")); });
    if (fine) {
      li.addEventListener("mouseenter", function () { clearTimeout(tClose); tOpen = setTimeout(function () { setMega(li, true); }, 80); });
      li.addEventListener("mouseleave", function () { clearTimeout(tOpen); tClose = setTimeout(function () { setMega(li, false); }, 180); });
    }
    trig.addEventListener("keydown", function (e) { if (e.key === "ArrowDown") { e.preventDefault(); setMega(li, true, true); } });
    li.addEventListener("keydown", function (e) { if (e.key === "Escape" && li.classList.contains("open")) { setMega(li, false); trig.focus(); } });
    li.addEventListener("focusout", function (e) { if (!li.contains(e.relatedTarget)) setMega(li, false); });
    li.querySelectorAll(".mg a").forEach(function (a) { a.addEventListener("click", function () { setMega(li, false); }); });
  });
  document.addEventListener("click", function (e) { megas.forEach(function (li) { if (!li.contains(e.target)) setMega(li, false); }); });

  /* ---------- the ivory strip: turned by hand only, never on its own ---------- */
  (function strip() {
    var msgs = [].slice.call(hd.querySelectorAll(".strip-m")), at = 0;
    if (msgs.length < 2) return;
    hd.querySelectorAll("[data-strip]").forEach(function (b) {
      b.addEventListener("click", function () {
        var d = +b.getAttribute("data-strip");
        msgs[at].hidden = true; msgs[at].classList.remove("is-in", "is-on");
        at = (at + d + msgs.length) % msgs.length;
        var m = msgs[at]; m.hidden = false; m.style.setProperty("--dir", d < 0 ? 1 : -1);
        void m.offsetWidth; m.classList.add("is-in", "is-on");
      });
    });
  })();

  /* ---------- mobile drawer ---------- */
  (function drawer() {
    var root = document.getElementById("md"), burger = hd.querySelector(".burger");
    var panel = root.querySelector(".md-panel"), last = null;
    root.querySelectorAll(".md-item").forEach(function (el, i) { el.style.setProperty("--i", i); });
    panel.inert = true;
    function toggleSub(btn, force) {
      var sub = btn.nextElementSibling, open = force !== undefined ? force : !sub.classList.contains("open");
      sub.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open));
      sub.querySelectorAll("a").forEach(function (a) { a.tabIndex = open ? 0 : -1; });
    }
    function set(open) {
      root.classList.toggle("open", open); panel.inert = !open;
      burger.setAttribute("aria-expanded", String(open)); hd.classList.toggle("menu-open", open);
      doc.classList.toggle("md-open", open);
      doc.style.scrollbarGutter = open ? "stable" : ""; doc.style.overflow = open ? "hidden" : "";
      if (open) { last = document.activeElement; setTimeout(function () { root.querySelector(".md-close").focus(); }, 180); }
      else { root.querySelectorAll(".md-acc").forEach(function (b) { toggleSub(b, false); }); (last && last !== document.body && last.offsetParent ? last : burger).focus(); }
    }
    root.querySelectorAll(".md-acc").forEach(function (b) { toggleSub(b, false); b.addEventListener("click", function () { toggleSub(b); }); });
    burger.addEventListener("click", function () { set(!root.classList.contains("open")); });
    root.querySelector(".md-close").addEventListener("click", function () { set(false); });
    root.querySelector(".md-scrim").addEventListener("click", function () { set(false); });
    root.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { set(false); }); });
    addEventListener("keydown", function (e) {
      if (!root.classList.contains("open")) return;
      if (e.key === "Escape") { set(false); return; }
      if (e.key !== "Tab") return;
      var f = [].slice.call(panel.querySelectorAll("a,button")).filter(function (x) { return x.tabIndex !== -1 && x.offsetParent !== null; });
      var i = f.indexOf(document.activeElement);
      var n = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i === f.length - 1 ? 0 : i + 1);
      e.preventDefault(); f[n].focus();
    });
  })();

  /* ==========================================================================
     THE LOGO: injected once, every botanical measured before anything moves
     ========================================================================== */
  var bottle = document.getElementById("bottle");
  bottle.insertAdjacentHTML("afterbegin", window.BENRAM_LOGO || "");
  var svg = bottle.querySelector("svg"); svg.setAttribute("aria-hidden", "true"); svg.removeAttribute("role");
  var els = [].slice.call(svg.querySelectorAll(".el")), wm = svg.querySelector(".wm");
  var BOX = els.map(function (el) { var b = el.getBBox(); return { x: b.x, y: b.y, w: b.width, h: b.height, cx: b.x + b.width / 2, cy: b.y + b.height / 2 }; });
  var C = { x: 385.4, y: 733.5 };

  /* ---------- the drawn botanical: a copy of one logo element, traced by a pen, then inked (on MV:g86) ---------- */
  var slots = [].slice.call(document.querySelectorAll("[data-draw]"));
  function strokeFor(s) { var bw = +s.dataset.bw, w = s.getBoundingClientRect().width || 1; s.style.setProperty("--sw", (bw / w * 1.15).toFixed(3) + "px"); }
  slots.forEach(function (slot) {
    var i = +slot.dataset.draw, b = BOX[i], pad = Math.max(b.w, b.h) * .04;
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("class", "draw"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
    s.setAttribute("viewBox", [b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2].map(function (v) { return v.toFixed(1); }).join(" "));
    var g = els[i].cloneNode(true); g.removeAttribute("transform"); g.removeAttribute("style"); g.setAttribute("class", "el");
    s.appendChild(g); slot.appendChild(s);
    s.dataset.bw = b.w + pad * 2;
    if (!still()) { s.classList.add("is-pen"); gsap.set(s.querySelectorAll("path,polygon,circle"), { drawSVG: "0%" }); }
  });
  var drawSvgs = slots.map(function (s) { return s.querySelector("svg"); });
  function sizeStrokes() { drawSvgs.forEach(function (s) { strokeFor(s); }); }
  sizeStrokes(); addEventListener("resize", sizeStrokes);
  function pen(s, speed) {
    if (still()) { s.classList.remove("is-pen"); gsap.set(s.querySelectorAll("path,polygon,circle"), { drawSVG: "100%" }); return; }
    var parts = s.querySelectorAll("path,polygon,circle");
    gsap.killTweensOf(parts); s.classList.add("is-pen"); strokeFor(s);
    gsap.fromTo(parts, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.9 * (speed || 1), ease: "power2.inOut",
      stagger: { amount: Math.min(1.1, parts.length * .03) * (speed || 1) },
      onComplete: function () { s.classList.remove("is-pen"); s.classList.remove("settle"); requestAnimationFrame(function () { s.classList.add("settle"); }); } });
  }
  slots.forEach(function (slot, k) {
    if (slot.dataset.drawOn) return;   // menu and route slots are drawn by their own owners
    // drawn when it is really seen: an observer clips by the corridor too, so a card off to the side waits for its turn
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); setTimeout(function () { pen(drawSvgs[k]); }, 120); } }, { threshold: .45 });
      io.observe(slot);
    } else inView(slot, function () { pen(drawSvgs[k]); }, .82);
    var card = slot.closest(".cat");
    if (card && fine) card.addEventListener("mouseenter", function () { if (!drawSvgs[k].classList.contains("is-pen")) pen(drawSvgs[k], .6); });
  });

  /* ==========================================================================
     THE SIGNATURE: vortex → bottle → hero
     ========================================================================== */
  // the shop page has no hero: it asks the age on a still page, and the vortex stays for the home page
  var home = !!document.getElementById("hero");
  var hero = document.getElementById("hero") || document.createElement("div"), intro = document.getElementById("intro");
  var age = document.getElementById("age"), ageNo = document.getElementById("age-no"), skipBtn = intro.querySelector("[data-skip]");
  hero.querySelectorAll(".rv").forEach(function (el, i) { el.style.setProperty("--i", i); });
  var params = new URLSearchParams(location.search);
  // the age answer lives for one visit only (Ben, 30.11.2026: every visitor is asked). localStorage kept it forever,
  // so a returning visitor never saw the question
  try { localStorage.removeItem("benram-18"); } catch (e) {}
  if (params.has("intro")) { try { sessionStorage.removeItem("benram-18"); sessionStorage.removeItem("benram-seen"); } catch (e) {} }
  var adult = false, seen = false;
  try { adult = sessionStorage.getItem("benram-18") === "1"; seen = sessionStorage.getItem("benram-seen") === "1"; } catch (e) {}
  // the QA gates open the page in headless Chrome, which no visitor uses: they test the page behind the gate.
  // The gate itself is filmed with ?intro (_tools/film-intro.mjs).
  if (/HeadlessChrome/.test(navigator.userAgent) && !params.has("intro")) { adult = true; seen = true; }
  var shut = [hd, document.getElementById("main"), document.querySelector(".ft"), document.querySelector(".fabs")];
  function lockPage(v) { shut.forEach(function (x) { if (x) x.inert = v; }); }

  var E = els.map(function (el, i) {
    var b = BOX[i], h = ((i * .618034) % 1) * 2 - 1;                 // level in the funnel, -1 top .. 1 bottom
    return { el: el, b: b, h: h, a0: i * 2.39996, w: .55 + ((i * .37) % 1) * .5, rot0: ((i * 97) % 360) - 180,
      rotW: (((i * 13) % 7) - 3) * 9, s: (innerWidth < 768 ? .85 : 1) + ((i * .41) % 1) * (innerWidth < 768 ? .5 : .75), p: 0,
      // Ben, 2.12.2026: while the age question waits, the flowers roam and weave over the whole screen (two slow
      // frequencies per piece, so every path loops differently)
      fx: .16 + ((i * .29) % 1) * .14, fy: .13 + ((i * .53) % 1) * .12, px: (i * 1.13) % 6.28, py: (i * 2.71) % 6.28 };
  });
  var V = { t: 0, appear: 0, R1: 900, Hs: 500, spin: 1, roam: 1, running: false, done: false, L: 0, T: 0, W: 770, H: 1467 };
  function measureVortex(sc) {
    var r = bottle.getBoundingClientRect(), k = (r.height / 1466.98) || .5;
    V.R1 = Math.min(innerWidth * .4, innerHeight * .52, 640) / k;
    V.Hs = innerHeight * .3 / k;
    // the whole viewport in the logo's own units (the bottle is centred and scaled while the intro runs)
    var m = svg.getScreenCTM(); if (!m) return; m = m.inverse();
    var a = svg.createSVGPoint(), b = svg.createSVGPoint(); a.x = 0; a.y = 0; b.x = innerWidth; b.y = innerHeight;
    a = a.matrixTransform(m); b = b.matrixTransform(m);
    V.L = a.x; V.T = a.y; V.W = b.x - a.x; V.H = b.y - a.y;
  }
  function paintVortex() {
    for (var i = 0; i < E.length; i++) {
      var e = E[i], p = e.p, q = 1 - p, a = e.a0 + V.t * e.w * V.spin;
      var r = (V.R1 * (.3 + .7 * (1 - e.h) / 2)) * (1 - p * .6);
      var z = Math.sin(a), depth = .72 + .5 * (z + 1) / 2;
      var vx = C.x + r * Math.cos(a), vy = C.y + e.h * V.Hs + r * .3 * z;
      if (V.roam > 0) {
        var ax = e.px + V.t * e.fx, ay = e.py + V.t * e.fy, m = V.roam;
        var rx = V.L + V.W * (.5 + .44 * Math.sin(ax) + .04 * Math.sin(ax * 2.3 + i)), ry = V.T + V.H * (.5 + .42 * Math.sin(ay) + .05 * Math.cos(ay * 1.7 + i));
        vx = rx * m + vx * (1 - m); vy = ry * m + vy * (1 - m); depth = depth * (1 - m) + .95 * m; z = z * (1 - m) + .5 * m;
      }
      var X = vx * q + e.b.cx * p, Y = vy * q + e.b.cy * p;
      var sc = e.s * depth * q + p, rot = (e.rot0 + V.t * e.rotW) * q;
      e.el.setAttribute("transform", "translate(" + X.toFixed(1) + " " + Y.toFixed(1) + ") rotate(" + rot.toFixed(1) + ") scale(" + sc.toFixed(3) + ") translate(" + (-e.b.cx).toFixed(1) + " " + (-e.b.cy).toFixed(1) + ")");
      e.el.style.opacity = (V.appear * ((.45 + .55 * (z + 1) / 2) * q + p)).toFixed(3);
    }
  }
  function tick(time, dt) { V.t += (dt || 16) / 1000; paintVortex(); }
  function startSwirl() {
    V.running = true; measureVortex();
    gsap.set(wm, { opacity: 0 });
    gsap.ticker.add(tick);
    gsap.to(V, { appear: 1, duration: 1.6, ease: "power2.out" });
  }
  function centreBottle() {
    var r = bottle.getBoundingClientRect(), sc = Math.min(innerWidth < 768 ? 1.9 : 1.15, innerHeight * .78 / r.height);
    gsap.set(bottle, { x: innerWidth / 2 - (r.left + r.width / 2), y: innerHeight / 2 - (r.top + r.height / 2), scale: sc });
  }
  function wordmarkIn(d) {
    var letters = wm.querySelectorAll("path"), line = wm.querySelectorAll("polygon,circle");
    gsap.set(wm, { opacity: 1 });
    gsap.fromTo(letters, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .6, ease: "power2.out", stagger: .025, delay: d || 0 });
    gsap.fromTo(line, { scaleX: 0, transformOrigin: "50% 50%" }, { scaleX: 1, duration: .8, ease: "power3.out", delay: (d || 0) + .15 });
  }
  function land() {                                                    // bottle closed: dock into the hero, open the page
    intro.classList.remove("is-flying"); skipBtn.hidden = true;
    if (intro.contains(document.activeElement) || document.activeElement === document.body) document.getElementById("main").focus({ preventScroll: true });
    gsap.ticker.remove(tick); V.running = false; V.done = true;
    E.forEach(function (e) { e.el.removeAttribute("transform"); e.el.style.opacity = ""; });
    doc.classList.add("intro-out");
    gsap.to(bottle, { x: 0, y: 0, scale: 1, duration: 1.15, ease: "power3.inOut", onComplete: finish });
    setTimeout(function () { hero.classList.add("is-in"); }, 380);
  }
  function finish() {
    gsap.set(bottle, { clearProps: "transform" });
    doc.classList.remove("is-intro", "intro-out"); lockPage(false);
    try { sessionStorage.setItem("benram-seen", "1"); } catch (e) {}
    hero.classList.add("is-in"); breathe();
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  var converging = null;
  function converge(fast) {
    intro.classList.add("is-flying"); skipBtn.hidden = false;
    var tl = gsap.timeline({ onComplete: land });
    // Ben, 30.11.2026: a little longer and more dramatic. The storm winds up harder before the pieces fly home,
    // and the closed bottle holds a beat with its name before it docks
    // Ben, 2.12.2026: on "yes" a storm rises: the roaming pieces are pulled into one whirl, and only then fly home
    tl.to(V, { roam: 0, duration: fast ? .7 : 1.3, ease: "power2.inOut" }, 0);
    tl.to(V, { spin: fast ? 2.2 : 3.6, duration: fast ? .8 : 1.4, ease: "power2.in" }, 0);
    tl.to(E, { p: 1, duration: fast ? 1.5 : 1.95, ease: "power3.inOut", stagger: { each: fast ? .02 : .03, from: "random" } }, fast ? .45 : 1.15);
    tl.add(function () { wordmarkIn(0); }, ">-0.4");
    tl.to(bottle, { scale: "*=1.035", duration: .35, ease: "power2.out", yoyo: true, repeat: 1 }, ">-0.1");
    tl.to({}, { duration: .55 });
    converging = tl;
  }
  function skip() {
    if (!V.running && !converging) return;
    if (converging) converging.kill();
    E.forEach(function (e) { e.p = 1; }); paintVortex();
    gsap.set(wm, { opacity: 1 }); gsap.set(wm.querySelectorAll("path,polygon,circle"), { clearProps: "all" });
    land();
  }
  skipBtn.addEventListener("click", skip);
  addEventListener("keydown", function (e) {
    if (e.key === "Escape" && intro.classList.contains("is-flying")) skip();
    if (e.key !== "Tab" || !doc.classList.contains("is-intro")) return;          // the gate is a modal: Tab cycles inside it
    var f = [].slice.call(intro.querySelectorAll("button")).filter(function (x) { return !x.hidden && !x.closest("[hidden]") && !x.closest(".gone"); });
    if (!f.length) return; var i = f.indexOf(document.activeElement);
    e.preventDefault(); f[e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i + 1) % f.length].focus();
  });

  function staticIntro() {                                              // reduced motion: the question on a still page
    age.hidden = false; setTimeout(function () { age.querySelector("[data-age=yes]").focus(); }, 60);
  }
  function openPageStill() {
    doc.classList.add("intro-out");
    setTimeout(function () { doc.classList.remove("is-intro", "intro-out"); lockPage(false); hero.classList.add("is-in"); if (window.ScrollTrigger) ScrollTrigger.refresh(); }, 350);
    try { if (home) sessionStorage.setItem("benram-seen", "1"); } catch (e) {}
  }
  age.querySelector("[data-age=yes]").addEventListener("click", function () {
    try { sessionStorage.setItem("benram-18", "1"); } catch (e) {}
    age.classList.add("gone"); age.setAttribute("aria-hidden", "true");
    if (still() || !home) { openPageStill(); return; }
    setTimeout(function () { age.hidden = true; }, 420);
    converge(false);
  });
  age.querySelector("[data-age=no]").addEventListener("click", function () {
    age.hidden = true; ageNo.hidden = false; if (V.running) gsap.to(V, { spin: .35, duration: 1.2 });
  });

  if (!home) {
    if (!adult) { doc.classList.add("is-intro"); lockPage(true); staticIntro(); }
  } else if (adult && (seen || location.hash.length > 1)) {   // also a link straight to a section (from the shop)                                            // same visit, back on the home page: no intro
    hero.classList.add("is-in"); gsap.set(wm, { opacity: 1 }); breathe();
  } else {
    doc.classList.add("is-intro"); lockPage(true);
    if (still()) { staticIntro(); }
    else {
      centreBottle(); startSwirl();
      if (adult) { age.hidden = true; setTimeout(function () { converge(true); }, 900); }
      else setTimeout(function () { age.querySelector("[data-age=yes]").focus({ preventScroll: true }); }, 400);
    }
  }
  addEventListener("resize", function () { if (V.running) { gsap.set(bottle, { clearProps: "transform" }); centreBottle(); measureVortex(); } });

  /* ---------- after landing: the bottle breathes, and leans away from the cursor like leaves in a draught ---------- */
  function breathe() {
    if (still()) return;
    // 30.11.2026 (dom-churn): the steady sway is a CSS animation on the `rotate` property (no DOM writes at rest).
    // JS only runs while the cursor is near, and stops as soon as every leaf has settled.
    var ptr = null, running = false;
    var W = E.map(function (e, i) {
      e.el.removeAttribute("transform");
      e.el.style.setProperty("--sa", (.5 + (i % 5) * .18).toFixed(2));
      e.el.style.setProperty("--sdl", (((i * .37) % 1) * .5).toFixed(2) + "s");
      e.el.classList.add("sway");
      return { px: e.b.cx, py: e.b.y + e.b.h, ox: 0, oy: 0, ro: 0, s: "" };
    });
    function tick() {
      if (doc.classList.contains("a11y-still")) ptr = null;
      var moving = false;
      for (var i = 0; i < E.length; i++) {
        var e = E[i], w = W[i], tx = 0, ty = 0, tr = 0;
        if (ptr) {
          var dx = e.b.cx - ptr.x, dy = e.b.cy - ptr.y, d = Math.sqrt(dx * dx + dy * dy), f = Math.max(0, 1 - d / 190);
          if (f > 0) { tx = dx / (d || 1) * 7 * f; ty = dy / (d || 1) * 5 * f; tr = (dx > 0 ? 1 : -1) * 5 * f; }
        }
        w.ox += (tx - w.ox) * .08; w.oy += (ty - w.oy) * .08; w.ro += (tr - w.ro) * .08;
        if (Math.abs(tx - w.ox) > .01 || Math.abs(ty - w.oy) > .01 || Math.abs(tr - w.ro) > .01) moving = true;
        var s = (Math.abs(w.ox) < .01 && Math.abs(w.oy) < .01 && Math.abs(w.ro) < .01) ? "" :
          "translate(" + w.ox.toFixed(2) + " " + w.oy.toFixed(2) + ") rotate(" + w.ro.toFixed(2) + " " + w.px.toFixed(1) + " " + w.py.toFixed(1) + ")";
        if (s !== w.s) { w.s = s; if (s) e.el.setAttribute("transform", s); else e.el.removeAttribute("transform"); }
      }
      if (!moving && !ptr) { gsap.ticker.remove(tick); running = false; }
    }
    function wake() { if (!running) { running = true; gsap.ticker.add(tick); } }
    svg.addEventListener("pointermove", function (ev) {
      if (doc.classList.contains("a11y-still")) return;
      var m = svg.getScreenCTM(); if (!m) return; var pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; pt = pt.matrixTransform(m.inverse());
      ptr = { x: pt.x, y: pt.y }; wake();
    });
    hero.addEventListener("pointerleave", function () { ptr = null; wake(); });
  }

  /* ---------- the corridor (C12): drag with the mouse, buttons, native swipe on touch ---------- */
  (function corridor() {
    var c = document.querySelector("[data-corridor]"), prev = document.querySelector('[data-cor="-1"]'), next = document.querySelector('[data-cor="1"]');
    if (!c || !prev || !next) return;   // 30.11.2026: the home page shows the shop groups as a still grid (Ben: no carousel)
    function step() { var card = c.querySelector(".cat"); return card ? (card.offsetWidth + 16) * 2 : 400; }
    function upd() { var max = c.scrollWidth - c.clientWidth, x = Math.abs(c.scrollLeft); prev.disabled = x < 4; next.disabled = x > max - 4; }
    prev.addEventListener("click", function () { c.scrollBy({ left: step(), behavior: reduced ? "auto" : "smooth" }); });
    next.addEventListener("click", function () { c.scrollBy({ left: -step(), behavior: reduced ? "auto" : "smooth" }); });
    c.addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
    var drag = null;
    c.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" || e.button !== 0) return; drag = { x: e.clientX, s: c.scrollLeft, moved: false }; });
    addEventListener("pointermove", function (e) {
      if (!drag) return; var dx = e.clientX - drag.x;
      if (Math.abs(dx) > 5) { drag.moved = true; c.classList.add("is-drag"); }
      if (drag.moved) c.scrollLeft = drag.s - dx;
    });
    addEventListener("pointerup", function () { if (!drag) return; setTimeout(function () { c.classList.remove("is-drag"); }, 0); drag = null; });
  })();

  /* ---------- the shelf (C4) ---------- */
  (function shelf() {
    var grid = document.querySelector("[data-grid]"), shop = document.querySelector("[data-shop]"), cart = document.querySelector("[data-cart]"); if (!(grid || shop) || !cart) return;
    var count = cart.querySelector(".count"), KEY = "benram-cart", items = [];
    try { items = JSON.parse(sessionStorage.getItem(KEY) || "[]"); } catch (e) {}
    var money = function (v) { return v.toLocaleString("he-IL", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " ₪"; };
    if (grid) grid.innerHTML = window.BENRAM_SHELF.map(function (p, i) {
      var per = (p.price / p.ml * 100).toFixed(2), country = p.origin.split(" · ")[0];
      var ic = function (n) { return '<svg class="ic a16" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
      // Ben, 6.12.2026: same order on every card (as in the shop, _tools/build-shop.py facts_html), the country with its flag
      var FL = { "ישראל": "il", "צרפת": "fr", "יפן": "jp", "ספרד": "es", "איטליה": "it", "סקוטלנד": "scotland", "אנגליה": "gb-eng", "יוון": "gr" };
      var fl = Object.keys(FL).filter(function (k) { return country.indexOf(k) > -1; })[0];
      var mark = fl ? '<svg class="flag" aria-hidden="true"><use href="#i-a-flag-' + FL[fl] + '"/></svg>' : ic("a-world");
      // Ben, 7.12.2026: kosher right under the name (always there, empty when unknown), no % icon
      var kos = '<span class="card-kosher">' + (p.kosher === true ? "<b>" + ic("a-kosher") + "כשר</b>" : p.kosher === false ? '<span class="nk">לא כשר</span>' : "") + "</span>";
      var row2 = (p.kcal ? "<span>" + ic("a-cal") + p.kcal + ' קק"ל ל-100 מ"ל</span>' : "");
      var facts = '<span class="f-row"><span>' + ic("a-volume") + p.ml + ' מ"ל</span><span>' + p.abv + "%</span><span>" + mark + country + "</span></span>" +
        (row2 ? '<span class="f-row">' + row2 + "</span>" : "");
      return '<article class="card reveal" style="--i:' + (i % 3) + '">' +
        '<a class="card-a" href="' + (p.href || "#picks") + '" aria-label="' + p.name + ", " + money(p.price) + '">' +
        '<div class="card-img"><span class="card-pic"><img src="' + (p.src || ((window.BENRAM_URLS && BENRAM_URLS.img) || "images/stock/") + p.img + ".webp") + '" alt="" width="' + p.w + '" height="' + p.h + '" loading="lazy"></span>' + (p.tag ? '<span class="card-tag">' + p.tag + "</span>" : "") + "</div>" +
        '<span class="card-by"></span><h3>' + p.name + '</h3></a>' + kos + '<span class="card-note"></span>' +
        '<span class="card-price"><b>' + money(p.price) + '</b><small>' + money(+per) + ' ל-100 מ"ל</small></span>' +
        '<span class="card-facts ico">' + facts + "</span>" +
        '<button class="card-add" type="button" data-id="' + p.img + '" aria-label="הוספה לסל: ' + p.name + '"><svg class="ic" aria-hidden="true"><use href="#i-bag"/></svg><span>הוספה לסל</span></button></article>';
    }).join("");
    // adding, the badge and the bag itself: js/cart.js (shared by every page)
  })();

  /* ---------- the sentence inks itself, word by word (MV:g48) ---------- */
  (function ink() {
    var h = document.querySelector("[data-ink]"); if (!h) return;
    var words = h.textContent.trim().split(/\s+/);
    h.setAttribute("aria-label", h.textContent.trim());
    h.innerHTML = words.map(function (w) { return '<span class="w" aria-hidden="true"><span class="wi">' + w + "</span></span>"; }).join(" ");
    var spans = [].slice.call(h.querySelectorAll(".w")), inner = h.querySelectorAll(".wi");
    var mono = h.closest(".mono"), art = mono.querySelector(".mono-art");
    if (still() || !window.ScrollTrigger) { mono.classList.add("static"); return; }
    // the words rise out of their own line, one after another, and ink as they land (scrubbed with the scroll)
    gsap.timeline({ scrollTrigger: { trigger: h, start: "top 100%", end: "top 62%", scrub: .4,
        onUpdate: function (st) { var k = Math.round(st.progress * spans.length); spans.forEach(function (s, i) { s.classList.toggle("on", i < k); }); } } })
      .fromTo(inner, { yPercent: 110, rotate: 5 }, { yPercent: 0, rotate: 0, ease: "power3.out", stagger: .18, duration: 1, immediateRender: false });   // hidden only once the line is on its way in, below the fold
    // the leaf: drifts up and turns with the scroll, and sways by itself once it has been drawn
    gsap.fromTo(art, { y: 48 }, { y: -48, ease: "none", scrollTrigger: { trigger: mono, start: "top bottom", end: "bottom top", scrub: true } });   // one container for both leaves
    art.querySelectorAll(".draw").forEach(function (leaf) { leaf.classList.add("leaf-sway"); });   // CSS animation, no per-frame DOM writes
  })();

  /* ---------- house of brands: the route (MV:g45). The path is built from the real dot positions, so it always passes
     through every stop at every width; each stop lights up, and its botanical draws itself, when the line reaches it ---------- */
  (function route() {
    var root = document.querySelector(".route"); if (!root) return;
    var svg = root.querySelector(".route-svg"), path = root.querySelector(".route-line");
    var stops = [].slice.call(root.querySelectorAll(".stop")), dots = stops.map(function (s) { return s.querySelector(".stop-dot"); });
    var arts = stops.map(function (s) { return s.querySelector(".draw"); }), lit = stops.map(function () { return false; });
    var vertical = false;   // phone: the route runs down the page, so its tip follows the reading line, not the section's end
    var F = stops.map(function (s, i) { return i / (stops.length - 1); });   // where along the line each stop sits (0..1)
    function build() {
      var R = root.getBoundingClientRect(), P = dots.map(function (d) { var r = d.getBoundingClientRect(); return [r.left + r.width / 2 - R.left, r.top + r.height / 2 - R.top]; });
      svg.setAttribute("viewBox", "0 0 " + Math.round(R.width) + " " + Math.round(R.height));
      vertical = Math.abs(P[1][0] - P[0][0]) < 4; var d = "M" + P[0][0].toFixed(1) + "," + P[0][1].toFixed(1), ends = [d];
      for (var i = 1; i < P.length; i++) {
        var a = P[i - 1], b = P[i], w = (i % 2 ? 1 : -1);
        // decided per segment: on desktop the timeline snakes over two rows, so one segment (the turn) runs down
        if (Math.abs(b[0] - a[0]) < 4) {
          var my = (b[1] - a[1]) / 2, out = vertical ? 14 * w : (a[0] < R.width / 2 ? -1 : 1) * Math.min(90, R.width * .06);
          d += " C" + (a[0] + out) + "," + (a[1] + my * .6) + " " + (b[0] + out) + "," + (b[1] - my * .6) + " " + b[0] + "," + b[1];
        } else { var mx = (b[0] - a[0]) / 2; d += " C" + (a[0] + mx * .7) + "," + (a[1] - 46 * w) + " " + (b[0] - mx * .7) + "," + (b[1] + 46 * w) + " " + b[0] + "," + b[1]; }
        ends.push(d);
      }
      path.setAttribute("d", d);
      // the segments differ in length (the turn is long), so measure where each stop really falls along the line
      try {
        var tmp = document.createElementNS("http://www.w3.org/2000/svg", "path"); svg.appendChild(tmp);
        var total = path.getTotalLength() || 1;
        F = ends.map(function (s, i) { if (!i) return 0; tmp.setAttribute("d", s); return tmp.getTotalLength() / total; });
        svg.removeChild(tmp);
      } catch (e) {}
    }
    function light(i, on) {
      if (lit[i] === on) return; lit[i] = on; stops[i].classList.toggle("is-lit", on);
      if (on && arts[i]) pen(arts[i], .8);
    }
    build(); addEventListener("resize", build); addEventListener("load", build);
    if (still() || !window.ScrollTrigger) { stops.forEach(function (s, i) { light(i, true); }); gsap.set(path, { drawSVG: "100%" }); return; }
    gsap.set(path, { drawSVG: "0%" });
    ScrollTrigger.create({ trigger: root, start: function () { return vertical ? "top 78%" : "top 72%"; }, end: function () { return vertical ? "bottom 82%" : "bottom 88%"; }, scrub: .5, invalidateOnRefresh: true,
      onRefresh: build,
      onUpdate: function (st) {
        gsap.set(path, { drawSVG: (st.progress * 100).toFixed(2) + "%" });
        stops.forEach(function (s, i) { light(i, st.progress >= F[i] * .98 - .01); });
      } });
  })();

  /* ---------- inspired by the logo (Ben, 2.12.2026): each tool stands beside its box, both white. When the pair is really in
     view, a botanical leaves the small logo for the tool and the lily leaves it for the box, and at the touch both get
     dressed at once (the print blooms out of the landing spot). Each mark starts at the exact place and size of the same
     botanical in the small logo, so the logo loses the piece as it flies ---------- */
  (function pour() {
    var root = document.querySelector(".pour"), src = root && root.querySelector(".pour-src"); if (!src) return;
    src.innerHTML = window.BENRAM_LOGO || "";
    var mini = src.querySelector("svg"); mini.setAttribute("aria-hidden", "true"); mini.setAttribute("focusable", "false"); mini.removeAttribute("role"); mini.removeAttribute("aria-label");
    var VBW = 770.78, kits = [].slice.call(root.querySelectorAll(".kit"));
    function at(el) { var x = 0, y = 0; while (el && el !== root) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return { x: x, y: y }; }
    function prep(m) {
      var d = m.querySelector(".draw"), vb = d.getAttribute("viewBox").split(" ").map(Number);
      m.style.aspectRatio = vb[2] + " / " + vb[3];
      d.classList.remove("is-pen"); gsap.set(d.querySelectorAll("path,polygon,circle"), { drawSVG: "100%" });
      return { m: m, vb: vb, home: mini.querySelector('.el[data-el="' + m.dataset.draw + '"]') };
    }
    // the mark is centred on its spot by a CSS translate (-50% -50%), which offsetLeft does not see
    function from(M) {
      var s = at(src), t = at(M.m), q = src.offsetWidth / VBW, w = M.m.offsetWidth || 1, h = M.m.offsetHeight || 1;
      var x = s.x + M.vb[0] * q - (t.x - w / 2), y = s.y + M.vb[1] * q - (t.y - h / 2);
      // phone: the kits stand one under the other, so a far one gets a shorter flight from above
      if (y < -innerHeight * .6) { x *= .3; y = -innerHeight * .35; }
      return { x: x, y: y, scale: M.vb[2] * q / w };
    }
    if (still() || !window.ScrollTrigger) { kits.forEach(function (k) { k.classList.add("is-dressed"); }); return; }
    var LAND = .85;   // Ben, 6.12.2026: "it takes the tools long to get dressed"
    kits.forEach(function (kit, k) {
      var marks = [].slice.call(kit.querySelectorAll(".pour-mark")).map(prep), prints = kit.querySelectorAll(".kit-print");
      var tl = gsap.timeline({ paused: true, onComplete: function () { kit.classList.add("is-dressed"); } });
      marks.forEach(function (M, j) {
        var t0 = j * .12, lily = M.m.dataset.draw === "21", spin = [-24, 18][j];
        tl.set(M.m, { autoAlpha: 1 }, t0).set(M.home, { opacity: 0 }, t0)
          .fromTo(M.m, { x: function () { return from(M).x; } }, { x: 0, duration: LAND, ease: "power1.inOut" }, t0)
          .fromTo(M.m, { y: function () { return from(M).y; } }, { y: 0, duration: LAND, ease: "power2.in" }, t0)
          .fromTo(M.m, { scale: function () { return from(M).scale; } }, { scale: 1, duration: LAND, ease: "power1.inOut" }, t0)
          .to(M.m, { keyframes: { rotation: [0, spin, 0], easeEach: "sine.inOut" }, duration: LAND, ease: "none" }, t0);
        if (lily) tl.fromTo(M.m, { "--lily": "#d75227" }, { "--lily": "#054959", duration: LAND * .3, ease: "none", immediateRender: false }, t0 + LAND * .5);
        // the touch: the print blooms out of the spot, fast, so it reads as "suddenly dressed"
        var p = prints[j], o = " at " + p.style.getPropertyValue("--x") + " " + p.style.getPropertyValue("--y") + ")";
        tl.fromTo(p, { clipPath: "circle(0%" + o }, { clipPath: "circle(150%" + o, duration: .5, ease: "power3.out", immediateRender: false }, t0 + LAND * .96)
          .to(M.m, { autoAlpha: 0, duration: .25, ease: "none" }, t0 + LAND * 1.02);
      });
      // a beat of white once the pair is really seen, then the flight
      ScrollTrigger.create({ trigger: kit.querySelector(".kit-img"), start: "top 75%", once: true,
        onEnter: function () { gsap.delayedCall(.15 + (innerWidth >= 768 ? k * .15 : 0), function () { tl.invalidate().restart(); }); } });
    });
  })();

  /* ---------- the BENRAM box clip: plays once on view, pauses off view; the toolbar's stop-motion switch stops it (WCAG 2.2.2) ---------- */
  (function gift() {
    var v = document.querySelector(".gift-vid"), held = false; if (!v) return;
    if (still() || !("IntersectionObserver" in window)) { v.poster = v.dataset.still; return; }
    new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (x.isIntersecting) { if (!held && !v.ended) { v.preload = "auto"; v.play().catch(function () {}); } }
        else if (!v.paused) v.pause();
      });
    }, { threshold: .6 }).observe(v);
    document.addEventListener("a11y:still", function (e) { if (e.detail) { held = true; v.pause(); v.poster = v.dataset.still; } });
  })();

  /* ---------- reveal base layer ---------- */
  (function revealAll() {
    var els = document.querySelectorAll(".reveal:not(.is-in)");
    if (reduced || !("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("is-in"); io.unobserve(x.target); } }); }, { threshold: .12 });
    els.forEach(function (el) { io.observe(el); });
    document.addEventListener("focusin", function (e) { var r = e.target.closest && e.target.closest(".reveal"); if (r) r.classList.add("is-in"); });
  })();

  /* ---------- newsletter ---------- */
  (function () {
    var f = document.querySelector(".ft-form"), i = f.querySelector("input"), m = f.querySelector(".ft-msg");
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(i.value.trim())) { m.className = "ft-msg err"; m.textContent = "נראה שחסר משהו בכתובת. אפשר לבדוק שוב?"; i.setAttribute("aria-invalid", "true"); i.focus(); return; }
      i.removeAttribute("aria-invalid");
      var ok = f.querySelector("#nc");   // consent: unchecked by default, required before sending (Spam Law, sec. 30A)
      if (ok && !ok.checked) { m.className = "ft-msg err"; m.textContent = "כדי להצטרף צריך לסמן שמסכימים לקבל מיילים."; ok.setAttribute("aria-invalid", "true"); ok.focus(); return; }
      if (ok) ok.removeAttribute("aria-invalid"); m.className = "ft-msg"; m.textContent = "נרשמתם. הבקבוקים החדשים יגיעו אליכם למייל."; f.reset();
    });
  })();

  /* ---------- back to the top (Ben, 2.12.2026), with the lead flower ---------- */
  document.querySelectorAll("[data-top]").forEach(function (b) {
    b.addEventListener("click", function () { scrollTo({ top: 0, behavior: still() ? "auto" : "smooth" }); var l = document.querySelector(".hd a"); if (l) setTimeout(function () { l.focus({ preventScroll: true }); }, still() ? 0 : 700); });
  });

  /* ---------- cookies (Ben, 2.12.2026): a quiet card after the age gate, and a footer link that reopens it.
     Only the necessary ones by default; statistics and marketing only on consent ---------- */
  (function cookies() {
    var box = document.getElementById("cookie"); if (!box) return;
    var opts = box.querySelector(".cookie-opts"), KEY = "benram-cookies";
    function get() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
    function put(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} box.hidden = true; delete box.dataset.asked; }
    function open(full) {
      var v = get() || {}; box.querySelectorAll("[data-ck]").forEach(function (c) { c.checked = !!v[c.dataset.ck]; });
      opts.hidden = !full; box.hidden = false;
    }
    box.querySelector("[data-ck-all]").addEventListener("click", function () { put({ stats: true, ads: true }); });
    box.querySelector("[data-ck-save]").addEventListener("click", function () {
      var v = {}; box.querySelectorAll("[data-ck]").forEach(function (c) { v[c.dataset.ck] = !opts.hidden && c.checked; }); put(v);
    });
    box.querySelector("[data-ck-set]").addEventListener("click", function () { opts.hidden = false; box.querySelector("[data-ck-save]").textContent = "שמירת הבחירה"; });
    document.querySelectorAll("[data-cookies]").forEach(function (b) { b.addEventListener("click", function () { open(true); box.dataset.asked = "1"; box.classList.remove("is-tucked"); box.querySelector("[data-ck-save]").textContent = "שמירת הבחירה"; }); });
    var foot = document.querySelector("footer.ft");
    // tucked whenever any of the footer is on screen; measured on every scroll and resize too, so a jump straight to the
    // bottom (a short page, a link to the footer) never shows the card over the credit line for a frame
    function tuck() { if (foot && !box.dataset.asked) box.classList.toggle("is-tucked", foot.getBoundingClientRect().top < innerHeight); }
    if (foot) { tuck(); addEventListener("scroll", tuck, { passive: true }); addEventListener("resize", tuck); if ("ResizeObserver" in window) new ResizeObserver(tuck).observe(document.body); }
    if (get()) return;
    (function wait() { if (doc.classList.contains("is-intro")) return setTimeout(wait, 600); setTimeout(function () { if (!get()) open(false); }, 1200); })();
  })();
})();
