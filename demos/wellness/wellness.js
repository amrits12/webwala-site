/* Sukha Wellness demo: hero line reveal, scroll reveals, checklist ticks,
   animated counters, scroll progress, chapter rail, mobile menu, parallax,
   3D tilt, swipeable client stories and the breakfast plan form.
   Plain JavaScript, no libraries. */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hasIO = 'IntersectionObserver' in window;

  function $(selector, root) { return (root || document).querySelector(selector); }
  function $$(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }

  /* ---------- hero headline reveal ---------- */
  var hero = $('.hero');
  if (hero) {
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { hero.classList.add('is-live'); });
    });
  }

  /* ---------- scroll reveal ---------- */
  var revealItems = $$('.rv');
  if (reduce || !hasIO) {
    revealItems.forEach(function (el) { el.classList.add('in'); });
  } else {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealIO.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.07 });
    revealItems.forEach(function (el) { revealIO.observe(el); });
  }

  /* ---------- checklist ticks ---------- */
  var checkin = $('.checkin');
  if (checkin && hasIO && !reduce) {
    var checkIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          checkin.classList.add('is-lit');
          checkIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18 });
    checkIO.observe(checkin);
  } else if (checkin) {
    checkin.classList.add('is-lit');
  }

  /* ---------- count up numbers ---------- */
  function runCount(el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var decimals = parseInt(el.getAttribute('data-decimals'), 10) || 0;
    function format(value) {
      return value.toLocaleString('en-IN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      });
    }
    if (reduce) { el.textContent = format(target); return; }
    var start = null;
    var duration = 1600;
    function tick(now) {
      if (start === null) start = now;
      var progress = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = format(target * eased);
      if (progress < 1) window.requestAnimationFrame(tick);
      else el.textContent = format(target);
    }
    window.requestAnimationFrame(tick);
    window.setTimeout(function () { el.textContent = format(target); }, duration + 250);
  }
  var counters = $$('.count');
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
    }, { threshold: 0.45 });
    counters.forEach(function (el) { countIO.observe(el); });
  }

  /* ---------- header state + progress bar ---------- */
  var head = $('.head');
  var progressBar = $('#progress-bar');
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (head) head.classList.toggle('is-stuck', y > 10);
    if (progressBar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
      progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- chapter rail + nav highlight ---------- */
  var railLinks = $$('.rail a');
  var navLinks = $$('.nav a');
  function setActive(hash) {
    railLinks.forEach(function (link) {
      link.classList.toggle('is-active', link.getAttribute('href') === '#' + hash);
    });
    navLinks.forEach(function (link) {
      link.classList.toggle('is-active', link.getAttribute('href') === '#' + hash);
    });
  }
  var chapters = $$('[data-chapter]');
  if (hasIO && chapters.length) {
    var chapterIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setActive(entry.target.id || 'top');
        }
      });
    }, { rootMargin: '-44% 0px -52% 0px', threshold: 0 });
    chapters.forEach(function (section) { chapterIO.observe(section); });
  }

  /* ---------- mobile menu ---------- */
  var menu = $('#mobile-menu');
  var menuToggle = $('.menu-toggle');
  var menuClose = $('.mobile-menu__close');
  function setMenu(open) {
    if (!menu || !menuToggle) return;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
    if (open && menuClose) menuClose.focus({ preventScroll: true });
    if (!open) menuToggle.focus({ preventScroll: true });
  }
  if (menu && menuToggle) {
    menuToggle.addEventListener('click', function () {
      setMenu(!menu.classList.contains('is-open'));
    });
    if (menuClose) {
      menuClose.addEventListener('click', function () { setMenu(false); });
    }
    $$('a', menu).forEach(function (link) {
      link.addEventListener('click', function () {
        if (menu.classList.contains('is-open')) setMenu(false);
      });
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1180 && menu.classList.contains('is-open')) setMenu(false);
    });
  }

  /* ---------- parallax ---------- */
  var parallaxItems = $$('[data-parallax]');
  var parallaxTick = false;
  function paintParallax() {
    parallaxTick = false;
    if (reduce) return;
    parallaxItems.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight || rect.bottom < 0) return;
      var mid = rect.top + rect.height / 2 - window.innerHeight / 2;
      var amount = parseFloat(el.getAttribute('data-parallax')) || 0;
      el.style.setProperty('--parallax-y', (mid * -amount).toFixed(2) + 'px');
    });
  }
  function requestParallax() {
    if (parallaxTick) return;
    parallaxTick = true;
    window.requestAnimationFrame(paintParallax);
  }
  if (!reduce && parallaxItems.length) {
    window.addEventListener('scroll', requestParallax, { passive: true });
    window.addEventListener('resize', requestParallax);
    requestParallax();
  }

  /* ---------- pointer tilt ---------- */
  if (finePointer && !reduce) {
    $$('[data-tilt]').forEach(function (card) {
      var frame = null;
      function move(event) {
        var rect = card.getBoundingClientRect();
        var x = (event.clientX - rect.left) / rect.width - 0.5;
        var y = (event.clientY - rect.top) / rect.height - 0.5;
        if (frame) window.cancelAnimationFrame(frame);
        frame = window.requestAnimationFrame(function () {
          card.style.transform =
            'perspective(1000px) rotateX(' + (y * -3.4).toFixed(2) + 'deg) rotateY(' +
            (x * 3.4).toFixed(2) + 'deg) translateY(-4px)';
        });
      }
      function reset() {
        if (frame) window.cancelAnimationFrame(frame);
        card.style.transform = '';
      }
      card.addEventListener('pointermove', move);
      card.addEventListener('pointerleave', reset);
    });
  }

  /* ---------- client story scroller ---------- */
  var scroller = $('#voices');
  if (scroller) {
    var prevBtn = $('#voice-prev');
    var nextBtn = $('#voice-next');
    var bar = $('#voice-bar');
    var scrollTick = false;

    function voiceStep() {
      var card = $('.voice', scroller);
      return card ? card.getBoundingClientRect().width + 22 : 420;
    }
    function go(direction) {
      scroller.scrollBy({
        left: direction * voiceStep(),
        behavior: reduce ? 'auto' : 'smooth'
      });
    }
    if (prevBtn) prevBtn.addEventListener('click', function () { go(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { go(1); });

    function updateVoices() {
      scrollTick = false;
      var max = scroller.scrollWidth - scroller.clientWidth;
      var ratio = max > 0 ? Math.min(Math.max(scroller.scrollLeft / max, 0), 1) : 0;
      if (prevBtn) prevBtn.disabled = scroller.scrollLeft <= 4;
      if (nextBtn) nextBtn.disabled = scroller.scrollLeft >= max - 4;
      if (bar) {
        var visible = scroller.scrollWidth > 0 ? scroller.clientWidth / scroller.scrollWidth : 1;
        var width = Math.max(visible * 100, 14);
        var travel = visible < 1 ? ratio * (100 / visible - 100) : 0;
        bar.style.width = width.toFixed(2) + '%';
        bar.style.transform = 'translateX(' + travel.toFixed(2) + '%)';
      }
    }
    scroller.addEventListener('scroll', function () {
      if (scrollTick) return;
      scrollTick = true;
      window.requestAnimationFrame(updateVoices);
    }, { passive: true });
    window.addEventListener('resize', updateVoices);

    /* click-drag on desktop only; touch already scrolls natively */
    var dragging = false;
    var dragStartX = 0;
    var dragStartLeft = 0;
    if (finePointer) {
      scroller.addEventListener('pointerdown', function (event) {
        if (event.pointerType !== 'mouse') return;
        dragging = true;
        dragStartX = event.clientX;
        dragStartLeft = scroller.scrollLeft;
        scroller.classList.add('is-dragging');
      });
      window.addEventListener('pointermove', function (event) {
        if (!dragging) return;
        scroller.scrollLeft = dragStartLeft - (event.clientX - dragStartX);
      });
      window.addEventListener('pointerup', function () {
        if (!dragging) return;
        dragging = false;
        scroller.classList.remove('is-dragging');
      });
      window.addEventListener('pointercancel', function () {
        if (!dragging) return;
        dragging = false;
        scroller.classList.remove('is-dragging');
      });
    }
    window.requestAnimationFrame(updateVoices);
  }

  /* ---------- FAQ: one open at a time fallback ---------- */
  var faqItems = $$('.faq__item');
  if (!('name' in document.createElement('details'))) {
    faqItems.forEach(function (item) {
      item.addEventListener('toggle', function () {
        if (!item.open) return;
        faqItems.forEach(function (other) { if (other !== item) other.open = false; });
      });
    });
  }

  /* ---------- breakfast plan form ---------- */
  var BREAKFAST = [
    { day: 'Monday', meal: 'Masala poha with peanuts and peas, plus one boiled egg', swap: 'Two idlis with sambar and coconut chutney' },
    { day: 'Tuesday', meal: 'Besan chilla (two) with mint chutney and curd', swap: 'Moong dal cheela' },
    { day: 'Wednesday', meal: 'Overnight oats with dahi, chia and seasonal fruit', swap: 'Fruit and curd bowl with nuts' },
    { day: 'Thursday', meal: 'Paneer bhurji with one whole-wheat roti', swap: 'Tofu bhurji' },
    { day: 'Friday', meal: 'Sprouted moong chaat with tomato, onion, lemon and one fruit', swap: 'Chana chaat' },
    { day: 'Saturday', meal: 'Vegetable upma with roasted peanuts and curd', swap: 'Vegetable daliya' },
    { day: 'Sunday', meal: 'Methi paratha with curd and tomato chutney', swap: 'Palak paratha, or add two eggs' }
  ];

  function planText() {
    var lines = [
      'SUKHA WELLNESS  |  THE 7-DAY INDIAN BREAKFAST PLAN',
      'High protein. 10 to 15 minutes. Veg swaps included.',
      '------------------------------------------------------',
      ''
    ];
    BREAKFAST.forEach(function (item) {
      lines.push(item.day.toUpperCase());
      lines.push('  ' + item.meal);
      lines.push('  Veg swap: ' + item.swap);
      lines.push('');
    });
    lines.push('------------------------------------------------------');
    lines.push('A few rules from my kitchen:');
    lines.push('1. Eat within an hour of waking, with a glass of water first.');
    lines.push('2. Protein at breakfast keeps the 11 am biscuit urge away.');
    lines.push('3. One swap is fine. Do not skip. Skipping makes you overeat at lunch.');
    lines.push('4. Chai is not the enemy. Have it after the meal, not instead of it.');
    lines.push('');
    lines.push('Questions? Message Meher on WhatsApp: +91 98765 43210');
    lines.push('hello@sukhawellness.in  |  Sukha Wellness, Sector 35-B, Chandigarh');
    lines.push('');
    lines.push('(Demo file from a sample website. Not medical advice.)');
    return lines.join('\n');
  }

  var signup = $('#signup-form');
  var signupDone = $('#signup-done');
  if (signup && signupDone) {
    var doneKicker = $('#done-kicker');
    var doneTitle = $('#done-title');
    var download = $('#plan-download');
    var planBlobUrl = null;

    function markBad(field) {
      field.setAttribute('aria-invalid', 'true');
      var clear = function () {
        field.removeAttribute('aria-invalid');
        field.removeEventListener('input', clear);
      };
      field.addEventListener('input', clear);
    }
    function validEmail(value) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    signup.addEventListener('submit', function (event) {
      event.preventDefault();
      var name = signup.elements.name;
      var email = signup.elements.email;
      var firstBad = null;

      if (!name.value.trim() || name.value.trim().length < 2) {
        markBad(name);
        firstBad = firstBad || name;
      }
      if (!validEmail(email.value.trim())) {
        markBad(email);
        firstBad = firstBad || email;
      }
      if (firstBad) {
        firstBad.focus();
        return;
      }

      var firstName = name.value.trim().replace(/\s+/g, ' ').split(' ')[0];
      doneKicker.textContent = 'You are in, ' + firstName;
      doneTitle.textContent = 'The plan is yours.';

      signup.hidden = true;
      signupDone.hidden = false;
      signupDone.focus({ preventScroll: true });
      signupDone.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
    });

    if (download) {
      download.addEventListener('click', function (event) {
        event.preventDefault();
        try {
          if (planBlobUrl) URL.revokeObjectURL(planBlobUrl);
          var blob = new Blob([planText()], { type: 'text/plain;charset=utf-8' });
          planBlobUrl = URL.createObjectURL(blob);
          download.href = planBlobUrl;
          var link = document.createElement('a');
          link.href = planBlobUrl;
          link.download = 'sukha-7-day-breakfast-plan.txt';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } catch (error) {
          download.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(planText());
          download.click();
        }
      });
    }
  }
})();
