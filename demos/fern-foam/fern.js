/* Fern & Foam — small page script. No libraries.
   A thin reading line, sections that settle in as you scroll, rows that
   arrive one after another, a small pointer tilt, and a call bar on phones.
   All of it stops when the reader asks for reduced motion. */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var canObserve = "IntersectionObserver" in window;
  var raf = window.requestAnimationFrame.bind(window);
  var tiltItems = document.querySelectorAll(".tilt");

  /* ---------- 1. reading line ---------- */
  var progress = document.createElement("div");
  progress.className = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);

  /* ---------- 2. what settles in, and in what order ---------- */
  function mark(el, index) {
    if (!el || el.classList.contains("tilt") || el.classList.contains("rv")) return;
    el.classList.add("rv");
    if (typeof index === "number") el.style.setProperty("--rv-i", Math.min(index, 6));
  }

  // direct children of each section's inner wrap
  Array.prototype.forEach.call(document.querySelectorAll("main section .wrap > *"), function (el) {
    mark(el);
  });

  // rows and list items arrive one after another
  Array.prototype.forEach.call(document.querySelectorAll("main section ul, main section tbody"), function (group) {
    Array.prototype.forEach.call(group.children, function (child, index) {
      mark(child, index);
    });
  });

  // groups marked data-stagger arrive one after another
  Array.prototype.forEach.call(document.querySelectorAll("[data-stagger]"), function (group) {
    Array.prototype.forEach.call(group.children, function (child, index) {
      mark(child, index);
    });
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

  /* ---------- 3. pointer tilt ---------- */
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
      if (!queued) { queued = true; raf(paintTilt); }
    }, { passive: true });
  }

  /* ---------- 4. reading line and call bar on one scroll pass ---------- */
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
