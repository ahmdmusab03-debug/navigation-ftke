// Pelan satu aras sebagai SVG, dengan zum dan seret.
window.BLOCK_COLORS = { A: "#f4a08c", B: "#6ccab8", C: "#b3a4ee", D: "#f2a8cd", E: "#86bff0", F: "#e3b778" };
window.svgEl = function (tag, attrs, parent, text) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  if (parent) parent.append(e);
  return e;
};
// Isi kotak "Dari sini / Ke sini", sama untuk bangunan kampus dan bilik.
window.askPlace = function (p, name, note, t, choose) {
  const d = document.createElement("div"), title = document.createElement("b");
  d.className = "pop"; title.textContent = name; d.append(title);
  if (note) { const n = document.createElement("p"); n.textContent = note; d.append(n); }
  ["from", "to"].forEach(w => {
    const btn = document.createElement("button");
    btn.type = "button"; btn.textContent = t(w + "Here"); btn.dataset.w = w;
    btn.onclick = () => choose(w, p);
    d.append(btn);
  });
  return d;
};
// Tukar aras atau blok: lukisan lama keluar dahulu, kemudian yang baharu masuk dari arah bertentangan.
window.SWAP = {
  next: ["translateX(45%)", "translateX(-45%)"],
  prev: ["translateX(-45%)", "translateX(45%)"],
  in: ["scale(.92)", "scale(.92)"],
};
// Tukar aras: pelan rebah seperti lantai, kedua-dua lantai bergerak serentak satu tingkat, kemudian pelan baharu tegak semula.
// Naik: lantai lama turun ke bawah dan yang baharu datang dari atas. Turun: sebaliknya.
window.LIFT_MS = 1000;
const LIFT = { up: 1, down: -1 }, storey = (y, tilt) => `translateY(${y}%) perspective(1400px) rotateX(${tilt ? 55 : 0}deg) scale(${tilt ? .8 : 1})`;
const ride = (svg, frames) => svg.animate(frames.map(([offset, transform]) => ({ offset, transform, easing: "cubic-bezier(.45, 0, .3, 1)" })), { duration: LIFT_MS, fill: "both" });
window.swapIn = (svg, move) => LIFT[move] ? ride(svg, [[0, storey(-125 * LIFT[move], 1)], [.25, storey(-62 * LIFT[move], 1)], [.75, storey(0, 1)], [1, storey(0, 0)]]).finished.then(a => a.cancel(), () => {}) : svg.animate([{ transform: SWAP[move][0], opacity: 0 }, { transform: "none", opacity: 1 }], { delay: 180, duration: 480, fill: "backwards", easing: "cubic-bezier(.2, .8, .2, 1)" });
window.swapOut = (svg, move) => {
  const now = getComputedStyle(svg).transform; // jika ditekan semasa masih bergerak, sambung dari tempat itu
  svg.getAnimations({ subtree: true }).forEach(a => { if (a.effect.getComputedTiming().endTime !== Infinity) a.finish(); }); // garisan laluan bergerak tanpa henti
  svg.setAttribute("class", "ghost"); svg.setAttribute("aria-hidden", "true");
  if (LIFT[move]) {
    ride(svg, [[0, now === "none" ? storey(0, 0) : now], [.25, storey(0, 1)], [.75, storey(62 * LIFT[move], 1)], [1, storey(125 * LIFT[move], 1)]]);
    return setTimeout(() => svg.remove(), LIFT_MS);
  }
  svg.animate([{ transform: "none", opacity: 1 }, { transform: SWAP[move][1], opacity: 0 }], { duration: 260, fill: "forwards", easing: "ease-in" });
  setTimeout(() => svg.remove(), 260);
};
// Pusat dan luas satu bentuk. Bentuk berlubang atau terpecah (Blok F) diukur dengan kotaknya.
window.massOf = (p, box) => {
  if (box) { const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, area: (x1 - x0) * (y1 - y0) }; }
  let a = 0, x = 0, y = 0;
  p.forEach((q, i) => { const r = p[(i + 1) % p.length], c = q[0] * r[1] - r[0] * q[1]; a += c; x += (q[0] + r[0]) * c; y += (q[1] + r[1]) * c; });
  return { x: x / (3 * a), y: y / (3 * a), area: Math.abs(a / 2) };
};
window.IndoorMap = function (el, { onPick, onView, nameOf, t }) {
  const s = svgEl, path = p => "M" + p.map(q => q.join(" ")).join("L") + "Z";
  // Label kecil pada pelan rasmi yang ada bentuk Inggeris. Singkatan seperti AHU, COMRAC dan KPP dikekalkan seperti pada pelan.
  const EN = { FAIL: "FILES", KEBAL: "STRONG ROOM", PANTRI: "PANTRY", KOMPRESOR: "COMPRESSOR", UTILITI: "UTILITY" };
  const small = n => nameOf({ bm: n, en: EN[n] || n });
  let frame = 0, last = "", key = "", svg = null, box = null, labels = [], refit = null, bubble = null, spots = {}, timer = 0, hops = [], lit = "", whole = null, glide = 0, held = "", unit = 1;

  const zoom = document.createElement("div");
  zoom.className = "zoom";
  const zoomBtn = (txt, k) => { const b = document.createElement("button"); b.type = "button"; b.textContent = txt; b.dataset.k = k; zoom.append(b); return b; };
  zoomBtn("+", "zoomIn").onclick = () => scale(1 / 1.5);
  zoomBtn("−", "zoomOut").onclick = () => scale(1.5);
  zoomBtn("⤢", "zoomFit").onclick = () => { cancelAnimationFrame(glide); if (whole) whole(); }; // seluruh aras

  // ---------- Kamera ----------
  function apply() {
    unit = box.w / (el.clientWidth || 800);
    svg.setAttribute("viewBox", `${box.x} ${box.y} ${box.w} ${box.h}`);
    relabel();
    follow();
  }

  function keep() {
    const u = unit;
    box = { ...box, w: (el.clientWidth || 800) * u, h: (el.clientHeight || 500) * u };
    apply();
  }

  // ---------- Kotak Dari sini / Ke sini ----------
  // Ditambat pada bilik, jadi ia ikut apabila pelan dizum atau diseret.
  function follow() {
    if (!bubble) return;
    const { d, x, y, foot = y } = bubble, W = el.clientWidth, px = (x - box.x) / box.w * W, py = (y - box.y) / box.h * el.clientHeight;
    const w = d.offsetWidth, h = d.offsetHeight, below = py - h - 16 < topSpace(), left = Math.max(8, Math.min(W - w - 8, px - w / 2));
    d.classList.toggle("below", below);
    d.style.left = left + "px"; d.style.top = (below ? (foot - box.y) / box.h * el.clientHeight + 16 : py - h - 16) + "px";
    d.style.setProperty("--tip", Math.max(16, Math.min(w - 16, px - left)) + "px");
  }
  function close() {
    if (!bubble) return;
    bubble.d.remove(); (bubble.g || []).forEach(g => g.classList.remove("picked")); maybe();
    bubble = null;
  }
  // Tempat yang tidak dilabel pada pelan: tandakan bilik-bilik tanpa nama di blok itu, bukan satu titik yang diteka.
  function maybe(b, on) {
    if (svg) svg.querySelectorAll(on ? `.room.blank[data-b="${b}"]` : ".room.maybe:not(.held)").forEach(g => g.classList.toggle("maybe", !!on));
  }
  // here: bilik yang ditekan, jika satu tempat ada beberapa bilik yang berasingan.
  function ask(p, here) {
    close();
    const spot = here || spots[p.roomKey];
    if (!spot) return;
    const note = p.approx ? t("approx", p.block, t("floor", p.floor)) : p.outside ? t("outside", p.block) : "";
    const d = askPlace(p, (p.code ? p.code + " · " : "") + nameOf(p), note, t, (w, q) => { close(); onPick(w, q); });
    const x = document.createElement("button");
    x.type = "button"; x.className = "shut"; x.textContent = "×"; x.setAttribute("aria-label", t("close")); x.onclick = close;
    d.classList.add("ask"); d.setAttribute("role", "dialog"); d.setAttribute("aria-label", nameOf(p));
    d.append(x); el.append(d);
    bubble = { d, ...spot };
    if (p.approx) maybe(p.block, true); else if (spot.g) spot.g.forEach(g => g.classList.add("picked"));
    const u = box.w / el.clientWidth;
    if (spot.x < box.x || spot.x > box.x + box.w || spot.y < box.y + topSpace() * u || spot.y > box.y + box.h) refit();
    follow();
    d.querySelector('[data-w="to"]').focus({ preventScroll: true });
  }
  el.addEventListener("click", e => { if (!e.target.closest(".ask, .room:not(.blank), .area, .zoom")) close(); });
  el.addEventListener("keydown", e => { if (e.key === "Escape" && bubble) { e.stopPropagation(); close(); } });
  // mid: kotak blok yang diletak di tengah skrin; saiz pelan kekal supaya seluruh aras boleh muat.
  function fit([x0, y0, x1, y1], min, mid) {
    const full = el.clientHeight || 500, wide = el.clientWidth || 800, top = Math.min(topSpace(), full / 2);
    // Ruang untuk butang zum supaya tiada bilik tertutup: di bawah jika butang melintang (telefon), di kanan jika menegak.
    const flat = zoom.offsetWidth > zoom.offsetHeight, foot = flat ? zoom.offsetHeight + 16 : 0, side = flat ? 0 : zoom.offsetWidth + 16;
    const W = wide - side, H = Math.max(full - top - foot, 80);
    let w = Math.max(x1 - x0, min), h = Math.max(y1 - y0, min * 0.5);
    if (w / h > W / H) h = w * H / W; else w = h * W / H;
    const u = w / W; // unit bagi setiap piksel; pelan dipusatkan dalam ruang yang tidak tertutup
    box = { x: (x0 + x1 - w) / 2, y: (y0 + y1 - h) / 2 - top * u, w: wide * u, h: full * u };
    if (mid) {
      const cx = (mid[0] + mid[2]) / 2, cy = (mid[1] + mid[3]) / 2, tall = mid[3] - mid[1], gap = 12 * u;
      box.x = Math.max(cx - wide * u / 2, mid[2] + gap - W * u); // begitu juga butang di kanan
      box.y = cy - full * u / 2; // tengah skrin, kecuali jika bar di atas atau butang di bawah akan menutupnya
      box.y = Math.min(Math.max(box.y, cy + tall / 2 + gap - (full - foot) * u), cy - tall / 2 - gap - top * u);
    }
    apply();
  }
  // Pelan meluncur dari kedudukan lama ke kedudukan baharu apabila bertukar blok pada aras yang sama.
  function slide(from) {
    const to = box;
    let t0 = 0;
    const tick = now => {
      t0 = t0 || now;
      const q = Math.min(1, (now - t0) / 520), k = q < 0.5 ? 4 * q * q * q : 1 - (2 - 2 * q) ** 3 / 2;
      box = k < 1 ? Object.fromEntries(["x", "y", "w", "h"].map(a => [a, from[a] + (to[a] - from[a]) * k])) : to;
      apply();
      if (q < 1) glide = requestAnimationFrame(tick);
    };
    box = from; apply();
    glide = requestAnimationFrame(tick);
  }
  function scale(k, cx = box.x + box.w / 2, cy = box.y + box.h / 2) {
    cancelAnimationFrame(glide);
    const w = Math.max(160, Math.min(3200, box.w * k)); k = w / box.w;
    box = { x: cx - (cx - box.x) * k, y: cy - (cy - box.y) * k, w, h: box.h * k };
    apply();
  }
  const at = e => { const r = el.getBoundingClientRect(); return [box.x + (e.clientX - r.left) / r.width * box.w, box.y + (e.clientY - r.top) / r.height * box.h]; };
  const fingers = new Map();
  let moved = 0;
  el.addEventListener("wheel", e => { if (!box) return; e.preventDefault(); scale(e.deltaY > 0 ? 1.18 : 1 / 1.18, ...at(e)); }, { passive: false });
  el.addEventListener("pointerdown", e => { if (e.target.closest(".zoom, .ask")) return; cancelAnimationFrame(glide); if (!fingers.size) moved = 0; fingers.set(e.pointerId, [e.clientX, e.clientY]); });
  addEventListener("pointermove", e => {
    const p = fingers.get(e.pointerId);
    if (!p || !box) return;
    const u = box.w / el.clientWidth, other = [...fingers].find(([id]) => id !== e.pointerId);
    if (other) {
      const o = other[1], d0 = Math.hypot(p[0] - o[0], p[1] - o[1]), d1 = Math.hypot(e.clientX - o[0], e.clientY - o[1]);
      moved = 99;
      if (d0 > 10 && d1 > 10) scale(d0 / d1, ...at({ clientX: (e.clientX + o[0]) / 2, clientY: (e.clientY + o[1]) / 2 }));
    } else {
      moved += Math.hypot(e.clientX - p[0], e.clientY - p[1]);
      if (moved > 5) { box.x -= (e.clientX - p[0]) * u; box.y -= (e.clientY - p[1]) * u; svg.setAttribute("viewBox", `${box.x} ${box.y} ${box.w} ${box.h}`); signs(); follow(); }
    }
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
  });
  ["pointerup", "pointercancel"].forEach(n => addEventListener(n, e => fingers.delete(e.pointerId)));
  el.addEventListener("click", e => { if (moved > 5 && !e.target.closest(".zoom, .ask")) { e.stopPropagation(); e.preventDefault(); } }, true);

  // ---------- Label ----------
  // Saiz huruf kekal pada skrin; label yang tidak muat dipendekkan, diputar atau disembunyikan.
  function wrap(text, w, size) {
    const lines = [], max = w / (size * 0.53);
    for (const word of text.split(" ")) {
      if (word.length > max) return null;
      const l = lines[lines.length - 1];
      if (l != null && (l + " " + word).length <= max) lines[lines.length - 1] += " " + word; else lines.push(word);
    }
    return lines;
  }
  // Nama blok malap: saiz tetap pada skrin, dan sentiasa pada bahagian blok yang kelihatan.
  function signs() {
    if (!hops.length) return;
    const W = el.clientWidth || 800, u = box.w / W, k = W < 500 ? 0.8 : 1, flat = zoom.offsetWidth > zoom.offsetHeight;
    const x0 = box.x + 8 * u, y0 = box.y + (topSpace() + 4) * u, x1 = box.x + box.w - ((flat ? 0 : zoom.offsetWidth + 8) + 8) * u, y1 = box.y + box.h - ((flat ? zoom.offsetHeight + 8 : 0) + 8) * u;
    hops.forEach(h => {
      const a = (h.w / 2) * k * u, b = 18 * k * u, seen = ([x, y]) => x - a >= x0 && x + a <= x1 && y - b >= y0 && y + b <= y1;
      let at = h.at;
      if (!seen(at)) {
        const [ex, ey, fx, fy] = bounds(h.p), near = ([x, y]) => Math.hypot(x - h.at[0], y - h.at[1]);
        const lx = Math.max(ex, x0 + a), rx = Math.min(fx, x1 - a), ty = Math.max(ey + b, y0 + b), by = Math.min(fy - b, y1 - b), spots = [];
        if (lx <= rx && ty <= by) for (let i = 0; i <= 14; i++) for (let j = 0; j <= 14; j++) spots.push([lx + (rx - lx) * i / 14, ty + (by - ty) * j / 14]);
        at = spots.filter(q => inside(q, h.p)).sort((q, r) => near(q) - near(r))[0];
        // Blok hanya kelihatan sedikit di tepi: letak nama di tepi skrin, sebelah blok itu.
        const part = ex < x1 && fx > x0 && ey < y1 && fy > y0;
        at = at || (part ? [Math.max(x0 + a, Math.min(x1 - a, h.at[0])), Math.max(y0 + b, Math.min(y1 - b, h.at[1]))] : h.at);
      }
      h.g.setAttribute("transform", `translate(${at[0]} ${at[1]}) scale(${u * k})`);
    });
  }
  function relabel() {
    const u = box.w / (el.clientWidth || 800);
    signs();
    labels.forEach(l => {
      l.g.replaceChildren();
      if (l.icon) {
        const draw = (x, y, px) => s("path", { class: "pict " + l.icon, d: glyphPath(l.icon), transform: `translate(${x - px * u / 2} ${y - px * u / 2}) scale(${px * u / 24})` }, l.g);
        const px = Math.min(32, Math.min(l.w, l.h) / u * 0.86), two = l.twin;
        if (two && Math.min(...two.sides) / u * 0.86 < 15) { // terlalu kecil (telefon): satu lencana untuk kedua-dua bilik, dilukis oleh bilik kedua
          if (!two.draws) return;
          const [x0, y0, x1, y1] = two.box, x = (x0 + x1) / 2, y = (y0 + y1) / 2, side = Math.min(22, Math.min(x1 - x0, y1 - y0) / u);
          s("rect", { class: "badge-wc", x: x - side * u / 2, y: y - side * u / 2, width: side * u, height: side * u, rx: side * u * 0.2 }, l.g);
          draw(x, y, side * 0.86).classList.add("light");
        } else if (px >= 5) draw(l.x, l.y, px);
        return;
      }
      const tries = [];
      for (const px of l.minor ? [10] : [14, 11.5]) for (const rot of l.h > l.w * 1.3 ? [0, 1] : [0]) {
        if (l.code) tries.push([px, rot, l.code, l.name]);
        else tries.push([px, rot, null, l.name]);
        if (l.code) tries.push([px + 2, rot, l.code, null]);
      }
      if (l.code) tries.push([10, 0, l.code, null], [10, 1, l.code, null]);
      for (const [px, rot, code, name] of tries) {
        const size = px * u, w = (rot ? l.h : l.w) - 6 * u, h = (rot ? l.w : l.h) - 4 * u;
        const body = name ? wrap(name, w, size) : [];
        if (!body || (code && code.length * size * 1.25 * 0.6 > w)) continue;
        const top = code ? size * 1.3 : 0, tall = top + body.length * size * 1.12;
        if (tall > h) continue;
        const g = s("g", { transform: `translate(${l.x} ${l.y})${rot ? " rotate(-90)" : ""}` }, l.g);
        let y = -tall / 2;
        if (code) { s("text", { class: "code", y: y + size * 1.1, "font-size": size * 1.25 }, g, code); y += top; }
        body.forEach((line, i) => s("text", { y: y + size * (0.88 + i * 1.12), "font-size": size }, g, line));
        break;
      }
    });
  }

  function gap(room, d, parent) { // bukaan pintu pada dinding terdekat
    let best = 1e9, dir = [1, 0];
    room.p.forEach((a, i) => {
      const b = room.p[(i + 1) % room.p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
      const k = Math.max(0, Math.min(L, (d[0] - a[0]) * ux + (d[1] - a[1]) * uy)), q = Math.hypot(a[0] + ux * k - d[0], a[1] + uy * k - d[1]);
      if (q < best) { best = q; dir = [ux, uy]; }
    });
    line(d, dir, parent);
  }
  const line = (d, [ux, uy], parent) => s("path", { class: "door", d: `M${d[0] - ux * 13} ${d[1] - uy * 13}L${d[0] + ux * 13} ${d[1] + uy * 13}` }, parent);
  const bounds = pts => [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))];
  const grow = (b, d) => [b[0] - d, b[1] - d, b[2] + d, b[3] + d];

  // Blok lain pada aras yang sama dimalapkan dan menjadi satu butang ke blok itu.
  const inside = ([x, y], p) => p.reduce((odd, a, i) => { const b = p[(i + 1) % p.length]; return (a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0] ? !odd : odd; }, false);
  function cover(f, b) {
    const p = f.outlines[b], e = bounds(p), at = inside(BLOCK_AT[b], p) ? BLOCK_AT[b] : [(e[0] + e[2]) / 2, (e[1] + e[3]) / 2];
    const name = `${t("block")} ${b}`, go = () => onView(`${b}-${f.floor}`);
    const g = s("g", { class: "hop", tabindex: 0, role: "button", "aria-label": `${name}, ${t("floor", f.floor)}` }, svg);
    s("path", { class: "veil", d: path(p), mask: `url(#keep-${f.id})` }, g);
    const sign = s("g", { class: "hopsign" }, g), w = name.length * 10.5 + 38;
    s("rect", { x: -w / 2, y: -18, width: w, height: 36, rx: 9 }, sign);
    s("text", { y: 6.5, "font-size": 18 }, sign, name + " \u203a");
    hops.push({ g: sign, at, p, w });
    g.addEventListener("click", go);
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    return g;
  }

  return {
    resize() { if (held) keep(); else if (refit) refit(); },
    // Selepas Tamat: aras ini kekal pada kedudukan dan zum yang sama walaupun kad laluan ditutup.
    hold(view) { if (box && last === view.replace(/^./, b => PLAN_OF[b])) held = view; },
    // Pusat (piksel tetingkap) dan luas satu blok pada pelan seperti yang kelihatan sekarang.
    mass(b) {
      const f = FLOORS[key.split("|")[0]];
      if (!svg || !f || !f.outlines[b]) return null;
      const m = massOf(f.outlines[b], b === "F"), M = svg.getScreenCTM(), q = new DOMPoint(m.x, m.y).matrixTransform(M);
      return { x: q.x, y: q.y, area: m.area * Math.abs(M.a * M.d - M.b * M.c) };
    },
    ask,
    // move: pelan keluar ke arah itu sementara susunan blok masuk; tanpa move, ia dibersihkan terus.
    // spot: kedudukan aras ini dalam susunan blok (blocks.spot); pelan rebah ke situ.
    leave(move, spot, under) {
      cancelAnimationFrame(frame); cancelAnimationFrame(glide); clearTimeout(timer); close();
      last = "";
      const clear = () => { el.hidden = true; el.classList.remove("leaving"); el.replaceChildren(zoom); };
      if (under && svg) { el.classList.add("leaving"); timer = setTimeout(clear, under); return; } // kekal di bawah peta yang sedang muncul
      if (!move || !svg || !svg.isConnected) return clear();
      el.classList.add("leaving");
      if (spot) {
        const W = el.clientWidth;
        if (Math.abs(box.w / box.h / (W / el.clientHeight) - 1) > 0.01) refit();
        const { A, B, O } = spot, k = W / box.w, m = [A[0] / k, A[1] / k, B[0] / k, B[1] / k, O[0] + box.x * A[0] + box.y * B[0], O[1] + box.x * A[1] + box.y * B[1]];
        svg.getAnimations().forEach(a => a.cancel());
        svg.setAttribute("class", "ghost"); svg.style.transformOrigin = "0 0";
        labels.forEach(l => l.g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" }));
        hops.forEach(h => h.g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" }));
        svg.animate([{ transform: "matrix(1,0,0,1,0,0)" }, { transform: `matrix(${m})` }], { duration: FOLD_MS, fill: "forwards", easing: "cubic-bezier(.45, 0, .25, 1)" });
        svg.animate([{ opacity: 1 }, { opacity: 0 }], { delay: FOLD_MS * 0.82, duration: 170, fill: "forwards" });
        timer = setTimeout(clear, FOLD_MS * 0.82 + 170);
        return;
      }
      swapOut(svg, move);
      timer = setTimeout(clear, 260);
    },
    // floorId: "DE-3"; block: blok yang difokus; step: langkah semasa atau null; goal: destinasi atau null
    show(floorId, block, step, goal, from) {
      const f = FLOORS[floorId];
      cancelAnimationFrame(frame); cancelAnimationFrame(glide);
      clearTimeout(timer); el.classList.remove("leaving");
      const oldBox = box, old = last && svg && svg.isConnected ? svg : null;
      close(); spots = {};
      // Semasa laluan ditunjukkan semua blok kekal terang, kerana laluan boleh melintasi blok.
      const dim = b => !step && b !== block && b in f.outlines && block in f.outlines, had = last === floorId ? lit : "";
      hops = []; lit = step ? "" : block;
      el.replaceChildren(zoom);
      zoom.querySelectorAll("button").forEach(b => { b.setAttribute("aria-label", t(b.dataset.k)); b.title = t(b.dataset.k); });
      // Aras baharu masuk dari atas atau bawah, ikut arah pergerakan.
      const [b0, f0] = last.split("-"), order = Object.keys(BUILDINGS);
      const move = from ? "land" : !b0 ? "in" : b0 !== f.building ? (order.indexOf(f.building) > order.indexOf(b0) ? "next" : "prev") : f.floor > f0 ? "up" : f.floor < f0 ? "down" : "";
      last = floorId;
      svg = s("svg", { class: from ? "land" : "", role: "group", "aria-label": `${t("block")} ${f.building.split("").join(", ")}, ${t("floor", f.floor)}` });
      el.prepend(svg);
      labels = [];
      for (const b in f.outlines) s("path", { class: "slab", d: path(f.outlines[b]), style: `--b:${BLOCK_COLORS[b]}` }, svg);
      (f.yards || []).forEach(y => {
        const g = s("g", { class: "yard" }, svg), [cx, cy] = y.at;
        s("path", { d: path(y.p) }, g);
        s("path", { class: "court", d: `M${cx - 140} ${cy - 80}h280v160h-280zM${cx} ${cy - 80}v160M${cx - 25} ${cy}a25 25 0 1 0 50 0a25 25 0 1 0 -50 0` }, g);
        labels.push({ g: s("g", { class: "lbl minor" }, g), x: cx, y: cy - 100, w: 280, h: 36, code: null, name: t("court"), minor: true });
      });

      const nodes = Object.fromEntries(f.nodes.map(n => [n.id, n]));
      f.nodes.forEach(n => { spots[n.id] = { x: n.x, y: n.y, g: null }; });
      const label = (parent, r, code, name, minor, icon) => {
        if (dim(r.b)) return;
        const b = bounds(r.p), c = nodes[r.k], simple = r.p.length === 4 && r.p[0][1] === r.p[1][1];
        const x = c && r.d.length && c.x >= b[0] && c.x <= b[2] && c.y >= b[1] && c.y <= b[3] ? c.x : (b[0] + b[2]) / 2, y = c && x === c.x && simple === false ? c.y : (b[1] + b[3]) / 2;
        const k = simple ? 1 : 0.68;
        if ((minor || icon) && r.at) return labels.push({ g: s("g", { class: "lbl minor" }, parent), x: r.at[0], y: r.at[1], w: 64, h: 40, code, name, minor, icon });
        labels.push({ g: s("g", { class: minor ? "lbl minor" : "lbl" }, parent), x, y, w: (b[2] - b[0]) * k, h: (b[3] - b[1]) * k, code, name, minor, icon });
      };
      const pickable = (g, here, b, twin, room) => {
        if (dim(b)) { g.removeAttribute("tabindex"); g.removeAttribute("role"); g.setAttribute("aria-hidden", "true"); return; }
        const e = room && !twin && f.rooms.filter(o => o.k === room.k).length > 1 ? bounds(room.p) : null;
        const pick = () => ask(here[0], e && !/^WC/.test(room.k) ? { x: (e[0] + e[2]) / 2, y: (e[1] + e[3]) / 2, g: [g] } : null);
        const spot = spots[here[0].roomKey];
        spot.g = [...(spot.g || []), g];
        if (twin) { // dua bilik, satu tempat: kotak di tengah kedua-duanya, dan kedua-duanya menyala bersama
          spot.x = (twin[0] + twin[2]) / 2; spot.y = twin[1]; spot.foot = twin[3];
          g.removeAttribute("tabindex");
          spot.g.forEach(e => ["pointerenter", "pointerleave"].forEach((n, i) => e.addEventListener(n, () => spot.g.forEach(o => o.classList.toggle("near", !i)))));
        }
        g.addEventListener("click", pick);
        g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
      };
      const doors = [];
      f.rooms.forEach(r => {
        if (!r.p) return;
        const here = r.k ? FACILITIES.filter(p => p.planId === floorId && p.roomKey === r.k) : [];
        const attrs = here.length
          ? { class: `room ${here[0].cat}` + (goal && here.includes(goal) ? " goal" : ""), tabindex: 0, role: "button", "aria-label": here.map(p => (p.label ? p.label + " " : "") + nameOf(p)).join(", ") }
          : { class: "room blank" + (r.n ? "" : goal && goal.approx && goal.planId === floorId && goal.block === r.b ? " maybe held" : ""), ...(r.n ? {} : { "data-b": r.b }) };
        const g = s("g", { ...attrs, style: `--b:${BLOCK_COLORS[r.b]}` }, svg);
        if (here.length) s("title", {}, g, here.map(nameOf).join(" / "));
        s("path", { d: path(r.p) }, g);
        r.d.forEach(d => doors.push([r, d]));
        if (here.length) {
          const wc = /^(WC|OKU)/.test(r.k); // tandas: logo sahaja. Pelan rasmi tidak menyatakan yang mana lelaki atau wanita.
          label(g, r, wc ? null : here[0].code, wc ? null : nameOf(here[0]), false, wc ? kindOf(here[0]) : null);
          let twin = null;
          if (wc && !dim(r.b)) { // dua bilik tandas bersebelahan
            const mine = labels[labels.length - 1], other = labels.find(l => l !== mine && l.icon === mine.icon && l.key === r.k);
            Object.assign(mine, { key: r.k, p: r.p });
            if (other) {
              twin = bounds([...r.p, ...other.p]);
              const sides = [mine, other].map(l => Math.min(l.w, l.h));
              mine.twin = { box: twin, sides, draws: true }; other.twin = { box: twin, sides };
            }
          }
          pickable(g, here, r.b, twin, r);
        } else if (r.n) label(g, r, null, small(r.n), true);
      });
      (f.walls || []).forEach(w => s("path", { class: "wall", d: `M${w[0].join(" ")}L${w[1].join(" ")}` }, svg));
      doors.forEach(([r, d]) => gap(r, d, svg));
      (f.gaps || []).forEach(d => { // bukaan pada dinding yang paling dekat
        const far = ([a, b]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(0, Math.min(1, ((d[0] - a[0]) * (b[0] - a[0]) + (d[1] - a[1]) * (b[1] - a[1])) / L / L)); return Math.hypot(a[0] + k * (b[0] - a[0]) - d[0], a[1] + k * (b[1] - a[1]) - d[1]); };
        gap({ p: [...f.walls].sort((a, b) => far(a) - far(b))[0] }, d, svg);
      });

      // Ruang terbuka yang juga tempat: lobi dan pentadbiran
      f.rooms.filter(r => !r.p).forEach(r => {
        const here = FACILITIES.filter(p => p.planId === floorId && p.roomKey === r.k);
        if (here[0].approx) return;
        const g = s("g", { class: "area" + (goal && here.includes(goal) ? " goal" : ""), tabindex: 0, role: "button", "aria-label": nameOf(here[0]) }, svg);
        s("rect", { x: r.at[0] - 75, y: r.at[1] - 20, width: 150, height: 40, rx: 20 }, g);
        if (!dim(r.b)) labels.push({ g: s("g", { class: "lbl" }, g), x: r.at[0], y: r.at[1], w: 145, h: 40, code: null, name: nameOf(here[0]) });
        pickable(g, here, r.b);
      });

      f.ways.forEach(w => {
        const [x0, y0, x1, y1] = w.r, W = x1 - x0, H = y1 - y0, lift = w.type === "lift", g = s("g", { class: "way-" + w.type + (goal && goal.planId === floorId && goal.roomKey === w.id ? " goal" : "") }, svg);
        s("title", {}, g, t(w.type));
        s("rect", { class: "stairs", x: x0, y: y0, width: W, height: H }, g);
        if (lift) s("path", { class: "stairs-line", d: `M${x0} ${y0}L${x1} ${y1}M${x1} ${y0}L${x0} ${y1}` }, g);
        else {
          let d = "";
          if (H > W) for (let y = y0 + 12; y < y0 + Math.min(H, 150) - 4; y += 12) d += `M${x0 + 6} ${y}H${x1 - 6}`;
          else for (let x = x0 + 12; x < x0 + Math.min(W, 150) - 4; x += 12) d += `M${x} ${y0 + 6}V${y1 - 6}`;
          s("path", { class: "stairs-line", d }, g);
        }
        w.d.forEach(d => { const v = d[0] === x0 || d[0] === x1; line(d, v ? [0, 1] : [1, 0], g); });
        if (dim(w.b)) return;
        const n = nodes[w.id];
        labels.push({ g: s("g", { class: "lbl inv" }, g), x: n.x, y: n.y, w: W, h: H, code: null, name: t(w.type) });
      });
      if (f.floor === "1") f.exits.filter(e => e.at && !dim(nodes[e.id].b)).forEach(e => {
        const g = s("g", { class: "exit" }, svg), n = nodes[e.id];
        s("circle", { cx: n.x, cy: n.y, r: 15 }, g);
        s("path", { d: `M${n.x - 6} ${n.y}H${n.x + 6}M${n.x} ${n.y - 6}L${n.x + 6} ${n.y}L${n.x} ${n.y + 6}` }, g);
        s("title", {}, g, t("entrance"));
      });
      const others = Object.keys(f.outlines).filter(dim);
      if (others.length) { // garisan tepi dan pintu blok yang dilihat tidak ikut malap
        const e = grow(bounds(Object.values(f.outlines).flat()), 60), m = s("mask", { id: "keep-" + f.id, maskUnits: "userSpaceOnUse", x: e[0], y: e[1], width: e[2] - e[0], height: e[3] - e[1] }, svg);
        s("rect", { x: e[0], y: e[1], width: e[2] - e[0], height: e[3] - e[1], fill: "#fff" }, m);
        s("path", { d: path(f.outlines[block]), fill: "#000", stroke: "#000", "stroke-width": 9 }, m);
        others.forEach(b => cover(f, b));
        if (had && had !== block) { // bertukar blok pada aras yang sama: terang dan malap bertukar perlahan-lahan
          const ease = { duration: 420, easing: "ease-in-out" }, old = s("path", { class: "veil", d: path(f.outlines[block]) }, svg);
          old.animate([{ opacity: 0.8 }, { opacity: 0 }], ease).finished.then(() => old.remove(), () => {});
          svg.querySelectorAll(".lbl").forEach(g => g.animate([{ opacity: 0 }, { opacity: 1 }], ease));
          svg.querySelectorAll(".hop").forEach((g, i) => { if (others[i] === had) g.animate([{ opacity: 0 }, { opacity: 1 }], ease); });
        }
      }
      let focus = grow(bounds(Object.values(f.outlines).flat()), 25), min = 300; // seluruh aras, termasuk blok yang bersambung
      if (step) {
        const pts = step.path.map(id => { const { x, y, type } = Router.graph.get(id); return { x, y, type }; });
        // Bilik: berhenti sejurus selepas pintu supaya nama bilik tidak tertutup.
        const stop = (room, door) => {
          if (!room || !door || room.type !== "room" || door.type !== "door") return;
          const L = Math.hypot(room.x - door.x, room.y - door.y), k = Math.min(1, 26 / L);
          room.x = door.x + (room.x - door.x) * k; room.y = door.y + (room.y - door.y) * k;
        };
        stop(pts[0], pts[1]); stop(pts[pts.length - 1], pts[pts.length - 2]);
        const d = "M" + pts.map(p => `${p.x} ${p.y}`).join("L");
        s("path", { class: "way casing", d }, svg);
        const way = s("path", { class: "way", d }, svg);
        s("path", { class: "way flow", d }, svg);
        const end = pts[pts.length - 1];
        if (step.kind === "toRoom" && !step.place.approx) s("path", { class: "pinmark", d: "M0 0C-22 -26 -24 -34 -24 -42a24 24 0 0 1 48 0c0 8-2 16-24 42zM0 -51a9 9 0 1 0 .1 0z", transform: `translate(${end.x} ${end.y})` }, svg);
        const me = s("circle", { class: "me", cx: pts[0].x, cy: pts[0].y, r: 13 }, svg), total = way.getTotalLength();
        const room = f.rooms.find(r => r.p && goal && r.k === goal.roomKey && goal.planId === floorId);
        focus = grow(bounds([...pts.map(p => [p.x, p.y]), ...(room ? room.p : []), ...(step.kind === "toRoom" && step.place.approx ? f.outlines[step.place.block] : [])]), room || !step.place ? 90 : step.place.approx ? 25 : 90); min = 620;
        if (total) {
          let t0 = 0;
          const tick = now => {
            t0 = t0 || now + 400;
            const k = Math.max(0, Math.min(1, (now - t0) / STEP_MS)), p = way.getPointAtLength(total * (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k)));
            me.setAttribute("cx", p.x); me.setAttribute("cy", p.y);
            if (k < 1) frame = requestAnimationFrame(tick);
          };
          frame = requestAnimationFrame(tick);
        }
      }
      const mid = others.length ? bounds(f.outlines[block]) : null;
      whole = () => fit(focus, min); refit = () => fit(focus, min, mid);
      // Kekalkan zum pengguna apabila paparan yang sama dilukis semula (contoh: tukar bahasa).
      const now = [floorId, block, step ? step.path.join() : "", goal ? goal.id : ""].join("|");
      if (held !== `${block}-${f.floor}` || step) held = "";
      if (held && oldBox) keep(); else if (now === key && oldBox) apply(); else refit();
      if (had && had !== block && oldBox && !step && !held) slide(oldBox);
      key = now;
      if (!from && move) {
        swapIn(svg, move);
        if (old) { el.append(old); swapOut(old, move); }
      }
      if (from) { // aras yang ditekan rebah daripada pandangan 3D menjadi pelan ini
        const { A, B, O } = from, k = el.clientWidth / box.w, m = [A[0] / k, A[1] / k, B[0] / k, B[1] / k, O[0] + box.x * A[0] + box.y * B[0], O[1] + box.x * A[1] + box.y * B[1]];
        svg.animate([{ transform: `matrix(${m})`, opacity: 0 }, { opacity: 1, offset: 0.03 }, { transform: "matrix(1,0,0,1,0,0)", opacity: 1 }], { delay: LAND_MS, fill: "backwards", duration: 850, easing: "cubic-bezier(.45, 0, .15, 1)" });
      }
    },
  };
};
