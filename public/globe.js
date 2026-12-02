// Hero visual: a dotted planet rim in brand blue with transfer arcs that break in the middle (deposit side / withdraw side).
(() => {
  const c = document.getElementById("globe");
  if (!c) return;
  const x = c.getContext("2d"), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W, H, R, cx, cy, dpr, pts = [];
  // Fibonacci sphere points
  const N = 5200;
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = Math.PI * (3 - Math.sqrt(5)) * i;
    pts.push([Math.cos(th) * r, y, Math.sin(th) * r]);
  }
  const arcs = []; for (let i = 0; i < 14; i++) arcs.push([i * 0.9, -0.6 + ((i * 37) % 10) / 10, 0.5 + ((i * 13) % 7) / 10]);
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1);
    const b = c.getBoundingClientRect(); W = b.width; H = b.height;
    c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = Math.min(W * 0.95, H * 0.82); cx = W * 0.66; cy = H * 0.92;
  }
  function proj(p, a) {
    const ca = Math.cos(a), sa = Math.sin(a), t = 0.35, ct = Math.cos(t), st = Math.sin(t);
    let X = p[0] * ca + p[2] * sa, Z = -p[0] * sa + p[2] * ca, Y = p[1];
    const Y2 = Y * ct - Z * st, Z2 = Y * st + Z * ct;
    return [cx + X * R, cy + Y2 * R, Z2];
  }
  function draw(t) {
    const a = t * 0.00006;
    x.clearRect(0, 0, W, H);
    // soft body
    const g = x.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
    g.addColorStop(0, "rgba(46,91,255,0.16)"); g.addColorStop(0.7, "rgba(46,91,255,0.05)"); g.addColorStop(1, "rgba(46,91,255,0)");
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.fill();
    // rim
    x.strokeStyle = "rgba(125,155,255,0.55)"; x.lineWidth = 1.2; x.beginPath(); x.arc(cx, cy, R, Math.PI * 1.02, Math.PI * 1.98); x.stroke();
    for (const p of pts) {
      const [px, py, z] = proj(p, a);
      if (z < 0 || px < -4 || py < -4 || px > W + 4 || py > H + 4) continue;
      x.fillStyle = `rgba(125,155,255,${0.18 + z * 0.75})`;
      x.fillRect(px, py, 1.6, 1.6);
    }
    // broken arcs: public side (grey) then fresh side (blue), gap in the middle
    for (const [u, v, s] of arcs) {
      const A = proj([Math.cos(u) * Math.cos(v), Math.sin(v), Math.sin(u) * Math.cos(v)], a);
      const Bp = proj([Math.cos(u + s) * Math.cos(v + 0.3), Math.sin(v + 0.3), Math.sin(u + s) * Math.cos(v + 0.3)], a);
      if (A[2] < 0.1 || Bp[2] < 0.1) continue;
      const mx = (A[0] + Bp[0]) / 2, my = (A[1] + Bp[1]) / 2 - R * 0.18;
      const q = (k) => [(1 - k) ** 2 * A[0] + 2 * (1 - k) * k * mx + k * k * Bp[0], (1 - k) ** 2 * A[1] + 2 * (1 - k) * k * my + k * k * Bp[1]];
      const seg = (k0, k1, col) => { x.strokeStyle = col; x.lineWidth = 1.4; x.beginPath(); for (let k = k0; k <= k1; k += 0.02) { const [qx, qy] = q(k); k === k0 ? x.moveTo(qx, qy) : x.lineTo(qx, qy); } x.stroke(); };
      seg(0, 0.42, "rgba(157,157,157,0.55)"); seg(0.58, 1, "rgba(125,155,255,0.95)");
      x.fillStyle = "#9D9D9D"; x.fillRect(A[0] - 2.5, A[1] - 2.5, 5, 5);
      x.fillStyle = "#7D9BFF"; x.beginPath(); x.arc(Bp[0], Bp[1], 3.2, 0, 7); x.fill();
    }
  }
  let raf;
  const loop = (t) => { draw(t); raf = requestAnimationFrame(loop); };
  size(); addEventListener("resize", () => { size(); if (reduce) draw(0); });
  reduce ? draw(0) : (raf = requestAnimationFrame(loop));
})();
