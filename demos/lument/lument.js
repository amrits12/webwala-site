/* Lument Dental Care — page script. No libraries.
   The page behaves like a notice sheet: it says whether the clinic is open
   now, marks today in the week strip, reads the fee list out row by row,
   and keeps a reading line and a call bar on phones. */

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

  /* ---------- 2. open now? Sunday is closed ---------- */
  // [openHour, openMinute, closeHour, closeMinute] for morning and evening.
  var WEEK = {
    0: [],
    1: [[10, 0, 13, 30], [17, 0, 20, 0]],
    2: [[10, 0, 13, 30], [17, 0, 20, 0]],
    3: [[10, 0, 13, 30], [17, 0, 20, 0]],
    4: [[10, 0, 13, 30], [17, 0, 20, 0]],
    5: [[10, 0, 13, 30], [17, 0, 20, 0]],
    6: [[10, 0, 13, 30], [17, 0, 19, 0]]
  };
  var DAY_NAME = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  function minutes(h, m) { return h * 60 + m; }

  function clock(h, m) {
    var suffix = h < 12 ? "am" : "pm";
    var hour = h % 12 === 0 ? 12 : h % 12;
    return hour + (m ? "." + (m < 10 ? "0" + m : m) : " " + suffix);
  }

  function shortClock(h, m) {
    var suffix = h < 12 ? "am" : "pm";
    var hour = h % 12 === 0 ? 12 : h % 12;
    return hour + (m ? "." + (m < 10 ? "0" + m : m) : "") + " " + suffix;
  }

  var now = new Date();
  var today = now.getDay();
  var nowMin = minutes(now.getHours(), now.getMinutes());
  var slots = WEEK[today];
  var openNow = null;
  var closesAt = null;

  slots.forEach(function (slot) {
    if (nowMin >= minutes(slot[0], slot[1]) && nowMin < minutes(slot[2], slot[3])) {
      openNow = slot;
      closesAt = shortClock(slot[2], slot[3]);
    }
  });

  var stateLine = document.querySelector("[data-open-state]");
  var openLine = document.querySelector("[data-open-line]");

  if (openNow) {
    if (stateLine) stateLine.textContent = "Open now · until " + closesAt;
    if (stateLine) stateLine.classList.add("is-open");
    if (openLine) openLine.textContent = "Open now. The clinic closes at " + closesAt + ". Walk in, or call ahead to shorten the wait.";
  } else {
    // find the next opening, up to a week ahead
    var nextDay = today;
    var nextSlot = null;
    for (var step = 0; step < 8 && !nextSlot; step += 1) {
      var probeDay = (today + step) % 7;
      var probeSlots = WEEK[probeDay];
      for (var i = 0; i < probeSlots.length; i += 1) {
        var s = probeSlots[i];
        var startsIn = minutes(s[0], s[1]);
        if (step > 0 || startsIn > nowMin) { nextSlot = { s: s, day: probeDay }; break; }
      }
      nextDay = probeDay;
    }
    if (nextSlot) {
      var when = nextSlot.day === today ? "later today" : (nextSlot.day === (today + 1) % 7 ? "tomorrow" : "on " + DAY_NAME[nextSlot.day]);
      if (stateLine) stateLine.textContent = "Closed now · opens " + when + " at " + shortClock(nextSlot.s[0], nextSlot.s[1]);
      if (openLine) openLine.textContent = "Closed now. The clinic opens " + when + " at " + shortClock(nextSlot.s[0], nextSlot.s[1]) + ". Sunday is closed; the phone is checked until about 9 pm.";
    }
  }

  // mark today in the week strip
  var todayCell = document.querySelector('[data-day="' + today + '"]');
  if (todayCell) todayCell.classList.add("is-today");

  /* ---------- 3. reading line and call bar ---------- */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var canObserve = "IntersectionObserver" in window;
  var raf = window.requestAnimationFrame.bind(window);

  var progress = document.createElement("div");
  progress.className = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);

  /* ---------- 4. the fee list is read out row by row ---------- */
  Array.prototype.forEach.call(document.querySelectorAll(".fee-row"), function (row, index) {
    row.classList.add("rv", "rv-row");
    row.style.setProperty("--rv-i", Math.min(index, 9));
  });

  // a few heads and lists settle in, nothing else
  var calm = document.querySelectorAll(
    ".block h2, .block-lede, .status-line, .status-note, .service-item, .pn-row, .day, " +
    ".fee-foot p, .timings-notes p, .coming-main > *, .coming-notes, .faq-list details, .cred-list > div"
  );

  Array.prototype.forEach.call(calm, function (el, index) {
    if (el.classList.contains("rv") || el.classList.contains("tilt")) return;
    el.classList.add("rv");
    if (el.classList.contains("day") || el.classList.contains("service-item")) {
      el.style.setProperty("--rv-i", Math.min(index % 7, 6));
    }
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
    }, { rootMargin: "0px 0px -5% 0px", threshold: 0.06 });
    Array.prototype.forEach.call(revealItems, function (el) { revealObserver.observe(el); });
  }

  /* ---------- 5. pointer tilt, photographs only ---------- */
  var pointerX = 0;
  var pointerY = 0;
  var moved = false;
  var queued = false;
  var live = null;
  var tiltItems = document.querySelectorAll(".tilt");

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

  /* ---------- 6. one scroll pass ---------- */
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
