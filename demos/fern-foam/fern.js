/* Fern & Foam — page script. No libraries.
   The pour photo drifts a little as you scroll, the guest book entries are
   written in from the left, the house notes settle row by row, and phones
   get a call bar. The opening type is left alone, so the page reads at once. */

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

  /* ---------- 2. a few things settle in ---------- */
  var settle = document.querySelectorAll(
    ".opening-main h1, .opening-lede, .opening-body, .pour figcaption, " +
    ".card-head h2, .card-head p, .card-col h3, .card-change, " +
    ".beans-copy h2, .beans-copy p, .house-head h2, .house-head p, .notes li, " +
    ".guest-copy h2, .guest-copy p, .find-address h2, .find-address p, .find-address address, " +
    ".find-hours h3, .find-hours p, .counter-photo figcaption"
  );

  Array.prototype.forEach.call(settle, function (el, index) {
    if (el.classList.contains("tilt")) return;
    el.classList.add("rv");
    if (el.tagName === "LI") el.style.setProperty("--rv-i", Math.min(index % 7, 6));
  });

  // guest book entries are revealed by clip-path instead of a fade
  var entries = document.querySelectorAll(".gb-entry");
  Array.prototype.forEach.call(entries, function (entry, index) {
    entry.style.setProperty("--rv-i", index);
  });

  var revealItems = document.querySelectorAll(".rv");

  // The entries are clipped to nothing before they arrive, so they cannot
  // be observed themselves. The book is observed, and the entries follow.
  function writeEntries() {
    Array.prototype.forEach.call(entries, function (el) { el.classList.add("in"); });
  }

  var book = document.querySelector(".guestbook");

  if (reduceMotion || !canObserve) {
    Array.prototype.forEach.call(revealItems, function (el) { el.classList.add("in"); });
    writeEntries();
  } else {
    var observer = new IntersectionObserver(function (records) {
      records.forEach(function (record) {
        if (!record.isIntersecting) return;
        record.target.classList.add("in");
        observer.unobserve(record.target);
      });
    }, { rootMargin: "0px 0px -5% 0px", threshold: 0.06 });

    Array.prototype.forEach.call(revealItems, function (el) { observer.observe(el); });

    if (book) {
      var bookObserver = new IntersectionObserver(function (records) {
        records.forEach(function (record) {
          if (!record.isIntersecting) return;
          writeEntries();
          bookObserver.unobserve(record.target);
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });
      bookObserver.observe(book);
    }
  }

  /* ---------- 3. slow parallax on the pour photo ---------- */
  var pour = document.querySelector(".pour img");
  var pourBox = document.querySelector(".pour");
  var pourQueued = false;

  function paintPour() {
    pourQueued = false;
    if (!pour || reduceMotion) return;
    var box = pourBox.getBoundingClientRect();
    if (box.bottom < -80 || box.top > window.innerHeight + 80) return;
    var offset = (box.top + box.height / 2 - window.innerHeight / 2) / window.innerHeight;
    var shift = Math.max(-1, Math.min(1, offset)) * 22;
    pour.style.transform = "translate3d(0," + (-shift).toFixed(1) + "px,0) scale(1.07)";
  }

  function onScroll() {
    if (pourQueued) return;
    pourQueued = true;
    raf(function () {
      paintPour();
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var y = window.scrollY;
      progress.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + "%";
      if (callbar) callbar.classList.toggle("on", y > 320);
    });
  }

  /* ---------- 4. pointer tilt, photographs only ---------- */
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

  /* ---------- 5. one scroll pass ---------- */
  var callbar = document.querySelector(".callbar");

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  onScroll();
})();
