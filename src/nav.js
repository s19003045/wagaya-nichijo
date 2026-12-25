// 走路路徑：把地面切成小格，避開牆與家具，再把折線拉直
export function makeNav(solids, { r = 0.15, cell = 0.08, x0 = -6, x1 = 4.4, z0 = -3.6, z1 = 7.2 } = {}) {
  const W = Math.ceil((x1 - x0) / cell), H = Math.ceil((z1 - z0) / cell), cost = new Float32Array(W * H);
  const px = (i) => x0 + ((i % W) + 0.5) * cell, pz = (i) => z0 + (Math.floor(i / W) + 0.5) * cell;
  const dist = (x, z) => { let d = 9; for (const s of solids) { const dx = x - Math.max(s.x0, Math.min(x, s.x1)), dz = z - Math.max(s.z0, Math.min(z, s.z1)); d = Math.min(d, Math.hypot(dx, dz)); } return d; };
  for (let i = 0; i < W * H; i++) { const d = dist(px(i), pz(i)); cost[i] = d < r ? 0 : d < 0.3 ? 1 + (0.3 - d) * 6 : 1; }
  const at = (x, z) => Math.max(0, Math.min(W - 1, Math.floor((x - x0) / cell))) + Math.max(0, Math.min(H - 1, Math.floor((z - z0) / cell))) * W;
  const free = (x, z) => { const c = at(x, z); if (cost[c]) return c; let best = -1, bd = 1e9; for (let dz = -6; dz <= 6; dz++) for (let dx = -6; dx <= 6; dx++) { const X = (c % W) + dx, Z = Math.floor(c / W) + dz; if (X < 0 || Z < 0 || X >= W || Z >= H) continue; const i = X + Z * W, d = dx * dx + dz * dz; if (cost[i] && d < bd) { bd = d; best = i; } } return best; };
  const clear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (cell * 0.5)); for (let k = 0; k <= n; k++) { const c = cost[at(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n)]; if (!c || c > 1.55) return false; } return true; };

  function path(ax, az, bx, bz) {
    const s = free(ax, az), g = free(bx, bz); if (s < 0 || g < 0) return null;
    const G = new Float32Array(W * H).fill(1e9), from = new Int32Array(W * H).fill(-1), done = new Uint8Array(W * H), heap = [];
    const h = (i) => Math.hypot((i % W) - (g % W), Math.floor(i / W) - Math.floor(g / W));
    const push = (f, i) => { let k = heap.push([f, i]) - 1; while (k) { const q = (k - 1) >> 1; if (heap[q][0] <= heap[k][0]) break; [heap[q], heap[k]] = [heap[k], heap[q]]; k = q; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { let m = k; for (const c of [2 * k + 1, 2 * k + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top[1]; };
    G[s] = 0; push(h(s), s);
    while (heap.length) {
      const c = pop(); if (c === g) break; if (done[c]) continue; done[c] = 1; const cx = c % W, cz = Math.floor(c / W);
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if ((!dx && !dz) || cx + dx < 0 || cz + dz < 0 || cx + dx >= W || cz + dz >= H) continue;
        const n = c + dx + dz * W; if (!cost[n] || (dx && dz && (!cost[c + dx] || !cost[c + dz * W]))) continue;
        const v = G[c] + (dx && dz ? 1.414 : 1) * cost[n]; if (v < G[n]) { G[n] = v; from[n] = c; push(v + h(n), n); }
      }
    }
    if (g !== s && from[g] < 0) return null;
    const pts = []; for (let i = g; i >= 0; i = from[i]) pts.push([px(i), pz(i)]); pts.reverse();
    const out = [pts[0]]; let i = 0; while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !clear(pts[i], pts[j])) j--; out.push(pts[j]); i = j; }
    out[0] = [ax, az]; out.push([bx, bz]); return out;
  }
  const memo = new Map();
  return { dist, path: (...a) => { const k = a.map((v) => v.toFixed(2)).join(); if (!memo.has(k)) memo.set(k, path(...a)); const p = memo.get(k); return p && p.map((q) => [...q]); } };
}
