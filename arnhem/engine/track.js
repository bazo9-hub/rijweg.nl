// track.js
// A line of points as a smooth way: where is it after s metres, and how far along is a place?
export function makeTrack(points, step = .5) {
  // Catmull-Rom through all points, then points at equal distances
  const at = i => points[Math.max(0, Math.min(points.length - 1, i))], fine = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / .4));
    // centripetal: no loops when a short piece follows a long one
    const k = (p, q) => Math.max(1e-3, Math.hypot(q[0] - p[0], q[1] - p[1]) ** .5), t1 = k(a, b), t2 = t1 + k(b, c), t3 = t2 + k(c, d);
    for (let j = 0; j < n; j++) {
      const t = t1 + (t2 - t1) * j / n;
      fine.push([0, 1].map(m => {
        const A1 = (a[m] * (t1 - t) + b[m] * t) / t1, A2 = (b[m] * (t2 - t) + c[m] * (t - t1)) / (t2 - t1), A3 = (c[m] * (t3 - t) + d[m] * (t - t2)) / (t3 - t2);
        const B1 = (A1 * (t2 - t) + A2 * t) / t2, B2 = (A2 * (t3 - t) + A3 * (t - t1)) / (t3 - t1);
        return (B1 * (t2 - t) + B2 * (t - t1)) / (t2 - t1);
      }));
    }
  }
  fine.push(points.at(-1));
  const list = [fine[0]];
  let left = step;
  for (let i = 1; i < fine.length; i++) {
    let [x, y] = fine[i - 1];
    const [u, v] = fine[i];
    let l = Math.hypot(u - x, v - y);
    while (l >= left) { x += (u - x) * left / l; y += (v - y) * left / l; list.push([x, y]); l = Math.hypot(u - x, v - y); left = step; }
    left -= l;
  }
  const length = (list.length - 1) * step;
  return {
    length, list, step,
    at(s) {
      const f = Math.max(0, Math.min(length - 1e-6, s)) / step, i = Math.floor(f), a = list[i], b = list[i + 1], r = f - i;
      return { x: a[0] + (b[0] - a[0]) * r, y: a[1] + (b[1] - a[1]) * r, heading: Math.atan2(b[1] - a[1], b[0] - a[0]) };
    },
    // The nearest place between two distances. off: metres to the right of the line
    find(x, y, from = 0, to = length) {
      let best = 1e9, k = 0;
      const a = Math.max(0, Math.floor(from / step)), b = Math.min(list.length - 1, Math.ceil(to / step));
      for (let i = a; i <= b; i++) { const d = (list[i][0] - x) ** 2 + (list[i][1] - y) ** 2; if (d < best) { best = d; k = i; } }
      const s = k * step, p = this.at(s);
      return { s, off: (x - p.x) * Math.sin(p.heading) - (y - p.y) * Math.cos(p.heading), away: Math.sqrt(best) };
    }
  };
}
