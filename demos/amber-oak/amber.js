/* Amber & Oak — page script. No libraries.
   Paper drops onto the board: the slips at the top and the chits by the
   till swing down from above with a small settle. The baker's timeline
   runs in order. Everything else stays still except the reading line and
   the phone call bar. */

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

  /* ---------- 2. what settles in ---------- */
  var settle = document.querySelectorAll(
    ".intro-copy h1, .intro-lede, .intro-body, .intro-line, " +
    ".menu-head h2, .menu-head p, .menu-block, .menu-foot p, " +
    ".baker-copy h2, .baker-copy p, .timeline li, .note, " +
    ".chits-head h2, .chits-head p, .week-head h2, .week-head p, .week-row, " +
    ".come-main h2, .come-main p, .come-main address, .come-side h3, .come-side table, .side-list li"
  );

  Array.prototype.forEach.call(settle, function (el, index) {
    if (el.classList.contains("tilt")) return;
    el.classList.add("rv");
    if (el.tagName === "LI" && el.parentNode.classList.contains("timeline")) {
      el.style.setProperty("--rv-i", Math.min(index % 8, 6));
    }
  });

  // the slips and chits do not fade; they drop, so they get the "in" class only
  var paper = document.querySelectorAll(".slip, .chit");
  Array.prototype.forEach.call(document.querySelectorAll(".board-in, .chits"), function (group) {
    var items = group.querySelectorAll(".slip, .chit");
    Array.prototype.forEach.call(items, function (item, index) {
      item.style.setProperty("--rv-i", index);
    });
  });

  var revealItems = document.querySelectorAll(".rv");

  if (reduceMotion || !canObserve) {
    Array.prototype.forEach.call(revealItems, function (el) { el.classList.add("in"); });
    Array.prototype.forEach.call(paper, function (el) { el.classList.add("in"); });
  } else {
    var observer = new IntersectionObserver(function (records) {
      records.forEach(function (record) {
        if (!record.isIntersecting) return;
        record.target.classList.add("in");
        observer.unobserve(record.target);
      });
    }, { rootMargin: "0px 0px -5% 0px", threshold: 0.06 });

    Array.prototype.forEach.call(revealItems, function (el) { observer.observe(el); });
    Array.prototype.forEach.call(paper, function (el) { observer.observe(el); });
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
