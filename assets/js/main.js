// Touché — site interactions
(function () {
  "use strict";

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Navbar: solid on scroll, mobile toggle, current link ---------- */
  var nav = $("#nav");
  var toggle = $("#navToggle");
  var toTop = $("#toTop");

  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle("is-solid", y > 40);
    toTop.classList.toggle("is-visible", y > 700);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function closeMenu() {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    toggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
  }
  toggle.addEventListener("click", function () {
    var open = !nav.classList.contains("is-open");
    if (!open) return closeMenu();
    nav.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
    toggle.innerHTML = '<i class="fa-solid fa-xmark"></i>';
  });
  $$("#mobileNav a").forEach(function (a) { a.addEventListener("click", closeMenu); });
  window.addEventListener("resize", function () { if (window.innerWidth >= 960) closeMenu(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

  var navLinks = $$(".nav-links a");
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle("is-current", a.getAttribute("href") === "#" + en.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["about", "menu", "reservation", "events", "gallery", "contact"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  /* ---------- Menu tabs ---------- */
  var tabs = $$(".tab");
  var dishes = $$("#menuList .dish");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var f = tab.getAttribute("data-filter");
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
      });
      dishes.forEach(function (d) {
        d.hidden = !(f === "all" || d.getAttribute("data-cat") === f);
      });
    });
  });

  /* ---------- Featured dishes carousel arrows ---------- */
  $$("[data-scroll]").forEach(function (btn) {
    var track = document.getElementById(btn.getAttribute("data-scroll"));
    var dir = Number(btn.getAttribute("data-dir"));
    btn.addEventListener("click", function () {
      var card = track.firstElementChild;
      var step = card ? card.getBoundingClientRect().width + 19 : track.clientWidth;
      track.scrollBy({ left: dir * step, behavior: "smooth" });
    });
  });
  function updateArrows() {
    var track = $("#featuredTrack");
    if (!track) return;
    var max = track.scrollWidth - track.clientWidth - 2;
    $$('[data-scroll="featuredTrack"]').forEach(function (b) {
      b.disabled = b.getAttribute("data-dir") === "-1" ? track.scrollLeft <= 2 : track.scrollLeft >= max;
    });
  }
  var featuredTrack = $("#featuredTrack");
  if (featuredTrack) {
    featuredTrack.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    updateArrows();
  }

  /* ---------- Reservation form ---------- */
  var form = $("#resForm");
  var dateInput = $("#resDate");
  var confirmBox = $("#resConfirm");

  function isoLocal(d) {
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }
  var today = isoLocal(new Date());
  dateInput.min = today;
  dateInput.value = today;

  function checkField(input) {
    var field = input.closest(".field");
    var ok = input.checkValidity();
    if (input === dateInput && input.value && input.value < today) ok = false;
    field.classList.toggle("invalid", !ok);
    return ok;
  }
  $$("input", form).forEach(function (input) {
    input.addEventListener("blur", function () { if (input.value) checkField(input); });
    input.addEventListener("input", function () {
      if (input.closest(".field").classList.contains("invalid")) checkField(input);
    });
  });

  function prettyDate(iso) {
    var p = iso.split("-");
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  }
  function prettyTime(t) {
    var p = t.split(":");
    var h = Number(p[0]);
    var suffix = h >= 12 ? "PM" : "AM";
    return ((h % 12) || 12) + ":" + p[1] + " " + suffix;
  }
  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var inputs = $$("input", form);
    var allOk = inputs.map(checkField).every(Boolean);
    if (!allOk) {
      var firstBad = $(".field.invalid input", form);
      if (firstBad) firstBad.focus();
      return;
    }
    var data = new FormData(form);
    var guests = Number(data.get("guests"));
    confirmBox.innerHTML =
      "<strong>Thank you, " + escapeHtml(String(data.get("name")).trim().split(" ")[0]) + "!</strong> " +
      "Your table for " + guests + (guests === 1 ? " person" : " people") + " on " +
      prettyDate(String(data.get("date"))) + " at " + prettyTime(String(data.get("time"))) +
      " is requested. We'll send a confirmation to " + escapeHtml(String(data.get("email"))) + ".";
    confirmBox.hidden = false;
    form.reset();
    dateInput.value = today;
    confirmBox.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  // "Reserve" buttons on events prefill the date and time
  $$("[data-book]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      dateInput.value = btn.getAttribute("data-book");
      $("#resTime").value = btn.getAttribute("data-time") || "18:00";
      confirmBox.hidden = true;
      setTimeout(function () { $("#resName").focus({ preventScroll: true }); }, 600);
    });
  });

  /* ---------- Testimonials slider ---------- */
  var slides = $("#slides");
  var slideEls = $$(".slide", slides);
  var dotsWrap = $("#dots");
  var current = 0;
  var dots = slideEls.map(function (_, i) {
    var b = document.createElement("button");
    b.setAttribute("aria-label", "Show review " + (i + 1));
    b.addEventListener("click", function () { go(i); });
    dotsWrap.appendChild(b);
    return b;
  });
  function go(i) {
    current = (i + slideEls.length) % slideEls.length;
    slides.style.transform = "translateX(" + (-100 * current) + "%)";
    dots.forEach(function (d, j) { d.setAttribute("aria-current", j === current ? "true" : "false"); });
    slideEls.forEach(function (s, j) { s.setAttribute("aria-hidden", j === current ? "false" : "true"); });
  }
  $("#prevSlide").addEventListener("click", function () { go(current - 1); });
  $("#nextSlide").addEventListener("click", function () { go(current + 1); });
  // swipe support
  var startX = null;
  slides.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
  slides.addEventListener("touchend", function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) go(current + (dx < 0 ? 1 : -1));
    startX = null;
  });
  go(0);

  /* ---------- Newsletter ---------- */
  var newsForm = $("#newsForm");
  var newsEmail = $("#newsEmail");
  var newsMsg = $("#newsMsg");
  newsForm.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!newsEmail.checkValidity()) {
      newsMsg.textContent = "Please enter a valid email address.";
      newsEmail.focus();
      return;
    }
    newsMsg.textContent = "Thanks! " + newsEmail.value + " is on the list.";
    newsForm.reset();
  });

  /* ---------- Gallery lightbox ---------- */
  var items = $$(".g-item");
  var lb = $("#lightbox");
  var lbImg = $("#lbImg");
  var lbIndex = 0;
  var lastFocus = null;
  function show(i) {
    lbIndex = (i + items.length) % items.length;
    var img = $("img", items[lbIndex]);
    lbImg.src = img.src;
    lbImg.alt = img.alt;
  }
  function openLb(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    $("#lbClose").focus();
  }
  function closeLb() {
    lb.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  items.forEach(function (it, i) {
    it.setAttribute("aria-label", "Open photo: " + $("img", it).alt);
    it.addEventListener("click", function () { openLb(i); });
  });
  $("#lbClose").addEventListener("click", closeLb);
  $("#lbPrev").addEventListener("click", function () { show(lbIndex - 1); });
  $("#lbNext").addEventListener("click", function () { show(lbIndex + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") show(lbIndex - 1);
    if (e.key === "ArrowRight") show(lbIndex + 1);
  });

  /* ---------- Footer year ---------- */
  $("#year").textContent = new Date().getFullYear();
})();
