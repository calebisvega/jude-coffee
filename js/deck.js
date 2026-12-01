(function () {
  var root = document.getElementById("deck");
  if (!root) return;

  var slides = Array.prototype.slice.call(root.querySelectorAll(".slide"));
  var dotsWrap = document.getElementById("deck-dots");
  var prev = document.getElementById("deck-prev");
  var next = document.getElementById("deck-next");
  var count = document.getElementById("deck-count");
  var stage = document.getElementById("deck-stage");
  var track = document.getElementById("deck-track");
  var total = slides.length;
  var index = 0;
  var startX = 0;
  var startY = 0;

  if (!total || !dotsWrap || !prev || !next || !count || !stage || !track) return;

  for (var i = 0; i < total; i++) {
    var dot = document.createElement("button");
    dot.type = "button";
    dot.className = "deck-bar__dot" + (i === 0 ? " is-active" : "");
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", "Go to slide " + (i + 1));
    dot.setAttribute("aria-selected", i === 0 ? "true" : "false");
    (function (n) {
      dot.addEventListener("click", function () {
        go(n);
      });
    })(i);
    dotsWrap.appendChild(dot);
  }

  function sync() {
    track.style.transform = "translate3d(" + -index * 100 + "%, 0, 0)";
    for (var i = 0; i < total; i++) {
      slides[i].classList.toggle("is-active", i === index);
      var d = dotsWrap.children[i];
      if (d) {
        d.classList.toggle("is-active", i === index);
        d.setAttribute("aria-selected", i === index ? "true" : "false");
      }
    }
    prev.disabled = index === 0;
    prev.hidden = index === 0;
    next.disabled = index === total - 1;
    count.textContent = index + 1 + " / " + total;
  }

  function go(n) {
    if (n < 0 || n >= total || n === index) return;
    index = n;
    sync();
  }

  prev.addEventListener("click", function () {
    go(index - 1);
  });
  next.addEventListener("click", function () {
    go(index + 1);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === " ") {
      e.preventDefault();
      go(index + 1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      go(index - 1);
    } else if (e.key === "Home") {
      go(0);
    } else if (e.key === "End") {
      go(total - 1);
    }
  });

  stage.addEventListener(
    "touchstart",
    function (e) {
      if (!e.changedTouches.length) return;
      startX = e.changedTouches[0].clientX;
      startY = e.changedTouches[0].clientY;
    },
    { passive: true }
  );

  stage.addEventListener(
    "touchend",
    function (e) {
      if (!e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - startX;
      var dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
      if (dx < 0) go(index + 1);
      else go(index - 1);
    },
    { passive: true }
  );

  sync();
})();
