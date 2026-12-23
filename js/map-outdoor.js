// Peta kampus. Dilukis daripada data OSM yang disimpan, jadi berfungsi tanpa internet.
// Jubin OSM ialah lapisan pilihan dan hanya ditawarkan melalui http(s).
// Animasi ikut tetapan sistem, kecuali pengguna memilih sendiri dengan butang Animasi.
window.motionOff = () => document.documentElement.dataset.motion === "off";
(function () {
  let saved = null;
  try { saved = localStorage.motion; } catch (e) { /* storan disekat */ }
  document.documentElement.dataset.motion = saved || (matchMedia("(prefers-reduced-motion: reduce)").matches ? "off" : "on");
})();
// Ruang di atas peta yang ditutup oleh bar dan nota terapung, dalam piksel.
window.topSpace = () => {
  const top = document.querySelector(".canvas").getBoundingClientRect().top;
  return Math.max(0, ...["views", "badge"].map(id => document.getElementById(id)).filter(e => e.offsetHeight).map(e => e.getBoundingClientRect().bottom - top + 10));
};
window.STEP_MS = 2400; // tempoh penanda berjalan bagi satu langkah
window.OutdoorMap = function (el, { onPick, onBlock, nameOf, t }) {
  const map = L.map(el, { zoomControl: false, minZoom: 14, maxZoom: 20, zoomSnap: 0.25, fadeAnimation: !motionOff() });
  map.setView([2.311, 102.32], 16); // elemen bangunan hanya wujud selepas peta ada kedudukan
  L.control.zoom({ position: "bottomright" }).addTo(map);
  map.attributionControl.setPrefix(false).addAttribution('© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>');

  const N = CAMPUS_OSM.nodes, base = L.layerGroup().addTo(map), canvas = L.canvas({ padding: 0.5 });
  const lines = [[], [], []];
  CAMPUS_OSM.edges.forEach(([a, b, k]) => lines[k].push([N[a], N[b]]));
  const style = [
    { color: "#c49a5a", weight: 2 },
    { color: "#ffffff", weight: 7 },
    { color: "#9c7b45", weight: 4, dashArray: "2 3" },
  ];
  [1, 0, 2].forEach(k => L.polyline(lines[k], { ...style[k], renderer: canvas, interactive: false }).addTo(base));

  const marks = new Map(LANDMARKS.map(l => [l.osm, l]));
  const labels = [];
  CAMPUS_OSM.buildings.forEach(b => {
    if (FTKE_BUILDINGS.includes(b.id)) return; // dilukis sebagai Blok A-F di bawah
    const lm = marks.get(b.id);
    const shape = L.polygon(b.ring, {
      color: "#8fa3a0", weight: 1, className: "bld",
      fillColor: lm ? "#ffffff" : "#eef3ef", fillOpacity: 1, interactive: !!lm,
    }).addTo(map);
    // Bangunan muncul mengikut jarak dari FTKE semasa peta mula dibuka.
    const [y, x] = b.ring[0];
    shape.getElement().style.animationDelay = Math.round(Math.hypot(y - 2.3148, x - 102.32) * 90000) + "ms";
    if (lm) {
      shape.bindTooltip(nameOf(lm), { permanent: true, direction: "center", className: "lm" });
      labels.push([shape, lm]);
      shape.bindPopup(() => {
        const d = document.createElement("div"), title = document.createElement("b");
        d.className = "pop"; title.textContent = nameOf(lm); d.append(title);
        ["from", "to"].forEach(w => {
          const btn = document.createElement("button");
          btn.type = "button"; btn.textContent = t(w + "Here");
          btn.onclick = () => { map.closePopup(); onPick(w, lm); };
          d.append(btn);
        });
        return d;
      });
    }
  });

  const blocks = {};
  for (const b in BLOCK_SHAPES)
    blocks[b] = L.polygon(BLOCK_SHAPES[b].map(r => [r]), { color: "#16245c", weight: 2, className: "bld ftke-b", fillColor: BLOCK_COLORS[b], fillOpacity: 1 }).addTo(map)
      .bindTooltip(b, { permanent: true, direction: "center", className: "lm letter" }).on("click", () => onBlock(b));
  L.marker([Math.max(...BLOCK_SHAPES.F.flat().map(p => p[0])) + 0.00012, 102.32], { interactive: false, keyboard: false, icon: L.divIcon({ className: "lm ftke first", html: "FTKE", iconSize: [60, 18] }) }).addTo(map);

  if (location.protocol.startsWith("http")) {
    const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 20, maxNativeZoom: 19 });
    L.control.layers(null, { "OpenStreetMap": tiles }, { position: "bottomleft", collapsed: false }).addTo(map);
    // Jubin sudah ada bangunan FTKE sendiri yang lebih kasar. Tutup dengan warna latar jubin supaya hanya Blok A-F kelihatan.
    map.createPane("mask").style.zIndex = 250; // atas jubin (200), bawah bangunan (400)
    const mask = L.layerGroup(CAMPUS_OSM.buildings.filter(b => FTKE_BUILDINGS.includes(b.id))
      .map(b => L.polygon(b.ring, { pane: "mask", color: "#ffffe5", weight: 4, fillColor: "#ffffe5", fillOpacity: 1, interactive: false })));
    // Pada zum bawah 18.5, nama fakulti pada jubin melimpah ke dua-dua sisi Blok A, termasuk Susur Elektronik. Tutup, kemudian lukis semula hujung jalan itu.
    const road = [499, 500, 501, 502].map(i => N[i]), spill = L.layerGroup(), flat = { pane: "mask", interactive: false };
    const at = lat => { const [a, b] = road; return [lat, a[1] + (b[1] - a[1]) * (lat - a[0]) / (b[0] - a[0])]; };
    L.rectangle([[2.31428, 102.31997], [2.31466, 102.32044]], { ...flat, stroke: false, fillColor: "#ffffe5", fillOpacity: 1 }).addTo(spill);
    const line = [at(2.31428), ...road.slice(1)];
    const strokes = [["#c9c9c9", 9], ["#fff", 7]].map(([color, w]) => [w,
      L.polyline(line, { ...flat, color, lineCap: "butt" }).addTo(spill),
      L.circleMarker(road[3], { ...flat, stroke: false, fillColor: color, fillOpacity: 1 }).addTo(spill)]);
    const cover = () => {
      const z = map.getZoom(), k = 2 ** (z - Math.round(z));
      strokes.forEach(([w, l, end]) => { l.setStyle({ weight: w * k }); end.setRadius(w * k / 2); });
      if (map.hasLayer(mask) && z < 18.5) spill.addTo(map); else spill.remove();
    };
    map.on("zoomend", cover);
    map.on("overlayadd", () => { base.remove(); mask.addTo(map); cover(); }).on("overlayremove", () => { base.addTo(map); mask.remove(); cover(); });
  }
  const far = () => el.classList.toggle("far", map.getZoom() < 17);
  map.on("zoomend", far);

  const route = L.featureGroup().addTo(map), step = L.featureGroup().addTo(map);
  const ll = id => { const n = Router.graph.get(id); return [n.lat, n.lon]; };
  const pin = (id, text, cls = "") => L.marker(ll(id), {
    icon: L.divIcon({ className: "", html: `<span class="pin ${cls}">${text}</span>`, iconSize: [28, 28], iconAnchor: [14, 14] }),
    interactive: false, keyboard: false,
  });
  let frame = 0;
  // Penanda berjalan di sepanjang langkah semasa, sekali sahaja.
  function walk(pts) {
    cancelAnimationFrame(frame);
    const me = L.marker(pts[0], { icon: L.divIcon({ className: "", html: '<span class="walker"></span>', iconSize: [26, 26], iconAnchor: [13, 13] }), interactive: false, keyboard: false, zIndexOffset: 500 }).addTo(step);
    if (motionOff() || pts.length < 2) return;
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + map.distance(pts[i - 1], pts[i]));
    const total = cum[cum.length - 1];
    let t0 = 0;
    const tick = now => {
      t0 = t0 || now + 400; // tunggu peta selesai bergerak
      const k = Math.max(0, Math.min(1, (now - t0) / STEP_MS)), d = total * (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k));
      let i = 1;
      while (i < pts.length - 1 && cum[i] < d) i++;
      const f = Math.min(1, (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1));
      me.setLatLng([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]);
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }
  const home = () => map.fitBounds(L.latLngBounds(LANDMARKS.map(l => l.ring[0])), { paddingTopLeft: [10, topSpace()], paddingBottomRight: [10, 10], animate: false });
  home(); far();
  const look = () => ({ center: map.getCenter(), zoom: map.getZoom() });

  // Zum masuk ke satu blok, kemudian peta memudar di atas paparan aras. done() dipanggil apabila kamera sampai.
  let trip = null;
  // Semasa terbang, Leaflet hanya membesarkan lukisan lama. --k mengecilkan garisan semula supaya tidak jadi tebal.
  const thin = k => el.style.setProperty("--k", k);
  map.on("zoom", () => { if (trip) thin(2 ** (trip.from.zoom - map.getZoom())); }).on("moveend", () => thin(1));
  function dive(b, done) {
    if (trip) return;
    const shape = blocks[b].getElement();
    trip = { from: look(), shape };
    el.classList.add("diving"); shape.classList.add("target");
    map.flyToBounds(blocks[b].getBounds(), { paddingTopLeft: [40, topSpace() + 30], paddingBottomRight: [40, 40], maxZoom: 20, duration: 0.75 });
    trip.timer = setTimeout(() => {
      el.classList.add("leaving");
      done();
      trip.timer = setTimeout(surface, 480);
    }, 800);
  }
  // Tamatkan zum pada bila-bila masa dan pulangkan peta ke kedudukan sebelum blok ditekan.
  function surface() {
    if (!trip) return;
    const { from, shape, timer } = trip;
    trip = null;
    clearTimeout(timer);
    el.classList.remove("diving", "leaving"); shape.classList.remove("target");
    map.setView(from.center, from.zoom, { animate: false });
  }

  return {
    refresh() { map.invalidateSize({ animate: false }); labels.forEach(([s, l]) => s.setTooltipContent(nameOf(l))); },
    home,
    dive, surface,
    getView: () => (trip ? trip.from : look()),
    setView: v => map.setView(v.center, v.zoom, { animate: false }),
    // Pembukaan: laluan sebenar dari beberapa tempat terlukis ke FTKE, kemudian kamera mendekat.
    // Memulangkan fungsi untuk menamatkannya.
    opening(title) {
      const lines = L.featureGroup().addTo(map), goal = "o" + FTKE_ARRIVAL_NODE;
      map.invalidateSize({ animate: false });
      // Elak kawasan yang ditutup tajuk: di bawah pada telefon, di kiri pada desktop.
      const wide = innerWidth > 860, pad = {
        paddingTopLeft: [wide ? title.offsetWidth * 0.7 : 24, 24], paddingBottomRight: [24, wide ? 24 : title.offsetHeight + 16],
      };
      map.fitBounds(L.latLngBounds(LANDMARKS.map(l => l.ring[0])), { ...pad, animate: false });
      [546522580, 546522582, 721156794, 1450742448, 721120655, 546522576].forEach((osm, i) => {
        const pts = Router.shortest("o" + marks.get(osm).node, goal).map(ll), delay = 900 + i * 130 + "ms";
        [["#fff", 9], ["#1552e0", 5]].forEach(([color, weight]) => {
          const e = L.polyline(pts, { color, weight, className: "draw", noClip: true, interactive: false }).addTo(lines).getElement();
          e.setAttribute("pathLength", 1); e.style.animationDelay = delay;
        });
        L.circleMarker(pts[0], { radius: 6, color: "#16245c", weight: 3, fillColor: "#ff9a4d", fillOpacity: 1, className: "dot", interactive: false }).addTo(lines).getElement().style.animationDelay = delay;
      });
      const near = L.latLngBounds(CAMPUS_OSM.buildings.filter(b => FTKE_BUILDINGS.includes(b.id)).flatMap(b => b.ring));
      const fly = setTimeout(() => map.flyToBounds(near, { ...pad, maxZoom: 18, duration: 1.7 }), 3000);
      return () => {
        clearTimeout(fly); map.stop(); lines.remove();
        map.invalidateSize({ animate: false });
        map.fitBounds(near, { maxZoom: 17.5, paddingTopLeft: [40, topSpace() + 20], paddingBottomRight: [40, 40], animate: false });
      };
    },
    clear() { cancelAnimationFrame(frame); route.clearLayers(); step.clearLayers(); },
    setRoute(r) {
      route.clearLayers(); step.clearLayers();
      const outs = r.path.filter(id => Router.graph.get(id).out);
      if (outs.length > 1) {
        L.polyline(outs.map(ll), { color: "#fff", weight: 10 }).addTo(route);
        L.polyline(outs.map(ll), { color: "#8fb0f5", weight: 6 }).addTo(route);
      }
      if (Router.graph.get(r.path[0]).out) pin(r.path[0], "A").addTo(route);
      if (outs.length) pin(outs[outs.length - 1], "B", "end").addTo(route);
    },
    showStep(s) {
      step.clearLayers();
      const pts = s.path.map(ll);
      if (pts.length > 1) {
        L.polyline(pts, { color: "#1552e0", weight: 8 }).addTo(step);
        L.polyline(pts, { color: "#fff", weight: 3, className: "flow" }).addTo(step);
        map.fitBounds(L.latLngBounds(pts), { paddingTopLeft: [50, topSpace() + 24], paddingBottomRight: [60, 40], maxZoom: 18.5, animate: !motionOff() });
        walk(pts);
      } else { cancelAnimationFrame(frame); map.setView(pts[0], 18.5, { animate: !motionOff() }); }
    },
  };
};
