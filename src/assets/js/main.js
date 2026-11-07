/* ==========================================================================
   What this site needs JavaScript for: remembering the light/dark choice,
   the year in the footer, and the arrows on the projects slider.

   Dark is the default. The theme is applied before paint by a small inline
   script in <head> (see src/_includes/partials/head.njk), and the toggle's
   icon and label are swapped by CSS, so nothing here affects first paint.
   ========================================================================== */

(function () {
  "use strict";

  var root = document.documentElement;

  var toggle = document.querySelector(".theme-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";

      if (next === "dark") {
        root.removeAttribute("data-theme");
      } else {
        root.setAttribute("data-theme", "light");
      }

      try {
        localStorage.setItem("theme", next);
      } catch (e) {
        /* Private browsing: the choice just won't survive a reload. */
      }
    });
  }

  var year = document.querySelector("[data-current-year]");
  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // --- Projects slider ----------------------------------------------------
  //
  // The track scrolls natively (swipe, trackpad, arrow keys when focused).
  // All this does is show arrows when the cards overflow, point them at the
  // right distance, and grey them out at each end — so a mouse user is never
  // offered a control that does nothing.

  var wrap = document.querySelector(".projects-wrap");
  if (!wrap) return;

  var track = wrap.querySelector(".projects");
  var prev = wrap.querySelector('[data-slide="prev"]');
  var next = wrap.querySelector('[data-slide="next"]');
  if (!track || !prev || !next) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Where each card starts, as a scrollLeft value. The arrows aim at one of
  // these so a click lands with a card edge against the left of the track,
  // clamping to the end when the last card is already partly visible.
  function cardOffsets() {
    var origin = track.getBoundingClientRect().left - track.scrollLeft;
    return Array.prototype.map.call(
      track.querySelectorAll(".project"),
      function (card) {
        return Math.round(card.getBoundingClientRect().left - origin);
      }
    );
  }

  function refresh() {
    var overflow = track.scrollWidth - track.clientWidth;
    wrap.classList.toggle("is-scrollable", overflow > 4);
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= overflow - 2;
  }

  function slide(direction) {
    var offsets = cardOffsets();
    var max = track.scrollWidth - track.clientWidth;
    var current = track.scrollLeft;
    var target;

    if (direction > 0) {
      target = offsets.filter(function (o) {
        return o > current + 4;
      })[0];
      if (target === undefined) target = max;
    } else {
      var earlier = offsets.filter(function (o) {
        return o < current - 4;
      });
      target = earlier.length ? earlier[earlier.length - 1] : 0;
    }

    scrollTrackTo(Math.max(0, Math.min(target, max)));
  }

  // Scroll smoothly where that works, but never silently do nothing: some
  // environments accept `behavior: "smooth"` and then ignore it, which would
  // leave the arrows looking broken. If the track hasn't moved shortly after,
  // jump straight to the target instead.
  function scrollTrackTo(left) {
    var start = track.scrollLeft;

    if (reduceMotion || Math.abs(left - start) < 1) {
      track.scrollLeft = left;
      refresh();
      return;
    }

    track.scrollTo({ left: left, behavior: "smooth" });

    window.setTimeout(function () {
      if (Math.abs(track.scrollLeft - start) < 1) {
        track.scrollLeft = left;
      }
      // Don't leave the arrows' enabled state to the scroll event alone:
      // it can be coalesced or dropped, which strands a button looking dead.
      refresh();
    }, 250);

    window.setTimeout(refresh, 700);
  }

  prev.addEventListener("click", function () {
    slide(-1);
  });
  next.addEventListener("click", function () {
    slide(1);
  });

  track.addEventListener("scroll", refresh, { passive: true });
  window.addEventListener("resize", refresh);

  // Card heights settle once the webfont lands, which changes scrollWidth.
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(refresh);
  }

  refresh();
})();
