/* Derventio Brass | interactivity
   - Concert diary is loaded from data/concerts.json, so new dates only need adding to that file.
   - Photos are loaded from data/photos.json and open in a lightbox.
   - Everything degrades to readable content if JavaScript or the data files are unavailable. */

(function () {
  "use strict";

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var state = { concerts: [], filter: "upcoming", countdownTimer: null };

  /* ---------- helpers ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  // Parse "YYYY-MM-DD" as a local date (avoids timezone shifts).
  function parseDate(s) {
    var p = String(s).split("-");
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }

  function startOfToday() {
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }

  // Concert start, using the time if given (default 19:30).
  function startOf(c) {
    var d = parseDate(c.date);
    var t = (c.time || "19:30").split(":");
    d.setHours(+t[0], +t[1] || 0, 0, 0);
    return d;
  }

  function prettyTime(t) {
    if (!t) return "";
    var p = t.split(":").map(Number);
    var h = p[0], m = p[1] || 0;
    var suffix = h >= 12 ? "pm" : "am";
    var h12 = h % 12 || 12;
    return h12 + (m ? ":" + (m < 10 ? "0" : "") + m : "") + suffix;
  }

  function sortConcerts(list) {
    return list.slice().sort(function (a, b) { return startOf(a) - startOf(b); });
  }

  /* ---------- concert diary ---------- */
  function loadConcerts() {
    return fetch("data/concerts.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) { state.concerts = sortConcerts(Array.isArray(data) ? data : []); })
      .catch(function () { state.concerts = []; });
  }

  function upcomingList() {
    var today = startOfToday();
    return state.concerts.filter(function (c) { return startOf(c) >= today; });
  }

  function pastList() {
    var today = startOfToday();
    return state.concerts.filter(function (c) { return startOf(c) < today; }).reverse();
  }

  function renderDiary() {
    var list = document.getElementById("concert-list");
    var empty = document.getElementById("concert-empty");
    if (!list) return;
    var isPast = state.filter === "past";
    var items = isPast ? pastList() : upcomingList();

    list.innerHTML = "";
    items.forEach(function (c) {
      var li = el("li", "concert" + (isPast ? " is-past" : ""));

      var dateBox = el("div", "concert-date");
      var d = parseDate(c.date);
      dateBox.appendChild(el("span", "d", String(d.getDate())));
      dateBox.appendChild(el("span", "m", MONTHS[d.getMonth()]));
      dateBox.appendChild(el("span", "y", DAYS[d.getDay()] + " " + d.getFullYear()));

      var body = el("div");
      if (c.tag) body.appendChild(el("span", "tag", c.tag));
      body.appendChild(el("h3", null, c.title || "Derventio Brass concert"));
      var where = [c.venue, c.town].filter(Boolean).join(", ");
      var when = prettyTime(c.time);
      var meta = [when, where].filter(Boolean).join(" · ");
      if (meta) body.appendChild(el("p", null, meta));
      if (c.notes) body.appendChild(el("p", "notes", c.notes));

      li.appendChild(dateBox);
      li.appendChild(body);

      if (c.link && !isPast) {
        var a = el("a", "btn btn-primary", c.linkText || "Tickets & details");
        a.href = c.link;
        a.target = "_blank";
        a.rel = "noopener";
        li.appendChild(a);
      } else {
        li.appendChild(el("span"));
      }
      list.appendChild(li);
    });

    if (empty) {
      empty.hidden = items.length > 0;
      empty.textContent = "";
      if (items.length === 0) {
        if (isPast || empty.getAttribute("data-empty")) {
          empty.appendChild(document.createTextNode(empty.getAttribute("data-empty") || "No events"));
        } else {
          empty.appendChild(document.createTextNode("No concert dates in the diary - please check back later, or why not "));
          var link = el("a", null, "join our mailing list");
          link.href = "contact.html#subscribe";
          empty.appendChild(link);
          empty.appendChild(document.createTextNode(" to be notified of future events."));
        }
      }
    }
  }

  function renderNext() {
    var box = document.getElementById("next-body");
    if (!box) return;
    if (state.countdownTimer) clearInterval(state.countdownTimer);
    box.innerHTML = "";

    var next = upcomingList()[0];
    if (!next) {
      box.appendChild(el("p", "next-title", "No events"));
      return;
    }

    var d = parseDate(next.date);
    box.appendChild(el("p", "next-date", d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear()));
    box.appendChild(el("p", "next-title", next.title || "Derventio Brass concert"));
    var where = [next.venue, next.town].filter(Boolean).join(", ");
    var meta = [prettyTime(next.time), where].filter(Boolean).join(" · ");
    box.appendChild(el("p", "next-meta", meta));

    var cd = el("div", "countdown");
    cd.setAttribute("aria-label", "Time until the concert");
    var parts = {};
    ["days", "hours", "mins", "secs"].forEach(function (k, i) {
      var cell = el("div");
      var num = el("b", null, "--");
      cell.appendChild(num);
      cell.appendChild(el("span", null, ["Days", "Hours", "Mins", "Secs"][i]));
      cd.appendChild(cell);
      parts[k] = num;
    });
    box.appendChild(cd);

    if (next.link) {
      var a = el("a", "btn btn-primary", next.linkText || "Tickets & details");
      a.href = next.link; a.target = "_blank"; a.rel = "noopener";
      box.appendChild(a);
    } else {
      var s = el("a", "btn btn-primary", "Concert Dates");
      s.href = "concerts.html";
      box.appendChild(s);
    }

    var target = startOf(next);
    function tick() {
      var diff = Math.max(0, target - new Date());
      var days = Math.floor(diff / 86400000);
      var hrs = Math.floor(diff / 3600000) % 24;
      var mins = Math.floor(diff / 60000) % 60;
      var secs = Math.floor(diff / 1000) % 60;
      parts.days.textContent = days;
      parts.hours.textContent = String(hrs).padStart(2, "0");
      parts.mins.textContent = String(mins).padStart(2, "0");
      parts.secs.textContent = String(secs).padStart(2, "0");
      if (diff <= 0) { clearInterval(state.countdownTimer); renderAll(); }
    }
    tick();
    state.countdownTimer = setInterval(tick, 1000);
  }

  /* ---------- repertoire filter ---------- */
  function initRepertoire() {
    var buttons = document.querySelectorAll("[data-rep]");
    if (!buttons.length) return;
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cat = btn.getAttribute("data-rep");
        buttons.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("is-on", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        document.querySelectorAll("#rep-grid > li").forEach(function (li) {
          li.hidden = !(cat === "all" || li.getAttribute("data-cat") === cat);
        });
      });
    });
  }

  /* ---------- concert filter ---------- */
  function initDiaryTabs() {
    document.querySelectorAll("[data-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.filter = btn.getAttribute("data-filter");
        document.querySelectorAll("[data-filter]").forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("is-on", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        renderDiary();
      });
    });
  }

  /* ---------- photos and lightbox ---------- */
  function initGallery() {
    var grid = document.getElementById("gallery-grid");
    if (!grid) return;
    fetch("data/photos.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (photos) {
        if (!Array.isArray(photos) || !photos.length) throw new Error("empty");
        var limit = parseInt(grid.getAttribute("data-limit"), 10);
        if (limit > 0) photos = photos.slice(-limit).reverse(); // newest first on the home page
        photos.forEach(function (p) {
          var btn = el("button");
          btn.type = "button";
          btn.setAttribute("aria-label", "Open photo: " + (p.caption || "Derventio Brass"));
          var img = el("img");
          img.src = p.src;
          img.alt = p.alt || p.caption || "Derventio Brass";
          img.loading = "lazy";
          btn.appendChild(img);
          btn.addEventListener("click", function () { openLightbox(p); });
          grid.appendChild(btn);
        });
      })
      .catch(function () {
        grid.appendChild(el("div", "gallery-empty",
          "Photos from our concerts will appear here. Have a picture of us? Send it to info@derventiobrass.co.uk."));
      });
  }

  function openLightbox(p) {
    var lb = document.getElementById("lightbox");
    document.getElementById("lb-img").src = p.src;
    document.getElementById("lb-img").alt = p.alt || p.caption || "";
    document.getElementById("lb-cap").textContent = p.caption || "";
    lb.hidden = false;
    lb.querySelector(".lb-close").focus();
  }

  function closeLightbox() {
    document.getElementById("lightbox").hidden = true;
  }

  function initLightbox() {
    var lb = document.getElementById("lightbox");
    if (!lb) return;
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLightbox(); });
    lb.querySelector(".lb-close").addEventListener("click", closeLightbox);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !lb.hidden) closeLightbox();
    });
  }

  /* ---------- mobile navigation ---------- */
  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("site-nav");
    if (!toggle || !nav) return;
    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("is-open", open);
    }
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { setOpen(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
  }

  /* ---------- mark the current page in the menu ---------- */
  function markCurrentPage() {
    var file = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll("#site-nav a").forEach(function (a) {
      if (a.getAttribute("href") === file) a.setAttribute("aria-current", "page");
    });
  }

  /* ---------- reveal on scroll ---------- */
  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (i) { i.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (i) { io.observe(i); });
  }

  function renderAll() {
    renderNext(); // no-op on pages without the next-concert card
    renderDiary();
  }

  /* ---------- boot ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    var y = document.getElementById("year");
    if (y) y.textContent = new Date().getFullYear();

    initNav();
    markCurrentPage();
    initRepertoire();
    initDiaryTabs();
    initLightbox();
    initGallery();
    initReveal();

    loadConcerts().then(renderAll);
  });
})();
