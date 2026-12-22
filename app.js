/* National Park Roofing — upgraded interactive site & 5-stage Scroll-to-Build engine */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Sticky header subtle shadow */
  var header = document.querySelector(".site-header");
  if (header) {
    var onHeaderScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onHeaderScroll, { passive: true });
    onHeaderScroll();
  }

  /* 2. Once-only IntersectionObserver scroll reveals */
  var reveals = document.querySelectorAll(".reveal");
  if (reveals.length) {
    if (prefersReduced || !("IntersectionObserver" in window)) {
      reveals.forEach(function (el) { el.classList.add("in-view"); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
      reveals.forEach(function (el) { io.observe(el); });
    }
  }

  /* 3. Subtle hero photo parallax (scroll-linked, GPU transform) */
  var heroPhoto = document.querySelector(".hero-photo");
  if (heroPhoto && !prefersReduced) {
    var heroTicking = false;
    var updateHero = function () {
      var y = window.scrollY || 0;
      if (y < 900) {
        heroPhoto.style.transform = "translate3d(0, " + (y * 0.16).toFixed(1) + "px, 0) scale(1.03)";
      }
      heroTicking = false;
    };
    window.addEventListener("scroll", function () {
      if (!heroTicking) {
        heroTicking = true;
        requestAnimationFrame(updateHero);
      }
    }, { passive: true });
    updateHero();
  }

  /* 4. Custom branded video play button */
  var videoBtn = document.getElementById("video-play-btn");
  var roofVideo = document.getElementById("npr-roof-video");
  if (videoBtn && roofVideo) {
    videoBtn.addEventListener("click", function () {
      videoBtn.classList.add("is-hidden");
      roofVideo.setAttribute("controls", "controls");
      var playPromise = roofVideo.play();
      if (playPromise && playPromise.catch) playPromise.catch(function () {});
    });
    roofVideo.addEventListener("ended", function () {
      videoBtn.classList.remove("is-hidden");
    });
  }

  /* 5. CENTERPIECE: 5-Stage Scroll-to-Build Roof & Gutters */
  var track = document.getElementById("rj-track");
  var svg = document.getElementById("roof-svg");
  if (track && svg) {
    var clamp = function (v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); };
    var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
    var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
    var easeInOut = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

    var STAGES = [
      {
        num: "01",
        pill: "Stage 1 of 5 · Aerial Scan",
        title: "Aerial Scan of Roof & Gutters",
        desc: "We start by scanning your roof from the air to spot potential hail, wind, or gutter damage — before anyone climbs up unnecessarily."
      },
      {
        num: "02",
        pill: "Stage 2 of 5 · Close-Up Check",
        title: "Close-Up Check & Honest Plan",
        desc: "Once damage is spotted, a local pro inspects it closely and walks you through a clear plan — plus documentation if insurance is involved."
      },
      {
        num: "03",
        pill: "Stage 3 of 5 · Clean Tear-Off",
        title: "Full Tear-Off Down to Bare Decking",
        desc: "Worn shingles and sagging gutters come off cleanly, exposing the wood decking underneath for inspection and replacement where needed."
      },
      {
        num: "04",
        pill: "Stage 4 of 5 · Rebuild",
        title: "Underlayment, Shingles & Seamless Gutters",
        desc: "Synthetic underlayment rolls tight, architectural shingles lock in row by row with flashing & ridge cap, and new seamless gutters snap flush."
      },
      {
        num: "05",
        pill: "Stage 5 of 5 · Complete",
        title: "Final Walkthrough & Storm-Ready Home",
        desc: "Clean yard, straight seamless gutters, and a durable roof built for Arkansas weather — backed by local Hot Springs craftsmanship."
      }
    ];

    var $ = function (id) { return document.getElementById(id); };
    var els = {
      skyClear: $("sky-clear"),
      sunGroup: $("sun-group"),
      cloudsStorm: $("clouds-storm"),
      estimator: $("estimator-group"),
      ladder: $("ladder-group"),
      drips: $("gutter-drips"),
      oldGutter: $("old-gutter-group"),
      oldRows: Array.prototype.slice.call(svg.querySelectorAll(".old-row")),
      oldPatchMarks: $("old-damage-marks"),
      droneGroup: $("drone-group"),
      scanBeam: $("scan-beam"),
      damageTags: Array.prototype.slice.call(svg.querySelectorAll(".dmg-tag")),
      damageLabels: $("damage-callouts"),
      iceStrip: $("ice-water-strip"),
      underlayRect: $("underlay-clip-rect"),
      underlayRoll: $("underlay-roll-edge"),
      underlayGroup: $("underlay-group"),
      newRows: Array.prototype.slice.call(svg.querySelectorAll(".new-row")),
      flashing: $("flashing-group"),
      ridgeCapRect: $("ridge-cap-clip-rect"),
      ridgeCapGroup: $("ridge-cap-group"),
      newGutter: $("new-gutter-group"),
      newDownspouts: $("new-downspouts-group"),
      sheen: $("roof-sheen"),
      porchGlow: $("porch-glow"),
      doneBadge: $("done-badge"),
      progFill: $("rj-progress-fill"),
      stagePill: $("rj-stage-pill-text"),
      capNum: $("rj-cap-num"),
      capTitle: $("rj-cap-title"),
      capDesc: $("rj-cap-desc"),
      scrollCue: $("rj-scroll-cue"),
      stepBtns: Array.prototype.slice.call(document.querySelectorAll(".rj-step-btn")),
      pinesLeft: $("pines-left"),
      pinesRight: $("pines-right")
    };

    var lastStageIdx = -1;

    function render(p) {
      p = clamp(p, 0, 1);

      // Sky & atmosphere (clear & warm emerges steadily through stages 3-5)
      var skyT = easeInOut(seg(p, 0.36, 0.88));
      if (els.skyClear) els.skyClear.style.opacity = skyT.toFixed(3);
      if (els.cloudsStorm) els.cloudsStorm.style.opacity = (1 - seg(p, 0.32, 0.72)).toFixed(3);
      if (els.sunGroup) {
        var sunT = easeOut(seg(p, 0.62, 0.96));
        els.sunGroup.style.opacity = sunT.toFixed(3);
        els.sunGroup.setAttribute("transform", "translate(0, " + ((1 - sunT) * 28).toFixed(1) + ")");
      }

      // Subtle pine parallax depth
      var drift = (p - 0.5) * 14;
      if (els.pinesLeft) els.pinesLeft.setAttribute("transform", "translate(" + (-drift * 0.5).toFixed(1) + ", 0)");
      if (els.pinesRight) els.pinesRight.setAttribute("transform", "translate(" + (drift * 0.5).toFixed(1) + ", 0)");

      // Stage 1: Drone scans from the air FIRST (visible immediately on entry at p=0)
      if (els.droneGroup) {
        var dSweep = easeInOut(seg(p, 0.00, 0.19));
        var dOut = easeInOut(seg(p, 0.19, 0.25));
        var dOpacity = 1 - dOut;
        var dx = 250 + dSweep * 540 + dOut * 160;
        var dy = (78 + Math.sin(dSweep * Math.PI) * -14) - dOut * 84;
        els.droneGroup.style.opacity = dOpacity.toFixed(3);
        els.droneGroup.setAttribute("transform", "translate(" + dx.toFixed(1) + ", " + dy.toFixed(1) + ")");

        if (els.scanBeam) {
          var beamOp = (1 - seg(p, 0.18, 0.23)) * 0.85;
          els.scanBeam.style.opacity = beamOp.toFixed(3);
        }
      }

      // Stage 2: Once damage is spotted, local pro + ladder arrive for a close-up check
      var estIn = easeOut(seg(p, 0.19, 0.25));
      var estOut = easeInOut(seg(p, 0.38, 0.46));
      var estOp = estIn * (1 - estOut);
      if (els.estimator) {
        els.estimator.style.opacity = estOp.toFixed(3);
        els.estimator.setAttribute("transform", "translate(" + ((1 - estIn) * -24 - estOut * 24).toFixed(1) + ", 0)");
      }
      if (els.ladder) {
        els.ladder.style.opacity = estOp.toFixed(3);
        els.ladder.setAttribute("transform", "translate(" + ((1 - estIn) * -14 - estOut * 14).toFixed(1) + ", 0)");
      }

      // Gutter rain drips visible during Stages 1-2 while old gutter is on
      if (els.drips) {
        els.drips.style.opacity = (1 - seg(p, 0.36, 0.44)).toFixed(3);
      }

      // Damage target rings light up as drone scans across Stage 1, stay visible for Stage 2 close-up check, fade at tear-off
      var dmgPositions = [0.02, 0.05, 0.08, 0.11, 0.14, 0.165];
      var dmgFadeOut = seg(p, 0.38, 0.45);
      els.damageTags.forEach(function (tag, i) {
        var appear = i === 0 ? 1 : easeOut(seg(p, dmgPositions[i] - 0.025, dmgPositions[i] + 0.02));
        tag.style.opacity = (appear * (1 - dmgFadeOut)).toFixed(3);
      });
      if (els.damageLabels) {
        var lblOp = easeOut(seg(p, 0.12, 0.19)) * (1 - seg(p, 0.38, 0.44));
        els.damageLabels.style.opacity = lblOp.toFixed(3);
      }

      // Stage 3: Old damaged shingles peel off row by row (top ridge -> eaves)
      els.oldRows.forEach(function (row, idx) {
        var start = 0.37 + idx * 0.019;
        var t = easeInOut(seg(p, start, start + 0.052));
        row.style.opacity = (1 - t).toFixed(3);
        var liftY = -t * (26 + idx * 4);
        var driftX = t * ((idx % 2 === 0 ? -1 : 1) * 18);
        row.setAttribute("transform", "translate(" + driftX.toFixed(1) + ", " + liftY.toFixed(1) + ")");
      });
      if (els.oldPatchMarks) {
        els.oldPatchMarks.style.opacity = (1 - seg(p, 0.40, 0.50)).toFixed(3);
      }

      // Old sagging gutter detaches cleanly downward & fades
      if (els.oldGutter) {
        var gOff = easeInOut(seg(p, 0.43, 0.56));
        els.oldGutter.style.opacity = (1 - gOff).toFixed(3);
        els.oldGutter.setAttribute("transform", "translate(0, " + (gOff * 42).toFixed(1) + ")");
      }

      // Stage 4a: Ice & water shield + Synthetic underlayment unrolls left -> right
      if (els.iceStrip) {
        var iceT = easeOut(seg(p, 0.57, 0.64));
        els.iceStrip.style.opacity = iceT.toFixed(3);
      }
      var rollT = easeInOut(seg(p, 0.59, 0.70));
      var rollWidth = rollT * 744; // spans x=178..922
      if (els.underlayGroup) {
        els.underlayGroup.style.opacity = seg(p, 0.585, 0.605).toFixed(3);
      }
      if (els.underlayRect) {
        els.underlayRect.setAttribute("width", rollWidth.toFixed(1));
      }
      if (els.underlayRoll) {
        var showRoll = seg(p, 0.59, 0.605) * (1 - seg(p, 0.695, 0.72));
        els.underlayRoll.style.opacity = showRoll.toFixed(3);
        els.underlayRoll.setAttribute("transform", "translate(" + (182 + rollWidth * 0.985).toFixed(1) + ", 0)");
      }

      // Stage 4b: 7 courses of new architectural shingles lock row-by-row (BOTTOM EAVES -> TOP RIDGE)
      // Tuned so at p=0.75: courses 0-3 are locked in, course 4 is mid-snap, courses 5-6 reveal underlayment!
      els.newRows.forEach(function (row, idx) {
        var start = 0.67 + idx * 0.020;
        var t = easeOut(seg(p, start, start + 0.032));
        row.style.opacity = t.toFixed(3);
        var dropY = -(1 - t) * 20;
        row.setAttribute("transform", "translate(0, " + dropY.toFixed(1) + ")");
      });

      // Flashing & Ridge cap snap in right after final shingle row
      if (els.flashing) {
        els.flashing.style.opacity = easeOut(seg(p, 0.78, 0.84)).toFixed(3);
      }
      var ridgeT = easeInOut(seg(p, 0.80, 0.86));
      if (els.ridgeCapGroup) els.ridgeCapGroup.style.opacity = seg(p, 0.795, 0.81).toFixed(3);
      if (els.ridgeCapRect) els.ridgeCapRect.setAttribute("width", (ridgeT * 624).toFixed(1));

      // Stage 4c: Brand-new crisp seamless gutters & downspouts snap flush
      if (els.newGutter) {
        var ngT = easeOut(seg(p, 0.74, 0.84));
        els.newGutter.style.opacity = ngT.toFixed(3);
        els.newGutter.setAttribute("transform", "translate(0, " + ((1 - ngT) * 22).toFixed(1) + ")");
      }
      if (els.newDownspouts) {
        var ndT = easeOut(seg(p, 0.79, 0.87));
        els.newDownspouts.style.opacity = ndT.toFixed(3);
        els.newDownspouts.setAttribute("transform", "translate(0, " + ((1 - ndT) * 18).toFixed(1) + ")");
      }

      // Stage 5: Diagonal sunlight sheen, warm porch sconce glow, completion pill
      if (els.sheen) {
        var shT = seg(p, 0.86, 0.99);
        var shOp = Math.sin(shT * Math.PI) * 0.55;
        els.sheen.style.opacity = (shT > 0 && shT < 1 ? shOp : 0).toFixed(3);
        els.sheen.setAttribute("transform", "translate(" + (-260 + shT * 1020).toFixed(1) + ", 0)");
      }
      if (els.porchGlow) {
        els.porchGlow.style.opacity = easeOut(seg(p, 0.85, 0.94)).toFixed(3);
      }
      if (els.doneBadge) {
        var bT = easeOut(seg(p, 0.87, 0.95));
        els.doneBadge.style.opacity = bT.toFixed(3);
        els.doneBadge.setAttribute("transform", "translate(0, " + ((1 - bT) * 10).toFixed(1) + ")");
      }

      // Progress bar & scroll cue
      if (els.progFill) {
        els.progFill.style.width = (clamp(p, 0.04, 1) * 100).toFixed(2) + "%";
      }
      if (els.scrollCue) {
        els.scrollCue.style.opacity = p > 0.86 ? "0" : "1";
      }

      // Active stage indicator
      var idx = p < 0.20 ? 0 : p < 0.40 ? 1 : p < 0.60 ? 2 : p < 0.84 ? 3 : 4;
      if (idx !== lastStageIdx) {
        lastStageIdx = idx;
        var st = STAGES[idx];
        if (els.stagePill) els.stagePill.textContent = st.pill;
        if (els.capNum) els.capNum.textContent = st.num;
        if (els.capTitle) els.capTitle.textContent = st.title;
        if (els.capDesc) els.capDesc.textContent = st.desc;
        els.stepBtns.forEach(function (btn, bi) {
          btn.classList.toggle("active", bi === idx);
          btn.classList.toggle("done", bi < idx);
          btn.setAttribute("aria-pressed", bi === idx ? "true" : "false");
        });
      }
    }

    var stageTargets = [0.10, 0.30, 0.50, 0.75, 0.95];

    if (prefersReduced) {
      // Static interactive stage switcher
      render(0.95);
      els.stepBtns.forEach(function (btn, i) {
        btn.addEventListener("click", function () { render(stageTargets[i]); });
      });
    } else {
      var rjTicking = false;
      var getProgress = function () {
        var rect = track.getBoundingClientRect();
        var headerH = header ? header.offsetHeight : 74;
        var scrollable = Math.max(1, track.offsetHeight - (window.innerHeight - headerH));
        return clamp((headerH - rect.top) / scrollable, 0, 1);
      };
      var updateRoof = function () {
        render(getProgress());
        rjTicking = false;
      };
      window.addEventListener("scroll", function () {
        if (!rjTicking) {
          rjTicking = true;
          requestAnimationFrame(updateRoof);
        }
      }, { passive: true });
      window.addEventListener("resize", updateRoof, { passive: true });
      render(getProgress());

      // Clickable step pills smoothly scroll to the stage position
      els.stepBtns.forEach(function (btn, i) {
        btn.addEventListener("click", function () {
          var headerH = header ? header.offsetHeight : 74;
          var trackTop = track.getBoundingClientRect().top + window.scrollY - headerH;
          var scrollable = Math.max(1, track.offsetHeight - (window.innerHeight - headerH));
          var targetY = trackTop + scrollable * stageTargets[i];
          window.scrollTo({ top: targetY, behavior: "smooth" });
        });
      });
    }
  }

  /* 6. Estimate form validation & confirmation summary */
  var form = document.getElementById("estimate-form");
  var confirmCard = document.getElementById("confirm-card");
  var resetBtn = document.getElementById("reset-btn");
  if (form && confirmCard) {
    var fields = {
      name: { el: document.getElementById("f-name"), err: document.getElementById("e-name") },
      phone: { el: document.getElementById("f-phone"), err: document.getElementById("e-phone") },
      email: { el: document.getElementById("f-email"), err: document.getElementById("e-email") },
      service: { el: document.getElementById("f-service"), err: document.getElementById("e-service") },
      city: { el: document.getElementById("f-city"), err: document.getElementById("e-city") },
      notes: { el: document.getElementById("f-notes"), err: null }
    };

    var digits = function (s) { return (s || "").replace(/\D/g, ""); };
    var formatPhone = function (s) {
      var d = digits(s);
      if (d.length === 11 && d.charAt(0) === "1") d = d.slice(1);
      if (d.length === 10) return "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6);
      return (s || "").trim();
    };
    var setError = function (key, msg) {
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
    };
    var validate = function () {
      var firstBad = null;
      var v = {};
      Object.keys(fields).forEach(function (k) { v[k] = (fields[k].el.value || "").trim(); });
      var fail = function (key, msg) { setError(key, msg); if (!firstBad) firstBad = fields[key].el; };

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
    };

    ["name", "phone", "email", "service", "city"].forEach(function (k) {
      fields[k].el.addEventListener("input", function () { if (fields[k].el.classList.contains("invalid")) validate(); });
      fields[k].el.addEventListener("change", function () { if (fields[k].el.classList.contains("invalid")) validate(); });
    });

    var put = function (key, text) {
      var nodes = confirmCard.querySelectorAll('[data-sum="' + key + '"]');
      for (var i = 0; i < nodes.length; i++) nodes[i].textContent = text;
    };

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

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        form.reset();
        Object.keys(fields).forEach(function (k) { if (fields[k].err) setError(k, ""); });
        confirmCard.hidden = true;
        form.hidden = false;
        fields.name.el.focus();
      });
    }

    document.querySelectorAll("[data-service]").forEach(function (link) {
      link.addEventListener("click", function () {
        var want = this.getAttribute("data-service");
        if (!confirmCard.hidden) { confirmCard.hidden = true; form.hidden = false; }
        var sel = fields.service.el;
        for (var j = 0; j < sel.options.length; j++) {
          if (sel.options[j].text === want) { sel.selectedIndex = j; break; }
        }
      });
    });
  }

  /* 7. Google review "Read full review" toggles */
  document.querySelectorAll(".review-more").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.parentElement.querySelector(".review-text");
      var open = text.classList.toggle("expanded");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? "Show less" : "Read full review";
    });
  });

  /* 8. Gallery lightbox: click/tap to open, swipe, arrows, keyboard, backdrop close */
  var lb = document.getElementById("lightbox");
  var lbItems = lb ? Array.prototype.slice.call(document.querySelectorAll(".lb-item img")) : [];
  if (lb && lbItems.length) {
    var lbImg = document.getElementById("lb-img");
    var lbCap = document.getElementById("lb-caption");
    var lbCount = document.getElementById("lb-count");
    var lbStage = document.getElementById("lb-stage");
    var btnClose = document.getElementById("lb-close");
    var btnPrev = document.getElementById("lb-prev");
    var btnNext = document.getElementById("lb-next");
    var index = 0;
    var lastFocus = null;
    var scrollY = 0;

    lbItems.forEach(function (im, i) {
      var fig = im.closest(".lb-item");
      fig.setAttribute("tabindex", "0");
      fig.setAttribute("role", "button");
      fig.setAttribute("aria-label", "View photo full screen: " + (im.getAttribute("alt") || "gallery photo"));
      fig.addEventListener("click", function () { openLb(i); });
      fig.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLb(i); }
      });
    });

    function showLb(i, dir) {
      index = (i + lbItems.length) % lbItems.length;
      var src = lbItems[index];
      var apply = function () {
        lbImg.src = src.currentSrc || src.src;
        lbImg.alt = src.getAttribute("alt") || "";
        lbCap.textContent = src.getAttribute("alt") || "";
        lbCount.textContent = (index + 1) + " / " + lbItems.length;
        lbImg.style.transform = "";
        lbImg.style.opacity = "1";
      };
      if (dir) {
        lbImg.style.opacity = "0";
        lbImg.style.transform = "translateX(" + (dir > 0 ? "-40px" : "40px") + ")";
        setTimeout(function () {
          apply();
          lbImg.style.transform = "translateX(" + (dir > 0 ? "40px" : "-40px") + ")";
          requestAnimationFrame(function () {
            requestAnimationFrame(function () { lbImg.style.transform = ""; });
          });
        }, 120);
      } else {
        apply();
      }
      [index + 1, index - 1].forEach(function (n) {
        var pre = new Image();
        var it = lbItems[(n + lbItems.length) % lbItems.length];
        pre.src = it.currentSrc || it.src;
      });
    }

    function openLb(i) {
      lastFocus = document.activeElement;
      scrollY = window.scrollY || window.pageYOffset;
      lb.hidden = false;
      document.body.classList.add("lb-open");
      document.body.style.top = "-" + scrollY + "px";
      document.body.style.position = "fixed";
      document.body.style.width = "100%";
      showLb(i, 0);
      btnClose.focus();
    }

    function closeLb() {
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

    function nextLb() { showLb(index + 1, 1); }
    function prevLb() { showLb(index - 1, -1); }

    btnClose.addEventListener("click", closeLb);
    btnNext.addEventListener("click", nextLb);
    btnPrev.addEventListener("click", prevLb);
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target === lbStage) closeLb();
    });

    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") { e.preventDefault(); closeLb(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); nextLb(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); prevLb(); }
      else if (e.key === "Tab") {
        var f = [btnClose, btnPrev, btnNext];
        var k = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });

    var sx = 0, sy = 0, dx = 0, dy = 0, tracking = false;
    lb.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) { tracking = false; return; }
      tracking = true;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; dx = 0; dy = 0;
    }, { passive: true });
    lb.addEventListener("touchmove", function (e) {
      if (!tracking) return;
      dx = e.touches[0].clientX - sx;
      dy = e.touches[0].clientY - sy;
      if (Math.abs(dx) > Math.abs(dy) && e.target === lbImg) {
        lbImg.classList.add("drag");
        lbImg.style.transform = "translateX(" + dx * 0.6 + "px)";
      }
    }, { passive: true });
    lb.addEventListener("touchend", function () {
      if (!tracking) return;
      tracking = false;
      lbImg.classList.remove("drag");
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) nextLb(); else prevLb();
      } else {
        lbImg.style.transform = "";
      }
      dx = 0; dy = 0;
    });
    lb.addEventListener("touchcancel", function () {
      tracking = false; lbImg.classList.remove("drag"); lbImg.style.transform = "";
    });
  }
})();
