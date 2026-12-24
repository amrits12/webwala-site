/* Kesar IELTS & Study Abroad demo: reveals, counters, tilt, parallax and the
   free demo form. Plain JavaScript, no libraries. */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* ---------- scroll reveal ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.rv'));
  if (reduce || !hasIO) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.06 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- count up numbers ---------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll('.count'));
  var runCount = function (el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var decimals = parseInt(el.getAttribute('data-decimals'), 10) || 0;
    var format = function (value) {
      return value.toLocaleString('en-IN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      });
    };
    if (reduce) { el.textContent = format(target); return; }
    var start = null;
    var duration = 1500;
    var tick = function (now) {
      if (start === null) start = now;
      var progress = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = format(target * eased);
      if (progress < 1) window.requestAnimationFrame(tick);
      else el.textContent = format(target);
    };
    window.requestAnimationFrame(tick);
    /* the final value must land even if frames are paused offscreen */
    window.setTimeout(function () { el.textContent = format(target); }, duration + 250);
  };

  if (!hasIO) {
    counters.forEach(runCount);
  } else {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          runCount(entry.target);
          countIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { countIO.observe(el); });
  }

  /* ---------- header shadow ---------- */
  var head = document.querySelector('.head');
  var onScrollHead = function () {
    if (!head) return;
    head.classList.toggle('is-stuck', window.scrollY > 8);
  };
  window.addEventListener('scroll', onScrollHead, { passive: true });
  onScrollHead();

  /* ---------- parallax on the hero photo ---------- */
  var heroBg = document.querySelector('.hero__bg');
  var hero = document.querySelector('.hero');
  var parallaxItems = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  var ticking = false;

  var paintParallax = function () {
    ticking = false;
    if (reduce) return;
    var y = window.scrollY;
    if (heroBg && hero && y < hero.offsetHeight + 200) {
      heroBg.style.transform = 'translate3d(0,' + (y * 0.14).toFixed(2) + 'px,0)';
    }
    parallaxItems.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight || rect.bottom < 0) return;
      var mid = rect.top + rect.height / 2 - window.innerHeight / 2;
      var amount = parseFloat(el.getAttribute('data-parallax')) || 0;
      el.style.transform = 'translate3d(0,' + (mid * -amount).toFixed(2) + 'px,0)';
    });
  };

  var requestParallax = function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(paintParallax);
  };

  if (!reduce) {
    window.addEventListener('scroll', requestParallax, { passive: true });
    window.addEventListener('resize', requestParallax);
    requestParallax();
  }

  /* ---------- pointer tilt on cards ---------- */
  if (finePointer && !reduce) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-tilt]'), function (card) {
      var frame = null;
      var move = function (event) {
        var rect = card.getBoundingClientRect();
        var x = (event.clientX - rect.left) / rect.width - 0.5;
        var y = (event.clientY - rect.top) / rect.height - 0.5;
        if (frame) window.cancelAnimationFrame(frame);
        frame = window.requestAnimationFrame(function () {
          card.style.transform = 'perspective(900px) rotateX(' + (y * -3).toFixed(2) + 'deg) rotateY(' + (x * 3).toFixed(2) + 'deg) translateY(-3px)';
        });
      };
      var reset = function () {
        if (frame) window.cancelAnimationFrame(frame);
        card.style.transform = '';
      };
      card.addEventListener('pointermove', move);
      card.addEventListener('pointerleave', reset);
    });
  }

  /* ---------- one open question at a time ---------- */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll('.faq__item'));
  if (!('name' in document.createElement('details'))) {
    faqItems.forEach(function (item) {
      item.addEventListener('toggle', function () {
        if (!item.open) return;
        faqItems.forEach(function (other) { if (other !== item) other.open = false; });
      });
    });
  }

  /* ---------- free demo form ---------- */
  var form = document.getElementById('demo-form');
  var done = document.getElementById('demo-done');
  var doneTitle = document.getElementById('done-title');
  var doneLine = document.getElementById('done-line');
  var again = document.getElementById('demo-again');
  if (!form || !done) return;

  var markBad = function (field) {
    field.setAttribute('aria-invalid', 'true');
    field.style.borderColor = '#bf4f2e';
    field.addEventListener('input', function clear() {
      field.removeAttribute('aria-invalid');
      field.style.borderColor = '';
      field.removeEventListener('input', clear);
    });
  };

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var name = form.elements.name;
    var phone = form.elements.phone;
    var course = form.elements.course;
    var batch = form.elements.batch;
    var fields = [name, phone, course, batch];
    var firstBad = null;
    var phoneDigits = (phone.value || '').replace(/\D/g, '');

    fields.forEach(function (field) {
      var ok = field.checkValidity();
      if (field === phone) ok = ok && phoneDigits.length >= 10 && phoneDigits.length <= 13;
      if (!ok) {
        markBad(field);
        if (!firstBad) firstBad = field;
      }
    });

    if (firstBad) {
      firstBad.focus();
      return;
    }

    var fullName = name.value.trim().replace(/\s+/g, ' ');
    var firstName = fullName.split(' ')[0];
    doneTitle.textContent = 'Seat held, ' + firstName + '.';
    doneLine.textContent = 'You are on the list for the free demo class for ' + course.value +
      ', ' + batch.value.toLowerCase() + ' batch. We will call you on ' + phone.value.trim() +
      ' to confirm the day and time.';

    form.hidden = true;
    done.hidden = false;
    done.focus({ preventScroll: true });
    done.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  });

  if (again) {
    again.addEventListener('click', function () {
      done.hidden = true;
      form.hidden = false;
      form.reset();
      form.elements.name.focus();
    });
  }
})();
