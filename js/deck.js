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

  var pointerId = null;
  var startX = 0;
  var startY = 0;
  var dragging = false;
  var axisLocked = null;
  var dragOffset = 0;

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

  function trackX(forIndex, extraPx) {
    var base = -forIndex * 100;
    if (!extraPx) return "translate3d(" + base + "%, 0, 0)";
    return "translate3d(calc(" + base + "% + " + extraPx + "px), 0, 0)";
  }

  function sync(extraPx) {
    track.style.transform = trackX(index, extraPx || 0);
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
    if (n < 0 || n >= total) return;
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

  function onPointerDown(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (e.target.closest("a, button, input, textarea, select, label")) return;
    pointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    dragging = false;
    axisLocked = null;
    dragOffset = 0;
    try {
      stage.setPointerCapture(e.pointerId);
    } catch (err) {}
  }

  function onPointerMove(e) {
    if (pointerId !== e.pointerId) return;
    var dx = e.clientX - startX;
    var dy = e.clientY - startY;

    if (!axisLocked) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      axisLocked = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
      if (axisLocked === "x") {
        dragging = true;
        stage.classList.add("is-dragging");
      }
    }

    if (axisLocked !== "x") return;
    e.preventDefault();

    var width = stage.clientWidth || 1;
    var resistance = 0.35;
    if ((index === 0 && dx > 0) || (index === total - 1 && dx < 0)) {
      dx = dx * resistance;
    }
    dragOffset = dx;
    sync(dragOffset);
  }

  function onPointerUp(e) {
    if (pointerId !== e.pointerId) return;
    pointerId = null;
    stage.classList.remove("is-dragging");

    if (!dragging || axisLocked !== "x") {
      dragging = false;
      axisLocked = null;
      dragOffset = 0;
      sync();
      return;
    }

    var width = stage.clientWidth || 1;
    var threshold = Math.min(56, width * 0.14);
    var nextIndex = index;
    if (dragOffset <= -threshold) nextIndex = index + 1;
    else if (dragOffset >= threshold) nextIndex = index - 1;

    dragging = false;
    axisLocked = null;
    dragOffset = 0;
    go(nextIndex);
  }

  stage.addEventListener("pointerdown", onPointerDown, { passive: true });
  stage.addEventListener("pointermove", onPointerMove, { passive: false });
  stage.addEventListener("pointerup", onPointerUp, { passive: true });
  stage.addEventListener("pointercancel", onPointerUp, { passive: true });
  stage.addEventListener(
    "lostpointercapture",
    function (e) {
      if (pointerId === e.pointerId) onPointerUp(e);
    },
    { passive: true }
  );

  sync();
})();
