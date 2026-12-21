/* Lument Dental Care — small page script.
   Keeps the question list tidy: one answer open at a time. */

(function () {
  "use strict";

  var details = document.querySelectorAll(".faq-list details");
  if (!details.length) return;

  Array.prototype.forEach.call(details, function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      Array.prototype.forEach.call(details, function (other) {
        if (other !== item) other.open = false;
      });
    });
  });
})();
