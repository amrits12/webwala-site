/* Vardhan & Mehra — page script. No libraries.
   The brass rule under the masthead draws itself. Practice areas and
   answers come in quietly. The case notes settle one after another. The
   portraits and the colonnade take a small tilt, and phones get a call bar. */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var canObserve = "IntersectionObserver" in window;
  var raf = window.requestAnimationFrame.bind(window);

  /* ---------- 1. reading line ---------- */
  var progress = document.createElement("div");
  progress.className = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);

  /* ---------- 2. what comes in ---------- */
  var calm = document.querySelectorAll(
    ".opening-line, .opening-body p, .opening-actions, .opening-note, " +
    ".sec-head h2, .sec-head p, .area, .practice-foot, " +
    ".band-head h2, .band-head p, .partner, .band-note, " +
    ".fees-in > div > h2, .fees-in > div > p, .fee-panel, " +
    ".questions-head h2, .questions-head p, .qa > div, .disclaimer, " +
    ".office-in > div > h2, .office-in > div > p, .office-in > div > address, " +
    ".office-in > div > .small, .office-in > div > .actions, .office-side > *"
  );

  var counters = { ".areas": 0, ".partners": 0, ".qa": 0 };

  Array.prototype.forEach.call(calm, function (el) {
    if (el.classList.contains("tilt") || el.classList.contains("rv")) return;
    el.classList.add("rv");

    var parent = el.parentNode;
    Object.keys(counters).forEach(function (selector) {
      if (parent.matches && parent.matches(selector)) {
        el.style.setProperty("--rv-i", Math.min(counters[selector], 6));
        counters[selector] += 1;
      }
    });
  });

  // case notes have their own settle, keyed on the "in" class alone
  var notes = document.querySelectorAll(".notes .note-row");
  Array.prototype.forEach.call(notes, function (row, index) {
    row.style.setProperty("--rv-i", index);
  });

  var revealItems = document.querySelectorAll(".rv");

  if (reduceMotion || !canObserve) {
    Array.prototype.forEach.call(revealItems, function (el) { el.classList.add("in"); });
    Array.prototype.forEach.call(notes, function (el) { el.classList.add("in"); });
  } else {
    var observer = new IntersectionObserver(function (records) {
      records.forEach(function (record) {
        if (!record.isIntersecting) return;
        record.target.classList.add("in");
        observer.unobserve(record.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });

    Array.prototype.forEach.call(revealItems, function (el) { observer.observe(el); });
    Array.prototype.forEach.call(notes, function (el) { observer.observe(el); });
  }

  /* ---------- 3. pointer tilt ---------- */
  var pointerX = 0;
  var pointerY = 0;
  var moved = false;
  var tiltQueued = false;
  var live = null;
  var tiltItems = document.querySelectorAll(".tilt");

  function paintTilt() {
    tiltQueued = false;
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
        live = { el: el, max: parseFloat(el.dataset.tilt) || 4, box: el.getBoundingClientRect() };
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
      if (!tiltQueued) { tiltQueued = true; raf(paintTilt); }
    }, { passive: true });
  }

  /* ---------- 4. one scroll pass ---------- */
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
      if (callbar) callbar.classList.toggle("on", y > 320);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
