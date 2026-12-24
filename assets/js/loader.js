// The intro: a Sakuga progress bar over the page, then a slash that cuts the cover in two.
// The <head> adds .is-loading before first paint (never with reduced motion). Click, tap or any key skips it.
(function () {
  "use strict";

  var root = document.documentElement;
  var loader = document.getElementById("loader");
  if (!loader) return;
  window.loaderReady = true;

  var fx = window.SakugaFX;
  var bar = loader.querySelector("sakuga-progress");
  function ended() { document.dispatchEvent(new Event("intro:end")); }   // main.js waits for this

  if (!fx || !root.classList.contains("is-loading")) {
    root.classList.remove("is-loading");
    loader.remove();
    ended();
    return;
  }

  // Nothing behind the cover takes focus while it is up.
  var behind = Array.prototype.filter.call(document.body.children, function (el) {
    return el !== loader && el.tagName !== "SCRIPT" && el.tagName !== "CANVAS";
  });
  behind.forEach(function (el) { el.inert = true; });

  // Leave room for the slash and a brief pause at 100%.
  var began = performance.now();
  var slashMs = 450;
  var untilCut = Math.max(0, window.introDeadline - began - slashMs);
  var duration = Math.max(0, untilCut - 55);
  var over = false;
  bar.said = true;
  function pump(now) {
    if (over) return;
    var progress = duration ? Math.max(0, (now - began) / duration) : 1;
    bar.set(Math.min(progress, 1), true);
    if (progress < 1) requestAnimationFrame(pump);
  }
  requestAnimationFrame(pump);
  setTimeout(cut, untilCut);

  // ---- Skipping -----------------------------------------------------------
  function onKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.key === "Shift" || e.key === "Tab") return;
    cut();
  }
  loader.addEventListener("click", cut);
  addEventListener("keydown", onKey);

  // ---- The cut ------------------------------------------------------------
  function cut() {
    if (over) return;
    over = true;
    removeEventListener("keydown", onKey);
    try { localStorage.setItem("intro", "seen"); } catch (e) {}

    var w = innerWidth, h = innerHeight, diag = Math.hypot(w, h);
    var ang = -Math.atan2(h, w);
    var x = scrollX + w / 2, y = scrollY + h / 2;
    var lean = diag * 0.04, normal = ang - Math.PI / 2;   // the crescent bows; centre it on the seam

    loader.classList.add("is-cut", "is-hit");
    bar.remove();                                         // takes its cloud and ground line with it
    fx.advance(3);                                        // run out anything still rumbling, so it doesn't hang over the page
    fx.slash(x - Math.cos(normal) * lean, y - Math.sin(normal) * lean, { len: diag * 0.95, ang: ang, thick: Math.max(26, diag * 0.03), life: 0.5 });
    fx.shards(x, y, { n: 14, speed: diag * 0.3, size: 9, arc: 6.28, grav: 320, life: 1 });

    setTimeout(function () {
      loader.classList.remove("is-hit");
      root.classList.remove("is-loading");
      behind.forEach(function (el) { el.inert = false; });
      loader.classList.add("is-apart");
      for (var i = -2; i <= 2; i++) {
        var f = i * 0.19 * diag;
        fx.puff(x + Math.cos(ang) * f, y + Math.sin(ang) * f, { size: fx.rnd(14, 24), n: 5, vx: i * 30, vy: -26, life: fx.rnd(0.7, 1) });
      }
    }, 55);
    setTimeout(function () { loader.remove(); ended(); }, slashMs);
  }
})();
