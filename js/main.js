/* Derventio Brass | interactivity
   - Events are loaded from data/events.json, which the events admin (/admin/) edits.
     Lists show the short form; event.html?id=... shows one event in full.
     Events disappear automatically once their day has passed.
   - Photos are loaded from data/photos.json and open in a lightbox.
   - Everything degrades to readable content if JavaScript or the data files are unavailable. */

(function () {
  "use strict";

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var DAYS_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var state = { events: [] };

  /* ---------- helpers ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function link(href, cls, text) {
    var a = el("a", cls, text);
    a.href = href;
    return a;
  }

  function startOfToday() {
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }

  // "2027-03-14T19:30" (as saved by the events admin) -> local Date. Time defaults to 19:30.
  function parseStart(s) {
    var m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{1,2}):(\d{2}))?/);
    if (!m) return null;
    return new Date(+m[1], +m[2] - 1, +m[3], m[4] != null ? +m[4] : 19, m[5] != null ? +m[5] : 30);
  }

  function hasTime(s) { return /[T ]\d{1,2}:\d{2}/.test(String(s || "")); }

  function prettyTime(d) {
    var h = d.getHours(), m = d.getMinutes();
    return (h % 12 || 12) + (m ? ":" + (m < 10 ? "0" : "") + m : "") + (h >= 12 ? "pm" : "am");
  }

  function longDate(d) {
    return DAYS_LONG[d.getDay()] + " " + d.getDate() + " " + MONTHS_LONG[d.getMonth()] + " " + d.getFullYear();
  }

  function slugify(s) {
    return String(s || "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  }

  // Image paths are saved as "/images/events/x.webp"; make them relative so the site
  // also works from a sub-folder (the GitHub Pages copy lives under /derventio-brass/).
  function assetPath(p) {
    if (!p) return "";
    if (/^(https?:)?\/\//.test(p)) return p;
    return String(p).replace(/^\/+/, "");
  }

  function excerpt(text, max) {
    var t = String(text || "").replace(/\s+/g, " ").trim();
    if (t.length <= max) return t;
    var cut = t.slice(0, max);
    return cut.slice(0, cut.lastIndexOf(" ") > 40 ? cut.lastIndexOf(" ") : max).replace(/[,.;:\s]+$/, "") + "…";
  }

  /* ---------- events ---------- */
  // Events live in data/events.json (a list), edited through the admin page at /admin/.
  function normalise(raw) {
    var start = parseStart(raw.start || raw.date);
    if (!start || !raw.title) return null;
    var e = {
      title: String(raw.title),
      start: start,
      showTime: hasTime(raw.start || raw.date),
      summary: raw.summary || "",
      description: raw.description || "",
      image: assetPath(raw.image),
      imageAlt: raw.image_alt || "",
      venue: raw.venue || "",
      address: raw.address || "",
      price: raw.price || "",
      tickets: raw.tickets || {}
    };
    var y = start.getFullYear(), mo = start.getMonth() + 1, da = start.getDate();
    e.id = y + "-" + (mo < 10 ? "0" : "") + mo + "-" + (da < 10 ? "0" : "") + da + "-" + slugify(e.title);
    return e;
  }

  function loadEvents() {
    return fetch("data/events.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        var list = Array.isArray(data) ? data : (data && Array.isArray(data.events) ? data.events : []);
        state.events = list.map(normalise).filter(Boolean).sort(function (a, b) { return a.start - b.start; });
      })
      .catch(function () { state.events = []; });
  }

  // An event stays on the site until the end of its day, then disappears automatically.
  function isCurrent(e) {
    var day = new Date(e.start); day.setHours(0, 0, 0, 0);
    return day >= startOfToday();
  }

  function upcoming() { return state.events.filter(isCurrent); }

  function eventUrl(e) { return "event.html?id=" + encodeURIComponent(e.id); }

  function whenText(e) {
    return e.showTime ? prettyTime(e.start) : "";
  }

  // Short form: used on the Concert Dates page and the home page.
  function eventCard(e) {
    var li = el("li", "concert has-image");

    var dateBox = el("div", "concert-date");
    dateBox.appendChild(el("span", "d", String(e.start.getDate())));
    dateBox.appendChild(el("span", "m", MONTHS[e.start.getMonth()]));
    dateBox.appendChild(el("span", "y", DAYS[e.start.getDay()] + " " + e.start.getFullYear()));
    li.appendChild(dateBox);

    if (!e.image) {
      // Keep the list lined up on wide screens: a plain panel with the band's logo.
      var blank = link(eventUrl(e), "concert-thumb is-blank");
      blank.setAttribute("tabindex", "-1");
      blank.setAttribute("aria-hidden", "true");
      var logo = el("img");
      logo.src = "images/logo.png"; logo.alt = "";
      blank.appendChild(logo);
      li.appendChild(blank);
    } else {
      var thumb = link(eventUrl(e), "concert-thumb");
      thumb.setAttribute("tabindex", "-1");
      thumb.setAttribute("aria-hidden", "true");
      var img = el("img");
      img.src = e.image; img.alt = ""; img.loading = "lazy";
      thumb.appendChild(img);
      li.appendChild(thumb);
    }

    var body = el("div", "concert-body");
    var h = el("h3");
    h.appendChild(link(eventUrl(e), null, e.title));
    body.appendChild(h);
    var meta = [whenText(e), e.venue].filter(Boolean).join(" · ");
    if (meta) body.appendChild(el("p", "concert-meta", meta));
    var sum = e.summary || excerpt(e.description, 160);
    if (sum) body.appendChild(el("p", "concert-summary", sum));
    if (e.price) body.appendChild(el("p", "concert-price", "Tickets: " + e.price));
    li.appendChild(body);

    var more = link(eventUrl(e), "btn btn-primary", "Details");
    more.setAttribute("aria-label", "Details: " + e.title);
    li.appendChild(more);
    return li;
  }

  function renderEventLists() {
    var list = document.getElementById("concert-list");
    var empty = document.getElementById("concert-empty");
    if (!list) return;
    var items = upcoming();
    var limit = parseInt(list.getAttribute("data-limit"), 10);
    var shown = limit > 0 ? items.slice(0, limit) : items;

    list.innerHTML = "";
    shown.forEach(function (e) { list.appendChild(eventCard(e)); });

    var more = document.getElementById("concert-more");
    if (more) more.hidden = items.length === 0;

    if (empty) {
      empty.hidden = items.length > 0;
      empty.textContent = "";
      if (items.length === 0) {
        if (empty.getAttribute("data-empty")) {
          empty.appendChild(document.createTextNode(empty.getAttribute("data-empty")));
        } else {
          empty.appendChild(document.createTextNode("No concert dates in the diary - please check back later, or why not "));
          empty.appendChild(link("contact.html#subscribe", null, "join our mailing list"));
          empty.appendChild(document.createTextNode(" to be notified of future events."));
        }
      }
    }
  }

  // Turn plain text into paragraphs, keeping line breaks and making web/email addresses clickable.
  function appendRichText(parent, text) {
    String(text || "").replace(/\r\n?/g, "\n").split(/\n\s*\n/).forEach(function (para) {
      para = para.trim();
      if (!para) return;
      var p = el("p");
      para.split("\n").forEach(function (line, i) {
        if (i) p.appendChild(el("br"));
        appendLinkified(p, line);
      });
      parent.appendChild(p);
    });
  }

  function appendLinkified(parent, text) {
    var re = /(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])|([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;
    var last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)));
      if (m[1]) {
        var a = link(m[1], "text-link", m[1].replace(/^https?:\/\//, ""));
        a.target = "_blank"; a.rel = "noopener";
        parent.appendChild(a);
      } else {
        parent.appendChild(link("mailto:" + m[2], "text-link", m[2]));
      }
      last = re.lastIndex;
    }
    if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
  }

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function icsStamp(d) {
    return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "T" + pad(d.getHours()) + pad(d.getMinutes()) + "00";
  }

  function icsEscape(s) { return String(s || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1"); }

  // "Add to calendar": a small .ics file built in the browser (2 hours long by default).
  function calendarLink(e) {
    var end = new Date(e.start.getTime() + 2 * 3600000);
    var where = [e.venue, String(e.address || "").replace(/\s*\n\s*/g, ", ")].filter(Boolean).join(", ");
    var lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Derventio Brass//Events//EN", "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      "UID:" + e.id + "@derventiobrass.co.uk",
      "DTSTAMP:" + icsStamp(new Date()),
      "DTSTART;TZID=Europe/London:" + icsStamp(e.start),
      "DTEND;TZID=Europe/London:" + icsStamp(end),
      "SUMMARY:" + icsEscape(e.title),
      "LOCATION:" + icsEscape(where),
      "DESCRIPTION:" + icsEscape((e.summary || excerpt(e.description, 300)) + "\n" + location.href),
      "URL:" + location.href,
      "END:VEVENT", "END:VCALENDAR"
    ];
    var a = link("data:text/calendar;charset=utf-8," + encodeURIComponent(lines.join("\r\n")), "btn btn-ghost-dark btn-small", "Add to calendar");
    a.setAttribute("download", e.id + ".ics");
    return a;
  }

  function mapLink(e) {
    var q = [e.venue, String(e.address || "").replace(/\s*\n\s*/g, ", ")].filter(Boolean).join(", ");
    var a = link("https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q), "text-link", "Show on a map");
    a.target = "_blank"; a.rel = "noopener";
    return a;
  }

  function detailRow(dl, label, build) {
    var wrap = el("div", "event-detail");
    wrap.appendChild(el("dt", null, label));
    var dd = el("dd");
    build(dd);
    wrap.appendChild(dd);
    dl.appendChild(wrap);
  }

  function addStructuredData(e) {
    var data = {
      "@context": "https://schema.org",
      "@type": "MusicEvent",
      name: e.title,
      startDate: e.start.getFullYear() + "-" + pad(e.start.getMonth() + 1) + "-" + pad(e.start.getDate()) + (e.showTime ? "T" + pad(e.start.getHours()) + ":" + pad(e.start.getMinutes()) : ""),
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      description: e.summary || excerpt(e.description, 300),
      location: { "@type": "Place", name: e.venue || "TBC", address: String(e.address || e.venue || "").replace(/\s*\n\s*/g, ", ") },
      performer: { "@type": "MusicGroup", name: "Derventio Brass" },
      organizer: { "@type": "Organization", name: "Derventio Brass", url: "https://www.derventiobrass.co.uk/" }
    };
    if (e.image) data.image = [new URL(e.image, location.href).href];
    if (e.tickets && e.tickets.url) data.offers = { "@type": "Offer", url: e.tickets.url, availability: "https://schema.org/InStock" };
    var s = el("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(data);
    document.head.appendChild(s);
  }

  // Full form: event.html?id=...
  function renderEventPage() {
    var page = document.getElementById("event-page");
    if (!page) return;
    var id = new URLSearchParams(location.search).get("id");
    var e = state.events.filter(function (x) { return x.id === id; })[0];
    var title = document.getElementById("event-title");
    var when = document.getElementById("event-when");
    var where = document.getElementById("event-where");
    var body = document.getElementById("event-body");
    body.innerHTML = "";

    if (!e || !isCurrent(e)) {
      title.textContent = e ? e.title : "Event not found";
      when.textContent = e ? longDate(e.start) : "";
      where.textContent = "";
      var gone = el("div", "event-gone");
      gone.appendChild(el("p", null, e ? "This event has now taken place." : "Sorry, we can't find that event. It may have been removed, or the link may be wrong."));
      gone.appendChild(link("concerts.html", "btn btn-primary", "See upcoming concerts"));
      body.appendChild(gone);
      document.title = (e ? e.title : "Event not found") + " | Derventio Brass";
      return;
    }

    document.title = e.title + " | Derventio Brass";
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", e.summary || excerpt(e.description, 160));
    title.textContent = e.title;
    when.textContent = longDate(e.start) + (e.showTime ? ", " + prettyTime(e.start) : "");
    where.textContent = e.venue;

    var layout = el("div", "event-layout");
    var main = el("article", "event-main");
    if (e.image) {
      var fig = el("figure", "event-image");
      var img = el("img");
      img.src = e.image; img.alt = e.imageAlt || e.title;
      fig.appendChild(img);
      main.appendChild(fig);
    }
    var prose = el("div", "prose event-description");
    appendRichText(prose, e.description || e.summary);
    main.appendChild(prose);
    main.appendChild(link("concerts.html", "text-link event-back", "← All concert dates"));

    var card = el("aside", "event-card");
    card.setAttribute("aria-label", "Event details");
    var dl = el("dl");
    detailRow(dl, "When", function (dd) {
      dd.appendChild(el("strong", null, longDate(e.start)));
      if (e.showTime) dd.appendChild(el("span", null, "Starts " + prettyTime(e.start)));
      dd.appendChild(calendarLink(e));
    });
    if (e.venue || e.address) {
      detailRow(dl, "Where", function (dd) {
        if (e.venue) dd.appendChild(el("strong", null, e.venue));
        if (e.address) {
          var addr = el("span", "event-address");
          String(e.address).trim().split(/\n/).forEach(function (line, i) {
            if (i) addr.appendChild(el("br"));
            addr.appendChild(document.createTextNode(line.trim()));
          });
          dd.appendChild(addr);
        }
        dd.appendChild(mapLink(e));
      });
    }
    var t = e.tickets || {};
    if (e.price || t.phone || t.email || t.url || t.notes) {
      detailRow(dl, "Tickets", function (dd) {
        if (e.price) dd.appendChild(el("strong", null, e.price));
        var ways = el("ul", "ticket-ways");
        if (t.phone) {
          var li1 = el("li"); li1.appendChild(el("span", "label", "Phone"));
          li1.appendChild(link("tel:" + String(t.phone).replace(/[^\d+]/g, ""), null, t.phone));
          ways.appendChild(li1);
        }
        if (t.email) {
          var li2 = el("li"); li2.appendChild(el("span", "label", "Email"));
          li2.appendChild(link("mailto:" + t.email + "?subject=" + encodeURIComponent("Tickets: " + e.title), null, t.email));
          ways.appendChild(li2);
        }
        if (ways.children.length) dd.appendChild(ways);
        if (t.notes) dd.appendChild(el("span", "ticket-notes", t.notes));
        if (t.url) {
          var buy = link(t.url, "btn btn-primary btn-block", t.url_label || "Buy tickets online");
          buy.target = "_blank"; buy.rel = "noopener";
          dd.appendChild(buy);
        }
      });
    }
    card.appendChild(dl);

    layout.appendChild(main);
    layout.appendChild(card);
    body.appendChild(layout);
    addStructuredData(e);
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
    if (file.indexOf(".") === -1) file += ".html"; // Cloudflare Pages serves /players for players.html
    var here = file;
    if (file === "event.html") here = "concerts.html"; // an event page sits under Concert Dates
    if (/^player-/.test(file)) here = "players.html"; // a player's page sits under Players
    document.querySelectorAll("#site-nav a").forEach(function (a) {
      if (a.getAttribute("href") === here) a.setAttribute("aria-current", "page");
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
    renderEventLists(); // home page and Concert Dates
    renderEventPage();  // event.html
  }

  /* ---------- boot ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    var y = document.getElementById("year");
    if (y) y.textContent = new Date().getFullYear();

    initNav();
    markCurrentPage();
    initRepertoire();
    initLightbox();
    initGallery();
    initReveal();

    loadEvents().then(renderAll);
  });
})();
