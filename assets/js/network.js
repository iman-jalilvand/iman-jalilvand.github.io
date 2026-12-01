// Home hero background: a heater grid of dots on white.
// Dots rest almost invisible; a heat pulse lights them purple, red and amber.
// Pointer movement warms nearby dots; a click sends a pulse from that spot.
(function () {
  var hero = document.querySelector('.hero'), canvas = document.getElementById('net');
  if (!hero || !canvas) return;
  var ctx = canvas.getContext('2d'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dots = [], pulses = [], pointer = null, last = 0, W = 0, H = 0, GAP = 30;
  var hot = [[0, [140, 34, 144]], [.5, [225, 72, 45]], [1, [245, 165, 36]]];
  function col(v, a) {
    v = Math.max(0, Math.min(1, v));
    var k = v > .5 ? 1 : 0, s0 = hot[k], s1 = hot[k + 1], f = (v - s0[0]) / (s1[0] - s0[0]), c = [];
    for (var i = 0; i < 3; i++) c.push(Math.round(s0[1][i] + (s1[1][i] - s0[1][i]) * f));
    return 'rgba(' + c.join(',') + ',' + a + ')';
  }
  function build() {
    var dpr = Math.min(2, devicePixelRatio || 1);
    W = hero.clientWidth; H = hero.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dots = [];
    for (var y = GAP / 2; y < H; y += GAP) for (var x = GAP / 2; x < W; x += GAP) dots.push({ x: x, y: y, h: 0 });
  }
  function frame(t) {
    ctx.clearRect(0, 0, W, H);
    if (pointer) dots.forEach(function (d) {
      var r = Math.hypot(d.x - pointer.x, d.y - pointer.y);
      if (r < 120) d.h = Math.min(1, d.h + .06 * (1 - r / 120));
    });
    pulses.forEach(function (p) {
      p.r += 6;
      dots.forEach(function (d) {
        if (Math.abs(Math.hypot(d.x - p.x, d.y - p.y) - p.r) < 16) d.h = Math.min(1, d.h + .8 * (1 - p.r / p.max));
      });
    });
    pulses = pulses.filter(function (p) { return p.r < p.max; });
    dots.forEach(function (d) {
      ctx.fillStyle = d.h > .03 ? col(d.h, .35 + d.h * .6) : 'rgba(14,26,43,.10)';
      ctx.beginPath(); ctx.arc(d.x, d.y, 1.3 + d.h * 2.6, 0, 6.283); ctx.fill();
      d.h *= .962;
    });
    if (!reduce && t - last > 4000 && dots.length) {
      // start pulses on the right half, away from the headline
      var s = dots[(Math.random() * dots.length) | 0], x = W * .55 + Math.random() * W * .4;
      pulses.push({ x: x, y: s.y, r: 0, max: 260 }); last = t;
    }
    requestAnimationFrame(frame);
  }
  function loc(e) { var r = hero.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  hero.addEventListener('pointermove', function (e) { pointer = loc(e); last = performance.now(); });
  hero.addEventListener('pointerleave', function () { pointer = null; });
  hero.addEventListener('pointerdown', function (e) { var p = loc(e); pulses.push({ x: p.x, y: p.y, r: 0, max: Math.max(W, H) * .6 }); last = performance.now(); });
  var tm; addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(build, 200); });
  build(); requestAnimationFrame(frame);
})();
