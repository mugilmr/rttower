/* RT Tower & Lodge — site behaviour. Contact details and prices live in js/config.js */
(function () {
  "use strict";
  var C = window.LODGE || {};
  var doc = document.documentElement;
  doc.classList.add("js");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var rupee = function (n) { return "₹" + Number(n).toLocaleString("en-IN"); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ---------- Contact links from config ---------- */
  function applyContacts() {
    $$("[data-tel]").forEach(function (a) { a.href = "tel:+" + C.phone; });
    $$("[data-wa]").forEach(function (a) { a.href = "https://wa.me/" + C.phone; });
    var others = C.otherPhones || [];
    $$("[data-other-phones]").forEach(function (el) {
      el.innerHTML = others.map(function (p) { return ', <a href="tel:+' + esc(p.tel) + '">' + esc(p.display) + "</a>"; }).join("");
    });
    if (C.googleRating) $$("[data-rating]").forEach(function (el) { el.textContent = C.googleRating; });
    if (C.googleReviewCount) $$("[data-review-count]").forEach(function (el) { el.textContent = C.googleReviewCount; });
  }

  /* ---------- Prices & booking status ---------- */
  var state = {
    status: (C.status || "open").toLowerCase(),
    prices: Object.assign({ ac: 1400, nonac: 1100, economy: 500, extraBed: 200 }, C.prices || {}),
    notice: C.notice || "",
    blocked: parseRanges(C.blockedDates || [])
  };

  function parseDate(s) {
    var m = String(s || "").trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (!m) {
      m = String(s || "").trim().match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/); // 05/12/2026 (day first)
      if (!m) return null;
      return new Date(+m[3], +m[2] - 1, +m[1]);
    }
    return new Date(+m[1], +m[2] - 1, +m[3]);
  }
  function parseRanges(list) {
    var out = [];
    list.forEach(function (item) {
      var parts = String(item).split(/\s+to\s+|\s+–\s+|\s+-\s+/i);
      var a = parseDate(parts[0]), b = parseDate(parts[1] || parts[0]);
      if (a && b) out.push([a, b]);
    });
    return out;
  }

  function renderStatus() {
    var st = state.status;
    $$("[data-price]").forEach(function (el) {
      var key = el.getAttribute("data-price");
      var priceBox = el.closest(".price");
      if (key !== "extraBed" && st !== "open") {
        el.textContent = st === "closed" ? "Call to check" : "Call for today's rate";
        if (priceBox) priceBox.classList.add("call");
      } else {
        el.textContent = rupee(state.prices[key]);
        if (priceBox) priceBox.classList.remove("call");
      }
    });
    $$("[data-price-unit]").forEach(function (el) { el.hidden = st !== "open"; });

    var strip = $("#status-strip");
    var tel = '<a href="tel:+' + C.phone + '">' + esc(C.phoneDisplay) + "</a>";
    var msg = "";
    if (state.notice) msg = esc(state.notice) + " · " + tel;
    else if (st === "call") msg = "Marriage season: rates change daily. Call or WhatsApp " + tel + " for today's rate.";
    else if (st === "closed") msg = "We're fully booked right now. Call " + tel + " to check for openings.";
    strip.classList.toggle("closed", st === "closed");
    if (msg) {
      strip.innerHTML = msg; strip.hidden = false;
      document.body.classList.add("has-strip");
      document.body.style.setProperty("--strip-h", strip.offsetHeight + "px");
    } else {
      strip.hidden = true; document.body.classList.remove("has-strip");
    }
    if (typeof updateForm === "function") updateForm();
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* Google Sheet override (Publish to web → CSV). Columns: setting, value */
  function loadSheet() {
    if (!C.sheetCsvUrl) return;
    var url = C.sheetCsvUrl + (C.sheetCsvUrl.indexOf("?") > -1 ? "&" : "?") + "t=" + Date.now();
    fetch(url, { cache: "no-store" }).then(function (r) { return r.ok ? r.text() : ""; }).then(function (txt) {
      if (!txt) return;
      var blocked = [];
      txt.split(/\r?\n/).forEach(function (line) {
        var cells = splitCsv(line); if (cells.length < 2) return;
        var k = cells[0].trim().toLowerCase().replace(/[\s-]+/g, "_"), v = cells[1].trim();
        if (!v) return;
        var n = parseInt(v.replace(/[^\d]/g, ""), 10);
        if (k === "status") state.status = /close|full/i.test(v) ? "closed" : /call/i.test(v) ? "call" : "open";
        else if (k === "ac_price" && n) state.prices.ac = n;
        else if ((k === "nonac_price" || k === "non_ac_price") && n) state.prices.nonac = n;
        else if (k === "economy_price" && n) state.prices.economy = n;
        else if (k === "extra_bed" && n) state.prices.extraBed = n;
        else if (k === "notice") state.notice = v;
        else if (k === "blocked") blocked.push(v);
      });
      if (blocked.length) state.blocked = parseRanges(blocked);
      renderStatus();
    }).catch(function () { /* keep defaults from config.js */ });
  }
  function splitCsv(line) {
    var out = [], cur = "", q = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
      else if (ch === '"') q = true; else if (ch === ",") { out.push(cur); cur = ""; } else cur += ch;
    }
    out.push(cur); return out;
  }

  /* ---------- Header, menu, action bar, hero parallax ---------- */
  var header = $("#top-bar"), nav = $("#nav"), menuBtn = $("#menu-btn"), bar = $("#action-bar");
  var heroImg = $(".hero-media img"), hero = $(".hero");
  menuBtn.addEventListener("click", function () {
    var open = !nav.classList.contains("open");
    nav.classList.toggle("open", open); header.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menuBtn.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
  });
  $$("#nav a").forEach(function (a) { a.addEventListener("click", function () { if (nav.classList.contains("open")) menuBtn.click(); }); });

  /* ---------- Scroll story: the building lights up ---------- */
  var story = $("#story"), stage = $(".stage"), svg = $("#building");
  var ROOMS = [];
  (function buildWindows() {
    var g = $("#windows"), ns = "http://www.w3.org/2000/svg", html = "";
    var w = 26, gap = (228 - 7 * w) / 6;
    function add(num, type, x, y, ww, hh) {
      ROOMS.push({ num: num, type: type });
      html += '<rect class="win ' + type + '" data-n="' + num + '" x="' + x.toFixed(1) + '" y="' + y + '" width="' + ww + '" height="' + hh + '" rx="2"/>' +
        '<text class="win-n" data-n="' + num + '" x="' + (x + ww / 2).toFixed(1) + '" y="' + (y + hh + 10) + '" text-anchor="middle">' + num + "</text>";
    }
    add("001", "eco", 140, 468, 36, 40);
    add("002", "eco", 244, 468, 36, 40);
    for (var i = 0; i < 7; i++) add("10" + (i + 1), "non", 96 + i * (w + gap), 280, w, 46);
    add("201", "non", 96, 194, w, 46);
    add("301", "non", 96, 110, w, 44);
    for (var j = 1; j < 7; j++) add("20" + (j + 1), "ac", 96 + j * (w + gap), 194, w, 46);
    g.innerHTML = html;
    var stars = "";
    for (var s = 0; s < 46; s++) {
      var sx = (s * 97.3) % 420, sy = (s * 53.7) % 300;
      stars += '<circle cx="' + sx.toFixed(1) + '" cy="' + sy.toFixed(1) + '" r="' + (s % 3 === 0 ? 1.6 : 1) + '"/>';
    }
    $("#stars").innerHTML = stars;
    void ns;
  })();
  var winEls = {}, numEls = {};
  $$("#windows .win").forEach(function (el) { winEls[el.getAttribute("data-n")] = el; });
  $$("#windows .win-n").forEach(function (el) { numEls[el.getAttribute("data-n")] = el; });
  var steps = $$(".step"), car = $("#car"), litCount = $("#lit-count");
  // segments: [start, end, first index, count]
  var SEG = [[0.12, 0.28, 0, 2], [0.30, 0.58, 2, 9], [0.60, 0.84, 11, 6]];
  var lastLit = -1, lastStep = -1;
  function storyProgress() {
    var r = story.getBoundingClientRect();
    return clamp(-r.top / (r.height - window.innerHeight), 0, 1);
  }
  function renderStory(p) {
    var lit = 0;
    SEG.forEach(function (s) { lit += Math.round(clamp((p - s[0]) / (s[1] - s[0]), 0, 1) * s[3]); });
    if (lit !== lastLit) {
      ROOMS.forEach(function (room, i) {
        var on = i < lit;
        winEls[room.num].classList.toggle("on", on);
        numEls[room.num].classList.toggle("on", on);
      });
      litCount.textContent = lit; lastLit = lit;
    }
    var step = p < 0.1 ? 0 : p < 0.29 ? 1 : p < 0.59 ? 2 : p < 0.86 ? 3 : 4;
    if (step !== lastStep) { steps.forEach(function (el, i) { el.classList.toggle("is-active", i === step); }); lastStep = step; }
    stage.style.setProperty("--night", clamp(p * 1.5, 0, 1).toFixed(3));
    stage.style.setProperty("--p", p.toFixed(4));
    svg.classList.toggle("lit-door", p > 0.04);
    car.setAttribute("transform", "translate(" + (-90 + p * 600).toFixed(1) + " 0)");
  }

  /* ---------- One scroll loop for everything ---------- */
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle("solid", y > 40);
    var heroH = hero.offsetHeight;
    bar.classList.toggle("show", y > heroH * 0.6);
    var sr = story.getBoundingClientRect();
    bar.classList.toggle("in-story", sr.top <= 1 && sr.bottom >= window.innerHeight - 1);
    if (!reduce && y < heroH) heroImg.style.setProperty("--hero-y", (y * 0.3).toFixed(1) + "px");
    if (!reduce) renderStory(storyProgress());
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  if (reduce) { renderStory(1); steps.forEach(function (el) { el.classList.add("is-active"); }); }

  /* ---------- Reveal + counters ---------- */
  if ("IntersectionObserver" in window && !reduce) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        revealObserver.unobserve(e.target);
        var c = e.target.querySelector(".count"); if (c) countUp(c);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    $$(".reveal").forEach(function (el, i) {
      el.style.transitionDelay = ((i % 3) * 70) + "ms";
      revealObserver.observe(el);
    });
  } else { $$(".reveal").forEach(function (el) { el.classList.add("in"); }); }
  function countUp(el) {
    var to = +el.getAttribute("data-to"), t0 = performance.now(), d = 900;
    (function f(t) { var k = clamp((t - t0) / d, 0, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0);
  }

  /* ---------- Gallery + lightbox ---------- */
  var PHOTOS = [
    ["building-sky", "RT Tower", 800, 688],
    ["room-ac-white", "AC room", 600, 800],
    ["reception", "Reception", 600, 800],
    ["room-ac-door", "Double room, fresh white linen", 800, 600],
    ["room-fan", "Non-AC room", 498, 800],
    ["corridor", "First-floor corridor", 600, 800],
    ["room-ac-window", "AC room", 600, 800],
    ["room-plant", "Made up for your arrival", 600, 800],
    ["reception-2", "Front desk", 600, 800],
    ["room-ac", "AC room", 800, 600],
    ["corridor-2", "Clean, bright corridors", 600, 800],
    ["room-gold", "Double room", 600, 800],
    ["building-sunset", "Evening at RT Tower", 800, 451]
  ];
  var track = $("#gal-track");
  track.innerHTML = PHOTOS.map(function (p, i) {
    return '<button class="gal-item" data-i="' + i + '"><div class="ph" style="--ar:' + p[2] + '/' + p[3] + '"><img src="img/' + p[0] + '-sm.webp" alt="' + p[1] + '" width="' + p[2] + '" height="' + p[3] + '" loading="lazy" decoding="async"></div><span>' + p[1] + "</span></button>";
  }).join("");
  function slide(dir) { track.scrollBy({ left: dir * Math.min(track.clientWidth * 0.8, 600), behavior: reduce ? "auto" : "smooth" }); }
  $("#gal-prev").addEventListener("click", function () { slide(-1); });
  $("#gal-next").addEventListener("click", function () { slide(1); });
  track.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") { e.preventDefault(); slide(1); } if (e.key === "ArrowLeft") { e.preventDefault(); slide(-1); } });

  var lb = $("#lightbox"), lbImg = $("#lb-img"), lbCap = $("#lb-cap"), cur = 0;
  function show(i) {
    cur = (i + PHOTOS.length) % PHOTOS.length;
    lbImg.src = "img/" + PHOTOS[cur][0] + "-lg.webp"; lbImg.alt = PHOTOS[cur][1];
    lbCap.textContent = PHOTOS[cur][1] + "  ·  " + (cur + 1) + " / " + PHOTOS.length;
  }
  track.addEventListener("click", function (e) {
    var b = e.target.closest(".gal-item"); if (!b) return;
    show(+b.getAttribute("data-i"));
    if (lb.showModal) lb.showModal(); else lb.setAttribute("open", "");
  });
  $("#lb-close").addEventListener("click", function () { lb.close(); });
  $("#lb-prev").addEventListener("click", function () { show(cur - 1); });
  $("#lb-next").addEventListener("click", function () { show(cur + 1); });
  lb.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") show(cur + 1); if (e.key === "ArrowLeft") show(cur - 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
  var tx = 0;
  lb.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) { var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); });

  /* ---------- Map (loads only when tapped, keeps the page fast) ---------- */
  $("#map-load").addEventListener("click", function () {
    var f = document.createElement("iframe");
    f.src = C.mapEmbed; f.title = "Map showing RT Tower & Lodge"; f.loading = "lazy";
    f.referrerPolicy = "no-referrer-when-downgrade"; f.allowFullscreen = true;
    var box = $("#map-box"); box.innerHTML = ""; box.appendChild(f);
  });
  $("#copy-address").addEventListener("click", function (e) {
    var btn = e.currentTarget;
    var done = function () { btn.textContent = "Address copied"; setTimeout(function () { btn.textContent = "Copy address"; }, 2200); };
    try { navigator.clipboard.writeText(C.name + ", " + C.address).then(done, function () { btn.textContent = C.address; }); }
    catch (err) { btn.textContent = C.address; }
  });

  /* ---------- Booking form → WhatsApp ---------- */
  var form = $("#book-form"), fin = $("#f-in"), fout = $("#f-out"), ftype = $("#f-type"),
      frooms = $("#f-rooms"), fpers = $("#f-persons"), note = $("#form-note"),
      submitBtn = $("#f-submit"), callBtn = $("#f-call");
  var iso = function (d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  var today = new Date(); today.setHours(0, 0, 0, 0);
  fin.min = iso(today);
  fout.min = iso(new Date(today.getTime() + 864e5));
  fin.addEventListener("change", function () {
    var d = parseDate(fin.value); if (!d) return;
    var next = new Date(d.getTime() + 864e5); fout.min = iso(next);
    var o = parseDate(fout.value); if (!o || o <= d) fout.value = iso(next);
    updateForm();
  });
  [fout, ftype, frooms, fpers].forEach(function (el) { el.addEventListener("input", updateForm); el.addEventListener("change", updateForm); });
  $$("[data-step-btn]").forEach(function (b) {
    b.addEventListener("click", function () {
      var inp = document.getElementById(b.getAttribute("data-step-btn"));
      inp.value = clamp((+inp.value || 0) + (+b.getAttribute("data-d")), +inp.min, +inp.max); updateForm();
    });
  });
  $$("[data-pick]").forEach(function (b) {
    b.addEventListener("click", function () {
      ftype.value = b.getAttribute("data-pick");
      if (/Economy/.test(ftype.value)) { fpers.value = Math.max(1, +frooms.value || 1); }
      updateForm();
      $("#book").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      setTimeout(function () { $("#f-name").focus({ preventScroll: true }); }, reduce ? 0 : 700);
    });
  });

  function nightsBetween(a, b) { return Math.round((b - a) / 864e5); }
  function blockedHit(a, b) {
    return state.blocked.some(function (r) { return a <= r[1] && b > r[0]; });
  }
  var mustCall = false;
  function updateForm() {
    var rooms = Math.max(1, +frooms.value || 1), pers = Math.max(1, +fpers.value || 1);
    var type = ftype.value, a = parseDate(fin.value), b = parseDate(fout.value);
    var msgs = [], warn = false;
    mustCall = false;
    if (state.status === "closed") { msgs.push("We're fully booked right now. Please call us to check for openings."); warn = true; mustCall = true; }
    else if (a && b && b > a && blockedHit(a, b)) { msgs.push("Your dates fall on peak days. Please call us to book these dates."); warn = true; mustCall = true; }
    if (a && b && b > a) { var n = nightsBetween(a, b); msgs.unshift(n + (n === 1 ? " night" : " nights") + "."); }
    if (/Economy/.test(type)) {
      if (pers > rooms) { msgs.push("Economy rooms are for 1 person each. For " + pers + " persons, choose " + pers + " rooms or an AC / Non-AC room."); warn = true; }
    } else {
      var extra = Math.max(0, pers - rooms * 2);
      if (extra > 0) msgs.push("That's " + extra + " extra bed" + (extra > 1 ? "s" : "") + " at " + rupee(state.prices.extraBed) + " each.");
    }
    if (state.status === "call" && !mustCall) msgs.push("Rates change in marriage season. We'll tell you today's rate on WhatsApp.");
    note.textContent = msgs.join(" ");
    note.classList.toggle("warn", warn);
    submitBtn.hidden = mustCall; callBtn.hidden = !mustCall;
  }

  function setErr(name, on) {
    var f = form.querySelector('[data-err="' + name + '"]').closest(".field");
    f.classList.toggle("invalid", on); return on;
  }
  $$("#book-form input").forEach(function (i) { i.addEventListener("input", function () { var f = i.closest(".field"); if (f) f.classList.remove("invalid"); }); });
  function fmt(d) { return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }); }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("#f-name").value.trim(), phone = $("#f-phone").value.replace(/[^\d]/g, "");
    var a = parseDate(fin.value), b = parseDate(fout.value);
    var bad = false;
    bad = setErr("name", !name) || bad;
    bad = setErr("phone", phone.length < 10 || phone.length > 12) || bad;
    bad = setErr("checkin", !a) || bad;
    bad = setErr("checkout", !b || !a || b <= a) || bad;
    if (bad) { var first = form.querySelector(".invalid input"); if (first) first.focus(); return; }
    updateForm(); if (mustCall) return;
    var rooms = Math.max(1, +frooms.value || 1), pers = Math.max(1, +fpers.value || 1);
    var extra = /Economy/.test(ftype.value) ? 0 : Math.max(0, pers - rooms * 2);
    var n = nightsBetween(a, b);
    var text = [
      "Vanakkam RT Tower & Lodge,",
      "I'd like to book a room.",
      "",
      "Name: " + name,
      "Phone: " + phone,
      "Check-in: " + fmt(a),
      "Check-out: " + fmt(b) + " (" + n + (n === 1 ? " night" : " nights") + ")",
      "Room type: " + ftype.value,
      "Rooms: " + rooms,
      "Persons: " + pers + (extra ? " (" + extra + " extra bed" + (extra > 1 ? "s" : "") + ")" : ""),
      "",
      "Please confirm availability and the advance amount."
    ].join("\n");
    var url = "https://wa.me/" + C.phone + "?text=" + encodeURIComponent(text);
    var w = null; try { w = window.open(url, "_blank"); if (w) w.opener = null; } catch (err) { w = null; }
    if (!w) window.location.href = url;
  });

  /* ---------- Start ---------- */
  $("#year").textContent = new Date().getFullYear();
  applyContacts();
  renderStatus();
  loadSheet();
  onScroll();
})();
