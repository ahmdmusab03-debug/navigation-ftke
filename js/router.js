// Satu graf untuk luar dan dalam bangunan + Dijkstra + penjanaan langkah.
// Id nod: "o123" di luar, "yC" di halaman antara blok, "DE-3:ME11" di dalam.
(function () {
  const G = new Map(); // id -> { id, out, lat, lon | x, y, type, floorId, adj: [] }

  function metres(a, b) {
    const y = (a.lat - b.lat) * 110574, x = (a.lon - b.lon) * 111230;
    return Math.hypot(x, y);
  }
  function link(a, b, w, kind) {
    const A = G.get(a), B = G.get(b);
    if (!A || !B) return;
    A.adj.push({ to: b, w, kind });
    B.adj.push({ to: a, w, kind });
  }
  const outId = n => (typeof n === "number" ? "o" + n : n);

  function build() {
    G.clear();
    const out = (id, [lat, lon]) => G.set(id, { id, out: true, lat, lon, adj: [] });
    CAMPUS_OSM.nodes.forEach((p, i) => out("o" + i, p));
    CAMPUS_OSM.edges.forEach(([a, b, t]) =>
      link("o" + a, "o" + b, metres(G.get("o" + a), G.get("o" + b)) * [1, 1.15, 1.3][t], t === 2 ? "stairs" : "walk"));
    for (const id in YARD.nodes) out(id, YARD.nodes[id]);
    YARD.edges.forEach(([a, b]) => link(a, b, metres(G.get(a), G.get(b)), "walk"));
    for (const fid in FLOORS) {
      const f = FLOORS[fid];
      f.nodes.forEach(n => G.set(`${fid}:${n.id}`, { ...n, id: `${fid}:${n.id}`, key: n.id, floorId: fid, adj: [] }));
      f.edges.forEach(([a, b, extra]) => {
        const A = G.get(`${fid}:${a}`), B = G.get(`${fid}:${b}`);
        if (A && B) link(A.id, B.id, Math.hypot(A.x - B.x, A.y - B.y) * f.m + (extra || 0), "walk");
      });
      f.exits.forEach(e => link(`${fid}:${e.id}`, outId(e.node), 10, e.stairs ? "stairs" : "door"));
    }
    // Tangga/lif dengan nama sama disambung antara aras bersebelahan.
    for (const b in BUILDINGS) for (let i = 1; i < FLOOR_LIST.length; i++) {
      const lo = `${b}-${FLOOR_LIST[i - 1]}`, hi = `${b}-${FLOOR_LIST[i]}`;
      FLOORS[lo].nodes.filter(n => n.type === "stairs" || n.type === "lift").forEach(n => {
        const m = G.get(`${hi}:${n.id}`);
        if (m && m.type === n.type) link(`${lo}:${n.id}`, m.id, n.type === "lift" ? 25 : 15, n.type);
      });
    }
  }

  function placeNode(p) {
    return p.block ? `${p.planId}:${p.roomKey}` : "o" + p.node;
  }
  // Hanya bangunan mula dan destinasi boleh dimasuki; bangunan lain tidak dijadikan jalan pintas.
  // avoidStairs: true = tiada tangga langsung; "prefer" = tangga hanya jika tiada cara lain.
  function shortest(from, to, avoidStairs) {
    const inside = [from, to].map(id => G.get(id).floorId).filter(Boolean).map(f => FLOORS[f].building);
    const dist = new Map([[from, 0]]), prev = new Map(), done = new Set(), heap = [[0, from]];
    const pop = () => {
      const top = heap[0], last = heap.pop();
      if (heap.length) {
        let i = 0;
        for (;;) {
          let c = 2 * i + 1;
          if (c >= heap.length) break;
          if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
          if (heap[c][0] >= last[0]) break;
          heap[i] = heap[c]; i = c;
        }
        heap[i] = last;
      }
      return top;
    };
    const push = item => {
      let i = heap.push(item) - 1;
      while (i) {
        const p = (i - 1) >> 1;
        if (heap[p][0] <= item[0]) break;
        heap[i] = heap[p]; i = p;
      }
      heap[i] = item;
    };
    while (heap.length) {
      const [d, u] = pop();
      if (done.has(u)) continue;
      done.add(u);
      if (u === to) break;
      for (const e of G.get(u).adj) {
        if (avoidStairs === true && e.kind === "stairs") continue;
        const n = G.get(e.to);
        if (!n.out && !inside.includes(FLOORS[n.floorId].building)) continue;
        const nd = d + e.w + (avoidStairs && e.kind === "stairs" ? 1000 : 0);
        if (nd < (dist.has(e.to) ? dist.get(e.to) : Infinity)) {
          dist.set(e.to, nd); prev.set(e.to, u); push([nd, e.to]);
        }
      }
    }
    if (!done.has(to)) return null;
    const path = [to];
    while (path[0] !== from) path.unshift(prev.get(path[0]));
    return path;
  }

  // ---------- Langkah luar ----------
  const bearing = (a, b) => (Math.atan2((b.lon - a.lon), (b.lat - a.lat)) * 180 / Math.PI + 360) % 360;
  const turnOf = (b1, b2) => ((b2 - b1 + 540) % 360) - 180;
  const length = ids => ids.slice(1).reduce((s, id, i) => s + metres(G.get(ids[i]), G.get(id)), 0);

  function simplify(ids, tol) {
    if (ids.length < 3) return ids;
    const a = G.get(ids[0]), b = G.get(ids[ids.length - 1]);
    const kx = 111230, ky = 110574;
    const bx = (b.lon - a.lon) * kx, by = (b.lat - a.lat) * ky, L = bx * bx + by * by;
    let best = 0, at = 0;
    for (let i = 1; i < ids.length - 1; i++) {
      const p = G.get(ids[i]), px = (p.lon - a.lon) * kx, py = (p.lat - a.lat) * ky;
      const t = L ? Math.max(0, Math.min(1, (px * bx + py * by) / L)) : 0;
      const d = Math.hypot(px - t * bx, py - t * by);
      if (d > best) { best = d; at = i; }
    }
    if (best <= tol) return [ids[0], ids[ids.length - 1]];
    return simplify(ids.slice(0, at + 1), tol).slice(0, -1).concat(simplify(ids.slice(at), tol));
  }

  function landmarkNear(ids, skip) {
    let best = null, bd = 35;
    for (const l of LANDMARKS) {
      if (skip.includes(l.id)) continue;
      for (const id of ids) for (const [lat, lon] of l.ring) {
        const d = metres(G.get(id), { lat, lon });
        if (d < bd) { bd = d; best = l; }
      }
    }
    return best;
  }

  function outdoorSteps(ids, skip) {
    const corners = simplify(ids, 8).map(id => ids.indexOf(id));
    let legs = corners.slice(1).map((c, i) => [corners[i], c]);
    const brg = l => bearing(G.get(ids[l[0]]), G.get(ids[l[1]]));
    const len = l => length(ids.slice(l[0], l[1] + 1));
    // Gabung serpihan pendek, kemudian kaki laluan yang hampir lurus.
    for (let i = 0; legs.length > 1 && i < legs.length;) {
      if (len(legs[i]) < 20) {
        const j = i === legs.length - 1 ? i - 1 : i;
        legs.splice(j, 2, [legs[j][0], legs[j + 1][1]]);
        i = 0;
      } else i++;
    }
    for (let i = 1; i < legs.length;) {
      if (Math.abs(turnOf(brg(legs[i - 1]), brg(legs[i]))) < 35) legs.splice(i - 1, 2, [legs[i - 1][0], legs[i][1]]);
      else i++;
    }
    const used = [...skip];
    return legs.map((l, i) => {
      const path = ids.slice(l[0], l[1] + 1), lm = landmarkNear(path, used);
      if (lm) used.push(lm.id);
      const t = i ? turnOf(brg(legs[i - 1]), brg(l)) : 0;
      return {
        kind: "walk", view: "out", path, metres: length(path), landmark: lm,
        dir: i ? (t < 0 ? "left" : "right") : "start",
        compass: Math.round(brg(l) / 45) % 8,
      };
    });
  }

  // ---------- Arahan dalam bangunan ----------
  // Tukar laluan di satu aras kepada kaki laluan: [{ turn, m }] dan sisi pintu di hujung.
  function indoorLegs(ids, m) {
    const pts = ids.map(id => G.get(id)).filter((n, i, a) => !(["room", "stairs", "lift"].includes(n.type) && (i === 0 || i === a.length - 1)));
    const legs = [];
    for (let i = 1; i < pts.length; i++) {
      const dx = pts[i].x - pts[i - 1].x, dy = pts[i].y - pts[i - 1].y, d = Math.hypot(dx, dy) * m;
      if (d < 0.3) continue;
      const a = Math.atan2(dy, dx) * 180 / Math.PI, last = legs[legs.length - 1];
      const t = last ? ((a - last.a + 540) % 360) - 180 : 0;
      if (last && Math.abs(t) < 35) { last.m += d; last.a = a; } // y ke bawah: sudut positif = kanan
      else legs.push({ a, m: d, turn: !last ? null : t > 0 ? "right" : "left" });
    }
    let side = null;
    if (legs.length > 1 && legs[legs.length - 1].m < 4.5) side = legs.pop().turn;
    return { legs: legs.filter((l, i) => l.m >= 4 || (i && legs.length > 1)).map(l => ({ turn: l.turn, m: l.m })), side };
  }

  // ---------- Laluan penuh ----------
  function route(from, to, opts = {}) {
    const a = placeNode(from), b = placeNode(to);
    if (a === b) return { same: true, steps: [] };
    const path = shortest(a, b, opts.useLift ? "prefer" : !!opts.avoidStairs);
    if (!path) return null;

    // Pecahkan kepada larian: luar, atau satu aras.
    const runs = [];
    for (const id of path) {
      const zone = G.get(id).out ? "out" : G.get(id).floorId;
      const last = runs[runs.length - 1];
      if (last && last.zone === zone) last.ids.push(id);
      else runs.push({ zone, ids: [id] });
    }
    const steps = [];
    let outM = 0;
    for (let i = 0; i < runs.length; i++) {
      const r = runs[i], next = runs[i + 1], prevRun = runs[i - 1], end = r.ids[r.ids.length - 1];
      if (r.zone === "out") {
        outM += length(r.ids);
        if (r.ids.length > 1) steps.push(...outdoorSteps(r.ids, [from.id, to.id]).map(s => ({
          ...s, yard: s.path.every(id => id[0] === "y"), unverified: s.path.some(id => YARD.unverified.includes(id)),
        })));
        if (next) {
          const e = G.get(next.ids[0]);
          steps.push({ kind: "findBlock", view: "out", path: [end], block: e.b, door: e.key, unverified: FLOORS[next.zone].source !== "plan" });
        } else steps.push({ kind: "arrive", view: "out", path: [end], place: to });
        continue;
      }
      const f = FLOORS[r.zone], known = f.source === "plan", entering = !!prevRun && prevRun.zone === "out";
      const base = { path: r.ids, floor: f.floor, unverified: !known, ...(known ? indoorLegs(r.ids, f.m) : { legs: [], side: null }), leaving: G.get(r.ids[0]).type, entering };
      const step = (block, s) => steps.push({ ...base, block, view: `${block}-${f.floor}`, enterBlock: G.get(r.ids[0]).b, ...s });
      if (!next) step(to.block, { kind: "toRoom", place: to });
      else if (next.zone === "out") step(G.get(end).b, { kind: "exit", door: G.get(end).key });
      else {
        // Langkau aras yang hanya dilalui melalui tangga/lif yang sama.
        let j = i + 1;
        while (runs[j].ids.length === 1 && runs[j + 1] && runs[j + 1].zone !== "out") j++;
        const target = FLOORS[runs[j].zone].floor;
        step(G.get(end).b, { kind: "level", via: G.get(end).type, target, up: +target > +f.floor });
        i = j - 1;
      }
    }
    const stairs = path.some((id, i) => i > 0 && G.get(path[i - 1]).adj.some(e => e.to === id && e.kind === "stairs"));
    return { path, steps, stairs, outdoorMetres: outM, unverified: steps.some(s => s.unverified) };
  }

  build();
  window.Router = { graph: G, build, route, placeNode, metres, shortest };
})();