/* Sanjeevani hospital demo: light scroll reveal and the appointment form. */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- scroll reveal ---- */
  var items = document.querySelectorAll('.rv');
  if (reduce || !('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(items, function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(items, function (el) { io.observe(el); });
  }

  /* ---- appointment form ---- */
  var form = document.getElementById('appt-form');
  var thanks = document.getElementById('appt-thanks');
  var thanksTitle = document.getElementById('thanks-title');
  var thanksLine = document.getElementById('thanks-line');
  var again = document.getElementById('appt-again');
  if (!form || !thanks) return;

  /* no past dates in the day picker */
  var day = document.getElementById('f-day');
  if (day) {
    var today = new Date();
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    day.min = today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate());
  }

  var prettyDay = function (value) {
    var parts = (value || '').split('-');
    if (parts.length !== 3) return 'the day you chose';
    var d = new Date(+parts[0], +parts[1] - 1, +parts[2]);
    if (isNaN(d.getTime())) return 'the day you chose';
    try {
      return d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
    } catch (e) {
      return 'the day you chose';
    }
  };

  var markInvalid = function (field) {
    field.style.borderColor = '#c0392b';
    field.addEventListener('input', function clear() {
      field.style.borderColor = '';
      field.removeEventListener('input', clear);
    });
  };

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var name = form.elements.name;
    var phone = form.elements.phone;
    var dept = form.elements.department;
    var fields = [name, phone, day, dept];
    var firstBad = null;

    fields.forEach(function (field) {
      if (!field) return;
      var ok = field.checkValidity();
      if (!ok) {
        markInvalid(field);
        if (!firstBad) firstBad = field;
      }
    });

    if (firstBad) {
      firstBad.focus();
      return;
    }

    var fullName = name.value.trim().replace(/\s+/g, ' ');
    var firstName = fullName.split(' ')[0];
    var phoneText = phone.value.trim();
    var department = dept.value;
    var when = prettyDay(day.value);

    thanksTitle.textContent = 'Thank you, ' + firstName + '.';
    thanksLine.textContent = 'We have noted your visit for ' + department + ' on ' + when +
      '. Our front desk will call you on ' + phoneText + ' to confirm the time.';

    form.hidden = true;
    thanks.classList.add('on');
    thanks.focus({ preventScroll: true });
    thanks.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  });

  if (again) {
    again.addEventListener('click', function () {
      thanks.classList.remove('on');
      form.hidden = false;
      form.reset();
      form.elements.name.focus();
    });
  }
})();
