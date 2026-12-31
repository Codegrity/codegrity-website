(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- gallery filter ---------- */
  var tabs = $("tabs");
  tabs.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return;
    tabs.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b === t); b.setAttribute("aria-pressed", b === t ? "true" : "false"); });
    var f = t.getAttribute("data-f");
    document.querySelectorAll(".gallery .shot").forEach(function (el) {
      var show = f === "all" || el.getAttribute("data-cat").split(" ").indexOf(f) > -1;
      el.hidden = !show;
      el.classList.toggle("big", show && f === "all" && el === el.parentNode.firstElementChild);
    });
  });

  /* ---------- helpers ---------- */
  function digits(s) { var d = String(s || "").replace(/\D/g, ""); if (d.length === 11 && d[0] === "1") d = d.slice(1); return d; }
  // Scroll the page itself (not an inner box) so a section is in view under the sticky header.
  function scrollToEl(el, center) {
    var r = el.getBoundingClientRect(), top = r.top + window.pageYOffset - (center ? Math.max(90, (window.innerHeight - r.height) / 2) : 90);
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k) || ""; localStorage.setItem(k, v); } catch (e) { return ""; } }

  // Shrink a photo in the browser before upload: faster on cell data, and the AI doesn't need more.
  function shrink(file, maxEdge, quality) {
    return new Promise(function (resolve, reject) {
      function draw(src, w, h) {
        var s = Math.min(1, maxEdge / Math.max(w, h));
        var c = document.createElement("canvas");
        c.width = Math.round(w * s); c.height = Math.round(h * s);
        c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", quality));
      }
      if (window.createImageBitmap) {
        createImageBitmap(file, { imageOrientation: "from-image" }).then(function (bmp) { draw(bmp, bmp.width, bmp.height); }).catch(viaImg);
      } else viaImg();
      function viaImg() {
        var img = new Image(), url = URL.createObjectURL(file);
        img.onload = function () { URL.revokeObjectURL(url); draw(img, img.naturalWidth, img.naturalHeight); };
        img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("decode")); };
        img.src = url;
      }
    });
  }

  function post(url, data) {
    return fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._status = r.status; return j; }); })
      .catch(function () { return { _status: 0, message: "No connection. Check your signal and try again." }; });
  }

  /* ---------- Turnstile bot check (only if configured) ---------- */
  var ts = { ready: false, ids: {} };
  fetch("/api/config").then(function (r) { return r.json(); }).then(function (cfg) {
    if (!cfg.turnstileSiteKey) return;
    window.__tsLoad = function () {
      ["tsDesign", "tsEstimate"].forEach(function (id) {
        ts.ids[id] = window.turnstile.render("#" + id, { sitekey: cfg.turnstileSiteKey, appearance: "interaction-only", theme: id === "tsDesign" ? "dark" : "light" });
      });
      ts.ready = true;
    };
    var s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__tsLoad";
    s.async = true; document.head.appendChild(s);
  }).catch(function () {});
  function tsToken(id) { return ts.ready && window.turnstile ? window.turnstile.getResponse(ts.ids[id]) || "" : ""; }
  function tsReset(id) { if (ts.ready && window.turnstile) window.turnstile.reset(ts.ids[id]); }

  /* ---------- bathroom designer ---------- */
  var form = $("designer"), file = $("file"), drop = $("drop"), dropTxt = $("dropTxt"), result = $("result"), go = $("go"), after = $("afterActions");
  var photo = null;
  form.name.value = store("pts_name"); form.phone.value = store("pts_phone");

  file.addEventListener("change", function () {
    var f = file.files && file.files[0]; if (!f) return;
    dropTxt.innerHTML = '<div class="spin"></div>';
    shrink(f, 1536, 0.85).then(function (dataUrl) {
      photo = dataUrl;
      drop.querySelectorAll("img,.change").forEach(function (n) { n.remove(); });
      var img = document.createElement("img"); img.alt = "Your bathroom"; img.src = dataUrl; drop.appendChild(img);
      var ch = document.createElement("span"); ch.className = "change"; ch.textContent = "Change photo"; drop.appendChild(ch);
      dropTxt.style.visibility = "hidden";
    }).catch(function () {
      photo = null; dropTxt.style.visibility = "visible";
      dropTxt.innerHTML = '<ion-icon name="alert-circle-outline"></ion-icon><br />That photo type didn\'t open. Please use a JPG or PNG photo.';
    });
  });

  function show(icon, title, text, cls) {
    result.className = "result" + (cls ? " " + cls : "");
    result.innerHTML = "<div>" + (icon === "spin" ? '<div class="spin"></div>' : '<ion-icon name="' + icon + '"></ion-icon>') + "<b>" + title + "</b>" + (text || "") + "</div>";
  }

  var steps = ["Measuring your space", "Laying your tile", "Setting the fixtures", "Adding the final touches"], timer;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.name.value.trim(), phone = digits(form.phone.value);
    if (!photo) { show("camera-outline", "Add a photo first", "Tap the box on the left to add a photo of your bathroom.", "err"); scrollToEl(drop, true); return; }
    if (!name) { show("person-outline", "Add your name", "So Cleo knows who the design is for.", "err"); form.name.focus(); return; }
    if (phone.length !== 10) { show("call-outline", "Add your phone number", "A 10-digit number, so Cleo can reach you about your project.", "err"); form.phone.focus(); return; }
    store("pts_name", name); store("pts_phone", form.phone.value.trim());

    var picks = {}; ["material", "color", "shower", "fixtures"].forEach(function (k) { picks[k] = form.querySelector('input[name="' + k + '"]:checked').value; });
    go.disabled = true; after.classList.remove("on");
    var i = 0; show("spin", steps[0], "This takes about 20 seconds.");
    timer = setInterval(function () { i = Math.min(i + 1, steps.length - 1); show("spin", steps[i], "This takes about 20 seconds."); }, 5000);
    if (window.matchMedia("(max-width: 820px)").matches) scrollToEl(result, true);

    post("/api/design", { name: name, phone: phone, picks: picks, photo: photo, turnstile: tsToken("tsDesign") }).then(function (j) {
      clearInterval(timer); go.disabled = false; tsReset("tsDesign");
      if (j.image) {
        result.className = "result on";
        result.innerHTML = '<span class="tag">Your design</span>';
        var img = new Image(); img.alt = "Your bathroom with the finishes you picked"; img.src = j.image;
        // Tap to see it full size (a blob URL works on iPhone, where data: links don't open).
        var link = document.createElement("a"); link.target = "_blank"; link.rel = "noopener"; link.setAttribute("aria-label", "Open your design full size");
        fetch(j.image).then(function (r) { return r.blob(); }).then(function (b) { link.href = URL.createObjectURL(b); }).catch(function () { link.href = j.image; });
        link.appendChild(img); result.appendChild(link);
        var z = document.createElement("span"); z.className = "zoom"; z.textContent = "Tap to enlarge"; result.appendChild(z);
        after.classList.add("on");
        go.innerHTML = '<ion-icon name="sparkles"></ion-icon>Make another design';
        if (window.gtag) window.gtag("event", "designer_complete");
      } else {
        show(j._status === 429 ? "time-outline" : "alert-circle-outline", j._status === 429 ? "Thanks for trying the designer" : "Let's try that again", j.message || "Something went wrong. Please try again.", "err");
      }
    });
  });

  $("again").addEventListener("click", function () { scrollToEl(form.querySelector("fieldset"), false); });

  /* ---------- estimate form ---------- */
  var est = $("estimateForm"), estPhotos = $("estPhotos"), estTxt = $("estPhotosTxt"), estMsg = $("estMsg"), estBtn = $("estBtn");
  estPhotos.addEventListener("change", function () {
    var n = Math.min(estPhotos.files.length, 3);
    estTxt.textContent = n ? n + " photo" + (n > 1 ? "s" : "") + " added" + (estPhotos.files.length > 3 ? " (first 3 will send)" : "") : "Add photos of your space (optional, up to 3)";
  });
  est.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = est.name.value.trim(), phone = digits(est.phone.value);
    estMsg.className = "msg bad";
    if (!name) { estMsg.textContent = "Please add your name."; est.name.focus(); return; }
    if (phone.length !== 10) { estMsg.textContent = "Please add a 10-digit phone number."; est.phone.focus(); return; }
    estBtn.disabled = true; estMsg.className = "msg"; estMsg.textContent = "Sending...";
    var files = Array.prototype.slice.call(estPhotos.files || [], 0, 3);
    Promise.all(files.map(function (f) { return shrink(f, 1600, 0.82).catch(function () { return null; }); })).then(function (photos) {
      return post("/api/estimate", { name: name, phone: phone, project: (est.querySelector("input[name=project]:checked") || {}).value || "", timing: (est.querySelector("input[name=timing]:checked") || {}).value || "", message: est.message.value, website: est.website.value, photos: photos.filter(Boolean), turnstile: tsToken("tsEstimate") });
    }).then(function (j) {
      estBtn.disabled = false; tsReset("tsEstimate");
      if (j.ok) {
        est.reset(); estTxt.textContent = "Add photos of your space (optional, up to 3)";
        estMsg.className = "msg ok"; estMsg.textContent = "Thanks! Cleo will reach out soon. Need him sooner? Call (817) 317-1913.";
        if (window.gtag) window.gtag("event", "generate_lead");
      } else {
        estMsg.className = "msg bad"; estMsg.textContent = j.message || "That didn't send. Please call or text (817) 317-1913.";
      }
    });
  });

  /* ---------- approved reviews (section stays hidden until there's at least one) ---------- */
  fetch("/api/reviews").then(function (r) { return r.json(); }).then(function (j) {
    if (!j.count) return;
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
    function stars(n) { return "\u2605\u2605\u2605\u2605\u2605".slice(0, n) + "\u2606\u2606\u2606\u2606\u2606".slice(0, 5 - n); }
    $("revSummary").innerHTML = '<span class="stars-big">' + stars(Math.round(j.average)) + "</span> " + j.average.toFixed(1) + " from " + j.count + " customer" + (j.count > 1 ? "s" : "");
    $("revList").innerHTML = j.reviews.map(function (r, idx) {
      return '<article class="rev"><div class="st" aria-label="' + r.rating + ' out of 5 stars">' + stars(r.rating) + "</div><p>" + esc(r.body) + "</p>" +
        (r.photos.length ? '<div class="ph">' + r.photos.slice(0, 3).map(function (u, k) {
          var more = (k === 2 && r.photos.length > 3) ? '<span class="more">+' + (r.photos.length - 3) + "</span>" : "";
          return '<button type="button" class="ph-btn" data-rev="' + idx + '" data-i="' + k + '" aria-label="View photo ' + (k + 1) + " of " + r.photos.length + " from " + esc(r.name) + '"><img src="' + esc(u) + '" alt="Project photo from ' + esc(r.name) + '" loading="lazy" />' + more + "</button>";
        }).join("") + "</div>" : "") +
        '<div class="who">' + esc(r.name) + (r.city ? " <span>&middot; " + esc(r.city) + "</span>" : "") + "</div></article>";
    }).join("");
    $("reviews").hidden = false;

    /* Tap a review photo to see it full size, and swipe or use arrows through that review's photos. */
    var lb = document.createElement("div"); lb.className = "lb"; lb.hidden = true;
    lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Review photo");
    lb.innerHTML = '<button type="button" class="lb-x" aria-label="Close"><ion-icon name="close"></ion-icon></button>' +
      '<button type="button" class="lb-nav lb-prev" aria-label="Previous photo"><ion-icon name="chevron-back"></ion-icon></button>' +
      '<figure><img alt="" /><figcaption></figcaption></figure>' +
      '<button type="button" class="lb-nav lb-next" aria-label="Next photo"><ion-icon name="chevron-forward"></ion-icon></button>';
    document.body.appendChild(lb);
    var lbImg = lb.querySelector("img"), lbCap = lb.querySelector("figcaption"), cur = null, at = 0, opener = null;
    function paint() {
      var r = j.reviews[cur];
      lbImg.src = r.photos[at]; lbImg.alt = "Project photo from " + r.name;
      lbCap.textContent = r.name + (r.photos.length > 1 ? "  \u00b7  " + (at + 1) + " of " + r.photos.length : "");
      var multi = r.photos.length > 1;
      lb.querySelector(".lb-prev").hidden = !multi; lb.querySelector(".lb-next").hidden = !multi;
    }
    function open(rev, i, btn) { cur = rev; at = i; opener = btn; paint(); lb.hidden = false; document.documentElement.classList.add("lb-open"); lb.querySelector(".lb-x").focus(); }
    function close() { lb.hidden = true; document.documentElement.classList.remove("lb-open"); if (opener) opener.focus(); }
    function step(d) { var n = j.reviews[cur].photos.length; at = (at + d + n) % n; paint(); }
    $("revList").addEventListener("click", function (e) {
      var b = e.target.closest(".ph-btn"); if (!b) return;
      open(+b.getAttribute("data-rev"), +b.getAttribute("data-i"), b);
    });
    lb.querySelector(".lb-x").addEventListener("click", close);
    lb.querySelector(".lb-prev").addEventListener("click", function (e) { e.stopPropagation(); step(-1); });
    lb.querySelector(".lb-next").addEventListener("click", function (e) { e.stopPropagation(); step(1); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.tagName === "FIGURE") close(); });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") step(-1); else if (e.key === "ArrowRight") step(1);
    });
    var sx = null;
    lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 40 && j.reviews[cur].photos.length > 1) step(dx < 0 ? 1 : -1);
    });
  }).catch(function () {});
})();
