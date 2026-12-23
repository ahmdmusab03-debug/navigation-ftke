// Paparan isometrik: semua blok FTKE terpisah, atau satu blok dengan empat aras terangkat.
window.LAND_MS = 380; // masa untuk aras lain keluar sebelum aras yang ditekan menjadi pelan
window.FOLD_MS = 600; // masa untuk pelan rebah semula menjadi satu aras dalam susunan
window.BlocksMap = function (el, { onView, nameOf, t }) {
  const s = svgEl, TALL = 3.2, STEP = 4.2;
  // Anjakan setiap blok apabila terpisah (meter: timur, selatan) dan turutan lukisan dari belakang ke depan.
  const APART = { F: [-4, 6], E: [0, -3], D: [-9, 9], A: [20, 2], B: [-12, 24], C: [16, 22] };

  // Kedudukan huruf blok, dalam koordinat pelan (pada bumbung)
  const LETTER = window.BLOCK_AT = { A: [1180, 320], B: [420, 890], C: [1080, 800], D: [560, 820], E: [745, 200], F: [690, 430] };

  // Koordinat pelan -> meter pada tapak (asal di barat laut Blok E)
  function world(b, f) {
    const [ox, oy, m, my = m] = { DE: [0.78, -2.1, 0.0649], ABC: [11.4, 29.4, 0.0512, 0.0591], F: [10.8, -51.7, 0.06] }[PLAN_OF[b]];
    // Pelan Blok F Aras 2-4 dilukis lebih dalam daripada Aras 1; di sini ia dipadankan dengan tapak Aras 1.
    const deep = b === "F" ? Math.max(...f.outlines.F.map(p => p[1])) : 0, k = b === "F" ? (438 - 165) / (deep - 165) : 1;
    return ([x, y]) => [ox + x * m, oy + (y > 165 ? 165 + (y - 165) * k : y) * my];
  }
  const iso = tilt => ([x, y], z = 0) => [(x - y) * 0.8, (x + y) * tilt - z];
  const d = pts => "M" + pts.map(p => p.map(v => v.toFixed(2)).join(" ")).join("L") + "Z";

  // Satu kepingan aras: dinding tepi, lantai, kemudian bilik.
  function slab(g, outline, z, I, h) {
    outline.forEach((p, i) => {
      const q = outline[(i + 1) % outline.length], lit = Math.abs(q[0] - p[0]) > Math.abs(q[1] - p[1]);
      s("path", { class: "side" + (lit ? " lit" : ""), d: d([I(p, z), I(q, z), I(q, z - h), I(p, z - h)]) }, g);
    });
    s("path", { class: "top", d: d(outline.map(p => I(p, z))) }, g);
  }
  function rooms(g, f, b, W, z, I, goal) {
    (f.yards || []).forEach(y => s("path", { class: "cell yard-cell", d: d(y.p.map(p => I(W(p), z))) }, g));
    f.rooms.filter(r => r.p && r.b === b).forEach(r => {
      const here = r.k ? FACILITIES.filter(p => p.planId === f.id && p.roomKey === r.k) : [];
      s("path", { class: "cell" + (here.length ? " named" : "") + (goal && here.includes(goal) ? " goal" : ""), d: d(r.p.map(p => I(W(p), z))) }, g);
    });
    f.ways.filter(w => w.b === b).forEach(w => {
      const [x0, y0, x1, y1] = w.r;
      s("path", { class: "cell stair", d: d([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => I(W(p), z))) }, g);
    });
  }
  function button(g, name, go) {
    g.setAttribute("tabindex", 0); g.setAttribute("role", "button"); g.setAttribute("aria-label", name);
    g.addEventListener("click", go);
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  }
  // Kotak paparan yang memuatkan semua titik, dengan nisbah sama seperti skrin.
  function frame(pts, [l, tp, r, b]) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const H = Math.max(el.clientHeight || 500, 200), top = Math.min(topSpace(), H / 2), tall = Math.max(...ys) + b - Math.min(...ys);
    const x = Math.min(...xs) - l, y = Math.min(...ys) - Math.max(tp, tall * top / (H - top)); // ruang bar dan nota terapung
    const w0 = Math.max(...xs) + r - x, h0 = Math.max(...ys) + b - y, k = (el.clientWidth || 800) / H;
    const w = Math.max(w0, h0 * k), h = w / k;
    return [x - (w - w0) / 2, y - (h - h0) / 2, w, h];
  }
  const look = (svg, box) => svg.setAttribute("viewBox", box.join(" "));
  // Mula bercantum, kemudian bergerak ke kedudukan terpisah.
  const spread = (items, animate, from) => {
    const go = () => items.forEach(([g, x, y]) => { g.style.transform = `translate(${x}px, ${y}px) scaleY(1)`; });
    if (!animate) return go();
    items.forEach(([g], i) => { g.style.transform = from ? from(i) : "translate(0px, 0px) scaleY(1)"; });
    el.getBoundingClientRect();
    setTimeout(go, 60);
  };

  // ---------- Zum masuk ke satu blok, kemudian angkat setiap aras ----------
  const CLEAR = 480, ZOOM = 750, OPEN = 1000; // blok lain keluar, zum masuk, aras terangkat
  let over = null, pile = null, anim = 0, timer = 0, moves = [];
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  function run(ms, ease, step, done) {
    let t0 = 0;
    const tick = now => {
      t0 = t0 || now;
      const k = Math.min(1, (now - t0) / ms);
      step(ease(k));
      if (k < 1) anim = requestAnimationFrame(tick); else if (done) done();
    };
    anim = requestAnimationFrame(tick);
  }
  function enter(b, goal) {
    const { svg, box, blocks } = over, { g, off, pts } = blocks[b], near = frame(pts, [7, 7, 7, 7]);
    svg.classList.add("entering"); g.classList.add("target");
    // Blok lain bergerak menjauhi blok yang ditekan sambil hilang. Kamera menunggu sehingga ia selesai.
    const mid = q => q.reduce((a, p) => [a[0] + p[0] / q.length, a[1] + p[1] / q.length], [0, 0]), c0 = mid(pts);
    for (const o in blocks) if (o !== b) {
      const c = mid(blocks[o].pts), dx = c[0] - c0[0], dy = c[1] - c0[1], far = 45 / (Math.hypot(dx, dy) || 1);
      blocks[o].g.style.transform = `translate(${blocks[o].off[0] + dx * far}px, ${blocks[o].off[1] + dy * far}px) scaleY(1)`;
    }
    timer = setTimeout(() => run(ZOOM, k => (k < 0.5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2), k => look(svg, mix(box, near, k)), () => {
      const next = stack(b, goal, true, true), shift = [off[0], off[1], 0, 0], start = near.map((v, i) => v - shift[i]);
      next.svg.classList.add("rising");
      el.append(svg); // blok lama di atas, dan pudar semasa aras mula terangkat
      svg.classList.add("gone");
      const cam = k => { const c = mix(start, next.box, k); look(next.svg, c); look(svg, c.map((v, i) => v + shift[i])); };
      cam(0);
      run(OPEN, k => 1 - (1 - k) ** 3, cam, () => svg.remove());
    }), CLEAR);
  }

  // ---------- Zum keluar: aras bercantum semula menjadi blok, kamera undur, kemudian blok lain kembali ----------
  const SHUT = 450, BACK = 600, JOIN = 380;
  const play = (g, frames, o) => moves.push(g.animate(frames, { fill: "both", easing: "cubic-bezier(.3, 0, .3, 1)", ...o }));
  function withdraw(b, goal) {
    const { svg: old } = pile, from = old.getAttribute("viewBox").split(" ").map(Number);
    el.querySelectorAll("svg").forEach(x => { if (x !== old) x.remove(); });
    old.setAttribute("class", "ghost");
    overview(goal, false);
    const { svg, box, blocks } = over, { off, pts, g: mine } = blocks[b], near = frame(pts, [7, 7, 7, 7]);
    const mid = q => q.reduce((a, p) => [a[0] + p[0] / q.length, a[1] + p[1] / q.length], [0, 0]), c0 = mid(pts);
    for (const o in blocks) if (o !== b) {
      const c = mid(blocks[o].pts), dx = c[0] - c0[0], dy = c[1] - c0[1], far = 45 / (Math.hypot(dx, dy) || 1), [x, y] = blocks[o].off;
      play(blocks[o].g, [{ transform: `translate(${x + dx * far}px, ${y + dy * far}px) scaleY(1)`, opacity: 0 }, { transform: `translate(${x}px, ${y}px) scaleY(1)`, opacity: 1 }], { delay: SHUT + BACK - 150, duration: JOIN, easing: "ease-out" });
    }
    play(mine, [{ opacity: 0 }, { opacity: 1 }], { delay: SHUT - 60, duration: 1 });
    play(mine.querySelector(".letter"), [{ opacity: 0 }, { opacity: 1 }], { delay: SHUT + 150, duration: 300 });
    old.querySelectorAll(".links, .level, .tag").forEach(x => play(x, [{ opacity: getComputedStyle(x).opacity }, { opacity: 0 }], { duration: 160 }));
    old.querySelectorAll(".layer").forEach((g, i) => play(g, [{ transform: getComputedStyle(g).transform }, { transform: `translate(0px, ${-(i + 1) * STEP}px) scaleY(1.15)` }], { duration: SHUT }));
    el.append(old); // susunan aras di atas blok sehingga ia bercantum
    play(old, [{ opacity: 1 }, { opacity: 0 }], { delay: SHUT, duration: 200 });
    const shift = [off[0], off[1], 0, 0], to = near.map((v, i) => v - shift[i]);
    look(svg, near);
    run(SHUT, k => (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2), k => look(old, mix(from, to, k)), () =>
      run(BACK, k => (k < 0.5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2), k => { const c = mix(near, box, k); look(svg, c); look(old, c.map((v, i) => v - shift[i])); }, () => {
        old.remove();
        timer = setTimeout(settle, JOIN);
      }));
  }
  const settle = () => { moves.forEach(a => a.cancel()); moves = []; };

  function overview(goal, animate) {
    const svg = s("svg", { role: "group", "aria-label": "FTKE" }, el), I = iso(0.46), pts = [], items = [], blocks = {};
    ["F", "E", "D", "A", "B", "C"].forEach((b, n) => {
      const g = s("g", { class: "blk" + (goal && goal.block === b ? " has-goal" : ""), style: `--b:${BLOCK_COLORS[b]};transition-delay:${n * 60}ms` }, svg);
      let sign = [0, 0], z = 0;
      FLOOR_LIST.forEach((fl, i) => {
        const f = FLOORS[`${PLAN_OF[b]}-${fl}`], W = world(b, f), outline = f.outlines[b].map(W);
        slab(g, outline, (i + 1) * STEP, I, TALL);
        if (i === 3 || (b === "F" && !i)) rooms(g, f, b, W, (i + 1) * STEP, I, null);
        // Huruf diletak pada bumbung terbesar yang kelihatan (Blok D hanya penuh sehingga Aras 3).
        if (i === (b === "D" ? 2 : 3)) { sign = W(LETTER[b]); z = (i + 1) * STEP; }
      });
      const off = I(APART[b]);
      const c = I(sign, z), tag = s("g", { class: "letter", transform: `translate(${c[0]} ${c[1]})` }, g);
      s("rect", { x: -6, y: -6, width: 12, height: 12, rx: 1.2 }, tag);
      s("text", { y: 3.5, "font-size": 9.8 }, tag, b);
      button(g, `${t("block")} ${b}`, () => onView(b));
      items.push([g, off[0], off[1]]);
      const low = FLOORS[`${PLAN_OF[b]}-1`], base = low.outlines[b].map(world(b, low));
      const own = base.flatMap(p => { const a = I(p, 0), z = I(p, 4 * STEP); return [[a[0] + off[0], a[1] + off[1]], [z[0] + off[0], z[1] + off[1]]]; });
      pts.push(...own);
      blocks[b] = { g, off, pts: own };
    });
    const box = frame(pts, [6, 6, 6, 6]);
    look(svg, box);
    over = { svg, box, blocks };
    spread(items, animate);
  }

  function stack(b, goal, animate, whole) {
    const svg = s("svg", { role: "group", "aria-label": `${t("block")} ${b}` }, el), I = iso(0.4), pts = [], items = [];
    const floors = FLOOR_LIST.map(fl => FLOORS[`${PLAN_OF[b]}-${fl}`]);
    const Ws = floors.map(f => world(b, f));
    const outs = floors.map(f => f.outlines[b].map(Ws[floors.indexOf(f)]));
    const xs = outs[0].map(p => I(p)[0]);
    // Jarak antara aras ikut kedalaman aras di bawahnya, supaya Aras 1 Blok F tidak tertutup.
    const lift = [0];
    outs.slice(0, -1).forEach((o, i) => { const v = o.map(p => I(p)[1]); lift.push(lift[i] + Math.max(17, (Math.max(...v) - Math.min(...v)) * (floors[i].yards ? 0.85 : 0.62))); });
    const size = Math.max(2.3, (Math.max(...xs) - Math.min(...xs)) / 34);
    const left = Math.min(...xs);
    // Garis putus-putus menunjukkan tangga dan lif yang menyambung aras.
    const links = s("g", { class: "links" });
    floors.forEach((f, i) => {
      if (i) f.ways.filter(w => w.b === b && floors[i - 1].ways.some(o => o.id === w.id)).forEach(w => {
        const o = floors[i - 1].ways.find(x => x.id === w.id), mid = (r, W) => W([(r[0] + r[2]) / 2, (r[1] + r[3]) / 2]);
        const p = I(mid(o.r, Ws[i - 1])), q = I(mid(w.r, Ws[i]));
        s("path", { class: w.type, d: `M${p[0]} ${p[1] - lift[i - 1]}L${q[0]} ${q[1] - lift[i]}` }, links);
      });
    });
    floors.forEach((f, i) => {
      const g = s("g", { class: "blk layer" + (goal && goal.planId === f.id && goal.block === b ? " has-goal" : ""), style: `--b:${BLOCK_COLORS[b]};transition-delay:${(whole ? 3 - i : i) * 90}ms` }, svg);
      slab(g, outs[i], 0, I, 1.4);
      rooms(g, f, b, Ws[i], 0, I, goal);
      const seen = new Set();
      f.nodes.filter(n => n.type === "room" && n.b === b && !seen.has(n.id) && seen.add(n.id)).forEach(n => {
        const p = FACILITIES.find(x => x.planId === f.id && x.roomKey === n.id);
        if (!p || !p.code) return;
        const c = I(Ws[i]([n.x, n.y]));
        s("text", { class: "tag", x: c[0], y: c[1] + size * 0.3, "font-size": size * 0.82 }, g, p.code);
      });
      const y = I(outs[0].reduce((a, p) => (I(p)[0] < I(a)[0] ? p : a)))[1], sign = s("g", { class: "level", transform: `translate(${left - size * 5.4} ${y - size * 0.95})` }, g);
      s("rect", { width: size * 4.7, height: size * 1.9, rx: size * 0.2 }, sign);
      s("text", { x: size * 2.35, y: size * 1.36, "font-size": size * 1.15 }, sign, t("floor", f.floor));
      button(g, `${t("block")} ${b}, ${t("floor", f.floor)}`, () => onView(`${b}-${f.floor}`));
      items.push([g, 0, -lift[i]]);
      outs[i].forEach(p => { const a = I(p); pts.push([a[0], a[1] - lift[i]]); });
      pts.push([left - size * 5.4, y - lift[i]]);
    });
    svg.append(links);
    const box = frame(pts, [size, size, size, size * 1.6]);
    look(svg, box);
    // whole: mula sebagai blok penuh, sama seperti dalam paparan FTKE (kecondongan 0.46 berbanding 0.4).
    pile = { svg, b, box, floors, lift, place: (i, p) => { const q = I(Ws[i](p)); return [q[0], q[1] - lift[i]]; } };
    spread(items, animate, whole ? i => `translate(0px, ${-(i + 1) * STEP}px) scaleY(1.15)` : null);
    return { svg, box };
  }

  let last = "", lastGoal = null;
  return {
    // view: "ftke" atau huruf blok
    // move: arah pertukaran apabila datang dari blok lain ("next", "prev") atau dari pelan blok yang sama ("in").
    // fold: datang dari pelan blok ini; susunan dilukis siap, kemudian gather() menggerakkannya.
    show(view, goal, move, fold) {
      const animate = view !== last && !fold, inward = animate && last === "ftke" && over;
      cancelAnimationFrame(anim); clearTimeout(timer); settle(); el.classList.remove("landing");
      const outward = animate && view === "ftke" && pile && last === pile.b;
      last = view; lastGoal = goal;
      if (outward) { el.classList.remove("fresh"); withdraw(pile.b, goal); pile = null; return; }
      if (inward) { el.querySelectorAll(".ghost").forEach(x => x.remove()); el.classList.add("fresh"); enter(view, goal); return; }
      const old = animate && move && pile && el.querySelector("svg:not(.ghost)");
      el.replaceChildren(); over = pile = null;
      if (view === "ftke") overview(goal, animate); else stack(view, goal, animate);
      el.classList.toggle("fresh", animate);
      if (animate && move) swapIn(el.lastElementChild, move);
      if (old) { el.append(old); swapOut(old, move); }
    },
    resize() { if (last) this.show(last, lastGoal); },
    // Kedudukan satu aras pada skrin sekarang: titik pelan -> piksel. Pelan 2D bermula dari situ (map-indoor.js).
    spot(view) {
      const [b, fl] = view.split("-"), i = FLOOR_LIST.indexOf(fl);
      if (!pile || last !== b || i < 0) return null;
      const { box, floors, place } = pile, k = el.clientWidth / box[2], deep = Math.max(...floors[i].outlines[b].map(p => p[1]));
      const px = p => { const q = place(i, p); return [(q[0] - box[0]) * k, (q[1] - box[1]) * k]; };
      const o = px([0, 165]), x = px([1000, 165]), y = px([0, deep]), A = [0, 1].map(j => (x[j] - o[j]) / 1000), B = [0, 1].map(j => (y[j] - o[j]) / (deep - 165));
      return { A, B, O: [0, 1].map(j => o[j] - 165 * B[j]), floor: i };
    },
    // Semua aras bercantum menjadi satu blok, sebelum peta kampus muncul. Memulangkan tempohnya.
    shut() {
      cancelAnimationFrame(anim); clearTimeout(timer); settle();
      const { svg } = pile, from = svg.getAttribute("viewBox").split(" ").map(Number);
      el.querySelectorAll("svg").forEach(x => { if (x !== svg) x.remove(); });
      svg.querySelectorAll(".links, .level, .tag").forEach(x => play(x, [{ opacity: getComputedStyle(x).opacity }, { opacity: 0 }], { duration: 160 }));
      svg.querySelectorAll(".layer").forEach((g, i) => play(g, [{ transform: getComputedStyle(g).transform }, { transform: `translate(0px, ${-(i + 1) * STEP}px) scaleY(1.15)` }], { duration: SHUT }));
      const pts = pile.floors[0].outlines[pile.b].flatMap(p => { const q = pile.place(0, p); return [q, [q[0], q[1] - 4 * STEP]]; }), near = frame(pts, [10, 10, 10, 10]);
      run(SHUT, k => (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2), k => look(svg, mix(from, near, k)));
      return SHUT;
    },
    // Pelan aras ini sedang rebah ke tempatnya; aras lain dan garisan kembali selepas ia sampai.
    gather(floor) {
      pile.svg.querySelectorAll(".layer").forEach((g, i) => {
        if (i === floor) {
          play(g, [{ opacity: 0 }, { opacity: 1 }], { delay: FOLD_MS * 0.8, duration: 1 });
          g.querySelectorAll(".level, .tag").forEach(x => play(x, [{ opacity: 0 }, { opacity: 1 }], { delay: FOLD_MS, duration: 250 }));
        } else play(g, [{ transform: `translate(0px, ${-pile.lift[i] + (i > floor ? -22 : 22)}px) scaleY(1)`, opacity: 0 }, { transform: `translate(0px, ${-pile.lift[i]}px) scaleY(1)`, opacity: 1 }], { delay: FOLD_MS - 80, duration: JOIN, easing: "ease-out" });
      });
      play(pile.svg.querySelector(".links"), [{ opacity: 0 }, { opacity: 1 }], { delay: FOLD_MS + JOIN - 80, duration: 200 });
      timer = setTimeout(settle, FOLD_MS + JOIN + 200);
    },
    // floor: aras yang sedang dibuka; semua aras memudar sementara pelannya mendekat.
    // under: kekalkan sebentar di bawah peta kampus yang sedang muncul.
    leave(floor, under) {
      cancelAnimationFrame(anim); clearTimeout(timer); if (!under) settle();
      const clear = () => { settle(); el.hidden = true; over = pile = null; el.classList.remove("landing"); el.replaceChildren(); };
      last = "";
      if (under && (over || pile)) { timer = setTimeout(clear, under); return; }
      if (floor == null) return clear();
      // Garisan tangga dan lif hilang bersama aras lain, dan dibuang terus sebelum pelan mula bergerak (LAND_MS).
      const links = el.querySelector(".links"), seen = getComputedStyle(links).opacity;
      links.style.animation = links.style.transition = "none"; links.style.opacity = 0;
      links.animate([{ opacity: seen }, { opacity: 0 }], 200);
      setTimeout(() => links.remove(), 220);
      el.querySelectorAll(".layer").forEach((g, i) => { // aras di atas naik, aras di bawah turun, kedua-duanya hilang
        if (i === floor) g.classList.add("target");
        else g.style.transform = `translate(0px, ${-pile.lift[i] + (i > floor ? -22 : 22)}px) scaleY(1)`;
      });
      el.classList.add("landing");
      timer = setTimeout(clear, LAND_MS + 420);
    },
  };
};
