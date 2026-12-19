/* National Park Roofing — concept demo. The estimate form is client-side only. */
(function () {
  "use strict";

  var form = document.getElementById("estimate-form");
  var confirmCard = document.getElementById("confirm-card");
  var resetBtn = document.getElementById("reset-btn");
  if (!form || !confirmCard) return;

  var fields = {
    name: { el: document.getElementById("f-name"), err: document.getElementById("e-name") },
    phone: { el: document.getElementById("f-phone"), err: document.getElementById("e-phone") },
    email: { el: document.getElementById("f-email"), err: document.getElementById("e-email") },
    service: { el: document.getElementById("f-service"), err: document.getElementById("e-service") },
    city: { el: document.getElementById("f-city"), err: document.getElementById("e-city") },
    notes: { el: document.getElementById("f-notes"), err: null }
  };

  function digits(s) { return (s || "").replace(/\D/g, ""); }

  function formatPhone(s) {
    var d = digits(s);
    if (d.length === 11 && d.charAt(0) === "1") d = d.slice(1);
    if (d.length === 10) return "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6);
    return (s || "").trim();
  }

  function setError(key, msg) {
    var f = fields[key];
    if (msg) {
      f.el.classList.add("invalid");
      f.el.setAttribute("aria-invalid", "true");
      if (f.err) { f.err.textContent = msg; f.err.hidden = false; }
    } else {
      f.el.classList.remove("invalid");
      f.el.removeAttribute("aria-invalid");
      if (f.err) { f.err.textContent = ""; f.err.hidden = true; }
    }
  }

  function validate() {
    var firstBad = null;
    var v = {};
    Object.keys(fields).forEach(function (k) { v[k] = (fields[k].el.value || "").trim(); });

    function fail(key, msg) { setError(key, msg); if (!firstBad) firstBad = fields[key].el; }

    if (v.name.length < 2) fail("name", "Please enter your name."); else setError("name", "");

    var d = digits(v.phone);
    if (!v.phone) fail("phone", "Please enter a phone number.");
    else if (!(d.length === 10 || (d.length === 11 && d.charAt(0) === "1"))) fail("phone", "Enter a 10-digit phone number.");
    else setError("phone", "");

    if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) fail("email", "That email doesn't look right.");
    else setError("email", "");

    if (!v.service) fail("service", "Please choose a service."); else setError("service", "");
    if (v.city.length < 2) fail("city", "Please enter the property city or zip."); else setError("city", "");

    return { ok: !firstBad, firstBad: firstBad, values: v };
  }

  ["name", "phone", "email", "service", "city"].forEach(function (k) {
    fields[k].el.addEventListener("input", function () {
      if (fields[k].el.classList.contains("invalid")) validate();
    });
    fields[k].el.addEventListener("change", function () {
      if (fields[k].el.classList.contains("invalid")) validate();
    });
  });

  function put(key, text) {
    var nodes = confirmCard.querySelectorAll('[data-sum="' + key + '"]');
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = text;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var r = validate();
    if (!r.ok) { r.firstBad.focus(); return; }
    var v = r.values;
    put("name", v.name);
    put("first", v.name.split(/\s+/)[0]);
    put("phone", formatPhone(v.phone));
    put("email", v.email || "—");
    put("service", v.service);
    put("city", v.city);
    put("notes", v.notes || "—");
    var now = new Date();
    put("time", now.toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + " CT");
    form.hidden = true;
    confirmCard.hidden = false;
    confirmCard.focus({ preventScroll: true });
    confirmCard.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  resetBtn.addEventListener("click", function () {
    form.reset();
    Object.keys(fields).forEach(function (k) { if (fields[k].err) setError(k, ""); });
    confirmCard.hidden = true;
    form.hidden = false;
    fields.name.el.focus();
  });

  // Service cards / gutter buttons preselect the matching service in the form.
  var links = document.querySelectorAll("[data-service]");
  for (var i = 0; i < links.length; i++) {
    links[i].addEventListener("click", function () {
      var want = this.getAttribute("data-service");
      if (!confirmCard.hidden) { confirmCard.hidden = true; form.hidden = false; }
      var sel = fields.service.el;
      for (var j = 0; j < sel.options.length; j++) {
        if (sel.options[j].text === want) { sel.selectedIndex = j; break; }
      }
    });
  }
})();

/* Google review "Read full review" toggles */
(function () {
  document.querySelectorAll(".review-more").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.parentElement.querySelector(".review-text");
      var open = text.classList.toggle("expanded");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? "Show less" : "Read full review";
    });
  });
})();

/* Gallery lightbox: click/tap to open, swipe, arrows, keyboard, backdrop close */
(function () {
  "use strict";
  var lb = document.getElementById("lightbox");
  if (!lb) return;
  var items = Array.prototype.slice.call(document.querySelectorAll(".lb-item img"));
  if (!items.length) return;
  var img = document.getElementById("lb-img");
  var caption = document.getElementById("lb-caption");
  var count = document.getElementById("lb-count");
  var stage = document.getElementById("lb-stage");
  var btnClose = document.getElementById("lb-close");
  var btnPrev = document.getElementById("lb-prev");
  var btnNext = document.getElementById("lb-next");
  var index = 0;
  var lastFocus = null;
  var scrollY = 0;

  items.forEach(function (im, i) {
    var fig = im.closest(".lb-item");
    fig.setAttribute("tabindex", "0");
    fig.setAttribute("role", "button");
    fig.setAttribute("aria-label", "View photo full screen: " + (im.getAttribute("alt") || "gallery photo"));
    fig.addEventListener("click", function () { open(i); });
    fig.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); }
    });
  });

  function show(i, dir) {
    index = (i + items.length) % items.length;
    var src = items[index];
    var apply = function () {
      img.src = src.currentSrc || src.src;
      img.alt = src.getAttribute("alt") || "";
      caption.textContent = src.getAttribute("alt") || "";
      count.textContent = (index + 1) + " / " + items.length;
      img.style.transform = "";
      img.style.opacity = "1";
    };
    if (dir) {
      img.style.opacity = "0";
      img.style.transform = "translateX(" + (dir > 0 ? "-40px" : "40px") + ")";
      setTimeout(function () {
        apply();
        img.style.transform = "translateX(" + (dir > 0 ? "40px" : "-40px") + ")";
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { img.style.transform = ""; });
        });
      }, 120);
    } else {
      apply();
    }
    // preload neighbors
    [index + 1, index - 1].forEach(function (n) {
      var p = new Image();
      var it = items[(n + items.length) % items.length];
      p.src = it.currentSrc || it.src;
    });
  }

  function open(i) {
    lastFocus = document.activeElement;
    scrollY = window.scrollY || window.pageYOffset;
    lb.hidden = false;
    document.body.classList.add("lb-open");
    document.body.style.top = "-" + scrollY + "px";
    document.body.style.position = "fixed";
    document.body.style.width = "100%";
    show(i, 0);
    btnClose.focus();
  }

  function close() {
    if (lb.hidden) return;
    lb.hidden = true;
    document.body.classList.remove("lb-open");
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.width = "";
    var root = document.documentElement;
    var prevBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, scrollY);
    root.style.scrollBehavior = prevBehavior;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function next() { show(index + 1, 1); }
  function prev() { show(index - 1, -1); }

  btnClose.addEventListener("click", close);
  btnNext.addEventListener("click", next);
  btnPrev.addEventListener("click", prev);

  lb.addEventListener("click", function (e) {
    if (e.target === lb || e.target === stage) close();
  });

  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); next(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
    else if (e.key === "Tab") {
      var f = [btnClose, btnPrev, btnNext];
      var k = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  // touch swipe
  var sx = 0, sy = 0, dx = 0, dy = 0, tracking = false, swiped = false, t0 = 0;
  lb.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1) { tracking = false; return; }
    tracking = true; swiped = false;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; dx = 0; dy = 0;
    t0 = Date.now();
  }, { passive: true });
  lb.addEventListener("touchmove", function (e) {
    if (!tracking) return;
    dx = e.touches[0].clientX - sx;
    dy = e.touches[0].clientY - sy;
    if (Math.abs(dx) > Math.abs(dy) && e.target === img) {
      img.classList.add("drag");
      img.style.transform = "translateX(" + dx * 0.6 + "px)";
    }
  }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (!tracking) return;
    tracking = false;
    img.classList.remove("drag");
    var adx = Math.abs(dx), ady = Math.abs(dy);
    if (adx > 45 && adx > ady * 1.2) {
      swiped = true;
      if (dx < 0) next(); else prev();
    } else {
      img.style.transform = "";
    }
    dx = 0; dy = 0;
  });
  lb.addEventListener("touchcancel", function () {
    tracking = false; img.classList.remove("drag"); img.style.transform = "";
  });
})();
