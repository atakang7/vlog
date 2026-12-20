// Small progressive enhancements for vlog: tag filter chips on the index,
// and a "tag" deep link (?tag=deploys) that pre-selects a chip.
(function () {
  "use strict";

  var grid = document.getElementById("episode-grid");
  if (grid) {
    var chips = Array.prototype.slice.call(document.querySelectorAll(".filter .chip"));
    var cards = Array.prototype.slice.call(grid.querySelectorAll(".episode-card"));
    var empty = document.getElementById("empty-state");

    function apply(tag) {
      var shown = 0;
      cards.forEach(function (card) {
        var tags = (card.getAttribute("data-tags") || "").split(",");
        var match = !tag || tags.indexOf(tag) !== -1;
        card.hidden = !match;
        if (match) shown++;
      });
      chips.forEach(function (c) {
        c.classList.toggle("is-active", c.getAttribute("data-tag") === tag);
      });
      if (empty) empty.hidden = shown !== 0;
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        apply(chip.getAttribute("data-tag") || "");
      });
    });

    // Deep link: index.html?tag=deploys
    var params = new URLSearchParams(window.location.search);
    var initial = params.get("tag");
    if (initial) {
      var known = chips.some(function (c) { return c.getAttribute("data-tag") === initial; });
      if (known) apply(initial);
    }
  }

  // On a post page, mark the matching card in "More episodes"? Not needed.
})();
