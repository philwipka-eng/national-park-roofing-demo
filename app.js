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
