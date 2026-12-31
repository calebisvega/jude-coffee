(function () {
  'use strict';

  var services = document.querySelector('.geo-services');
  if (services) {
    var serviceItems = Array.prototype.slice.call(
      services.querySelectorAll('.geo-service')
    );
    var reduceServiceMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var isMobileServices =
      window.matchMedia && window.matchMedia('(max-width: 768px)').matches;

    function revealService(item, index) {
      if (!item || item.classList.contains('is-revealed')) return;
      item.style.setProperty('--geo-service-i', String(index));
      item.classList.add('is-revealed');
    }

    function setServiceActive(item) {
      if (!item || !isMobileServices) return;
      serviceItems.forEach(function (other) {
        other.classList.toggle('is-active', other === item);
      });
    }

    if (!('IntersectionObserver' in window) || reduceServiceMotion) {
      services.classList.add('is-inview');
      serviceItems.forEach(function (item, i) {
        revealService(item, i);
      });
    } else {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-inview');
            observer.unobserve(entry.target);
          });
        },
        { rootMargin: '0px 0px -12% 0px', threshold: 0.15 }
      );
      observer.observe(services);

      if (isMobileServices && serviceItems.length) {
        var serviceObserver = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (!entry.isIntersecting) return;
              var item = entry.target;
              var index = serviceItems.indexOf(item);
              revealService(item, index);
              setServiceActive(item);
              serviceObserver.unobserve(item);
            });
          },
          { rootMargin: '0px 0px -22% 0px', threshold: 0.45 }
        );

        serviceItems.forEach(function (item, i) {
          item.style.setProperty('--geo-service-i', String(i));
          serviceObserver.observe(item);
        });
      } else {
        serviceItems.forEach(function (item, i) {
          revealService(item, i);
        });
      }
    }
  }

  var book = document.querySelector('.geo-book');
  if (book) {
    var bookSteps = Array.prototype.slice.call(book.querySelectorAll('.geo-book__step'));
    var bookList = book.querySelector('.geo-book__list');
    var reduceBookMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function setBookProgress(count) {
      if (!bookList || !bookSteps.length) return;
      var ratio = Math.max(0, Math.min(1, count / bookSteps.length));
      bookList.style.setProperty('--geo-book-progress', String(ratio));
    }

    function activateBookStep(step, index) {
      if (!step || step.classList.contains('is-active')) return;
      step.classList.add('is-active');
      setBookProgress(index + 1);
    }

    if (reduceBookMotion || !('IntersectionObserver' in window)) {
      book.classList.add('is-inview');
      bookSteps.forEach(function (step, i) {
        step.classList.add('is-active');
        step.style.setProperty('--geo-book-i', String(i));
      });
      setBookProgress(bookSteps.length);
    } else {
      var bookObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-inview');
            bookObserver.unobserve(entry.target);
          });
        },
        { rootMargin: '0px 0px -10% 0px', threshold: 0.2 }
      );
      bookObserver.observe(book);

      var stepObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var step = entry.target;
            var index = bookSteps.indexOf(step);
            activateBookStep(step, index);
            stepObserver.unobserve(step);
          });
        },
        { rootMargin: '0px 0px -18% 0px', threshold: 0.55 }
      );

      bookSteps.forEach(function (step, i) {
        step.style.setProperty('--geo-book-i', String(i));
        step.setAttribute('tabindex', '0');
        stepObserver.observe(step);
        step.addEventListener('mouseenter', function () {
          step.classList.add('is-hot');
        });
        step.addEventListener('mouseleave', function () {
          step.classList.remove('is-hot');
        });
        step.addEventListener('focus', function () {
          step.classList.add('is-hot');
          activateBookStep(step, i);
        });
        step.addEventListener('blur', function () {
          step.classList.remove('is-hot');
        });
      });
    }
  }

  var deepTiles = document.querySelectorAll('.geo-deep__tile');
  if (deepTiles.length) {
    var canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;
    if (!canHover) {
      Array.prototype.forEach.call(deepTiles, function (tile) {
        tile.addEventListener('click', function () {
          var open = tile.classList.contains('is-open');
          Array.prototype.forEach.call(deepTiles, function (other) {
            other.classList.remove('is-open');
          });
          if (!open) tile.classList.add('is-open');
        });
      });
    }
  }

  var flip = document.querySelector('[data-geo-flip]');
  if (flip) {
    var items = Array.prototype.slice.call(
      flip.querySelectorAll('.geo-places__name, .geo-flip__item')
    );
    var reduceMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (items.length >= 2 && !reduceMotion) {
      var styles = window.getComputedStyle(flip);
      var raw = styles.getPropertyValue('--geo-flip-interval').trim();
      var interval = parseFloat(raw);
      if (/ms$/i.test(raw)) {
        /* already ms */
      } else if (/s$/i.test(raw)) {
        interval *= 1000;
      } else if (!interval) {
        interval = 2400;
      }

      var index = items.findIndex(function (el) {
        return el.classList.contains('is-active');
      });
      if (index < 0) index = 0;

      window.setInterval(function () {
        var current = items[index];
        var nextIndex = (index + 1) % items.length;
        var next = items[nextIndex];

        current.classList.remove('is-active');
        current.classList.add('is-exit');
        current.setAttribute('aria-hidden', 'true');

        next.classList.remove('is-exit');
        next.classList.add('is-active');
        next.removeAttribute('aria-hidden');

        window.setTimeout(function () {
          current.classList.remove('is-exit');
        }, 550);

        index = nextIndex;
      }, interval);
    }
  }

})();
