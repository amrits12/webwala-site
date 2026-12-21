/* Lument Dental Care — small page script. No libraries.
   Four quiet things: one answer open at a time, a thin progress line,
   sections that settle in on scroll, a small pointer tilt on photos,
   and a call bar on phones once you are past the first screen. */

(function () {
  "use strict";

  /* ---------- 1. question list: one answer open at a time ---------- */
  var details = document.querySelectorAll(".faq-list details");
  Array.prototype.forEach.call(details, function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      Array.prototype.forEach.call(details, function (other) {
        if (other !== item) other.open = false;
      });
    });
  });

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var canObserve = "IntersectionObserver" in window;
  var raf = window.requestAnimationFrame.bind(window);

  /* ---------- 2. reading line at the top ---------- */
  var progress = document.createElement("div");
  progress.className = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);

  /* ---------- 3. sections settle in, rows stagger ---------- */
  // Groups whose children arrive one after another.
  var groups = [".facts-in", ".service-list", ".price-table tbody", ".patient-notes", ".faq-list", ".cred-list", ".visit-card ul"];

  groups.forEach(function (selector) {
    var group = document.querySelector(selector);
    if (!group) return;
    Array.prototype.forEach.call(group.children, function (child, index) {
      child.classList.add("rv");
      child.style.setProperty("--rv-i", Math.min(index, 6));
    });
  });

  var singles = document.querySelectorAll(
    ".hero-copy > *, .hero-photo, .block h2, .block-lede, .small-print, .table-wrap, " +
    ".dentist-copy > p, .dentist-copy .cred-list, .timings-photo, .visit-copy > *, .visit-card"
  );

  // The tilt elements are not revealed with a transform, so the two do not fight.
  var tiltItems = document.querySelectorAll(".tilt");

  Array.prototype.forEach.call(singles, function (el) {
    if (el.classList.contains("rv") || el.classList.contains("tilt")) return;
    el.classList.add("rv");
  });

  var revealItems = document.querySelectorAll(".rv");

  if (reduceMotion || !canObserve) {
    Array.prototype.forEach.call(revealItems, function (el) { el.classList.add("in"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });

    Array.prototype.forEach.call(revealItems, function (el) { revealObserver.observe(el); });
  }

  /* ---------- 4. pointer tilt on photos and the price block ---------- */
  var pointerX = 0;
  var pointerY = 0;
  var moved = false;
  var queued = false;
  var live = null;

  function paintTilt() {
    queued = false;
    if (!moved || !live) return;
    moved = false;
    var box = live.box;
    var px = (pointerX - box.left) / box.width - 0.5;
    var py = (pointerY - box.top) / box.height - 0.5;
    live.el.style.setProperty("--ty", (px * live.max).toFixed(2) + "deg");
    live.el.style.setProperty("--tx", (-py * live.max).toFixed(2) + "deg");
  }

  if (finePointer && !reduceMotion && tiltItems.length) {
    Array.prototype.forEach.call(tiltItems, function (el) {
      el.addEventListener("pointerenter", function () {
        var box = el.getBoundingClientRect();
        live = { el: el, max: parseFloat(el.dataset.tilt) || 4, box: box };
        el.classList.add("is-live");
      });

      el.addEventListener("pointerleave", function () {
        el.style.setProperty("--tx", "0deg");
        el.style.setProperty("--ty", "0deg");
        el.classList.remove("is-live");
        if (live && live.el === el) live = null;
      });
    });

    document.addEventListener("pointermove", function (event) {
      pointerX = event.clientX;
      pointerY = event.clientY;
      moved = true;
      if (!queued) { queued = true; raf(paintTilt); }
    }, { passive: true });
  }

  /* ---------- 5. progress line and call bar on one scroll pass ---------- */
  var callbar = document.querySelector(".callbar");
  var scrollQueued = false;

  function onScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    raf(function () {
      scrollQueued = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var y = window.scrollY;
      progress.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + "%";

      if (callbar) {
        if (y > 320) callbar.classList.add("on");
        else callbar.classList.remove("on");
      }
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
