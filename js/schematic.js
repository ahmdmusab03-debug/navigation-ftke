// Tukar pelan (plans.js) kepada aras yang boleh dilukis dan dilalui.
(function () {
  const FLOOR_LIST = ["1", "2", "3", "4"];
  const BUILDINGS = { ABC: ["A", "B", "C"], DE: ["D", "E"], F: ["F"] };

  // Titik tengah poligon
  function centre(p) {
    let a = 0, x = 0, y = 0;
    p.forEach(([x0, y0], i) => {
      const [x1, y1] = p[(i + 1) % p.length], c = x0 * y1 - x1 * y0;
      a += c; x += (x0 + x1) * c; y += (y0 + y1) * c;
    });
    return [x / (3 * a), y / (3 * a)];
  }

  // Bina nod dan sambungan. Garis koridor dipecah di setiap simpang dan di hadapan setiap pintu.
  function graph(plan) {
    const nodes = [], edges = [], byXY = new Map(), segs = [];
    const add = (id, type, [x, y], b) => { nodes.push({ id, type, x, y, b }); return id; };
    const hall = p => {
      const k = p.map(v => Math.round(v * 10) / 10).join();
      if (!byXY.has(k)) byXY.set(k, add("c" + byXY.size, "corridor", p));
      return byXY.get(k);
    };
    plan.halls.forEach(l => l.slice(1).forEach((b, i) => segs.push({ a: l[i], b, on: [] })));
    const at = (s, p) => { // titik terdekat pada segmen
      const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1];
      const t = Math.max(0, Math.min(1, ((p[0] - s.a[0]) * dx + (p[1] - s.a[1]) * dy) / (dx * dx + dy * dy)));
      const q = [s.a[0] + t * dx, s.a[1] + t * dy];
      return { t, q, d: Math.hypot(q[0] - p[0], q[1] - p[1]) };
    };
    segs.forEach(s => {
      s.on.push([0, hall(s.a)], [1, hall(s.b)]);
      segs.forEach(o => [o.a, o.b].forEach(p => { const r = at(s, p); if (r.d < 1) s.on.push([r.t, hall(p)]); }));
    });
    const join = (id, p) => {
      let best = null, seg = null;
      segs.forEach(s => { const r = at(s, p); if (!best || r.d < best.d - 0.01) { best = r; seg = s; } });
      const h = hall(best.q);
      seg.on.push([best.t, h]);
      edges.push([id, h, 0]);
    };
    [...new Set(plan.rooms.map(r => r.k).filter(Boolean))].forEach(k => {
      const same = plan.rooms.filter(r => r.k === k), f = FACILITIES.find(p => p.planId === plan.id && p.roomKey === k);
      const r = same.find(s => s.d.length && f && s.b === f.block) || same.find(s => s.d.length) || same[0];
      add(k, "room", r.at || centre(r.p), r.b);
      if (!r.d.length) return join(k, r.at);
      // Kos tambahan supaya laluan tidak memintas melalui bilik yang ada dua pintu.
      r.d.forEach((d, i) => { const id = add(`${k}/d${i}`, "door", d, r.b); edges.push([k, id, 500]); join(id, d); });
    });
    plan.ways.forEach(w => {
      const [x0, y0, x1, y1] = w.r;
      add(w.id, w.type, w.at || [(x0 + x1) / 2, (y0 + y1) / 2], w.b);
      w.d.forEach((d, i) => { const id = add(`${w.id}/d${i}`, "door", d, w.b); edges.push([w.id, id, 0]); join(id, d); });
    });
    plan.exits.forEach(e => { add(e.id, "entrance", e.at, e.b); join(e.id, e.at); });
    segs.forEach(s => {
      s.on.sort((a, b) => a[0] - b[0]);
      s.on.forEach(([, id], i) => { if (i && s.on[i - 1][1] !== id) edges.push([s.on[i - 1][1], id, 0]); });
    });
    return { nodes, edges };
  }

  window.FLOOR_LIST = FLOOR_LIST;
  window.BUILDINGS = BUILDINGS;
  window.buildFloors = function () {
    const floors = {};
    for (const b in BUILDINGS) for (const floor of FLOOR_LIST) {
      const id = `${b}-${floor}`, plan = { ...PLANS[id], id };
      floors[id] = { ...plan, building: b, floor, source: "plan", ...graph(plan) };
    }
    return floors;
  };
  window.FLOORS = buildFloors();
})();
