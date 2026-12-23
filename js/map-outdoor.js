// Peta kampus. Dilukis daripada data OSM yang disimpan, jadi berfungsi tanpa internet.
// Jubin OSM ialah lapisan pilihan dan hanya ditawarkan melalui http(s).
// Ruang di atas peta yang ditutup oleh bar dan nota terapung, dalam piksel.
window.topSpace = () => {
  const top = document.querySelector(".canvas").getBoundingClientRect().top;
  return Math.max(0, ...["views", "badge"].map(id => document.getElementById(id)).filter(e => e.offsetHeight).map(e => e.getBoundingClientRect().bottom - top + 10));
};
window.STEP_MS = 2400; // tempoh penanda berjalan bagi satu langkah
window.OutdoorMap = function (el, { onPick, onBlock, nameOf, t }) {
  const map = L.map(el, { zoomControl: false, minZoom: 14, maxZoom: 20, zoomSnap: 0.25 });
  map.setView([2.311, 102.32], 16); // elemen bangunan hanya wujud selepas peta ada kedudukan
  L.control.zoom({ position: "bottomright" }).addTo(map);
  map.attributionControl.setPrefix(false).addAttribution('© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>');

  const N = CAMPUS_OSM.nodes, base = L.layerGroup().addTo(map), canvas = L.canvas({ padding: 0.5 });
  map.on("popupopen", e => e.popup.getElement().querySelector(".leaflet-popup-close-button").setAttribute("aria-label", t("close")));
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
      shape.bindPopup(() => askPlace(lm, nameOf(lm), "", t, (w, p) => { map.closePopup(); onPick(w, p); }));
    }
  });

  const blocks = {};
  for (const b in BLOCK_SHAPES)
    blocks[b] = L.polygon(BLOCK_SHAPES[b].map(r => [r]), { color: "#16245c", weight: 2, className: "bld ftke-b", fillColor: BLOCK_COLORS[b], fillOpacity: 1 }).addTo(map)
      .bindTooltip(b, { permanent: true, direction: "center", className: "lm letter" }).on("click", () => onBlock(map.getZoom() < 17 ? "ftke" : b)); // dari jauh blok terlalu kecil untuk dipilih satu-satu
  L.marker([Math.max(...BLOCK_SHAPES.F.flat().map(p => p[0])) + 0.00012, 102.32], { icon: L.divIcon({ className: "lm ftke first", html: "FTKE", iconSize: [60, 24] }) }).addTo(map).on("click", () => onBlock("ftke"));

  if (location.protocol.startsWith("http")) {
    const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 20, maxNativeZoom: 19 });
    L.control.layers(null, { "OpenStreetMap": tiles }, { position: "bottomleft", collapsed: false }).addTo(map).getContainer().querySelector("a").removeAttribute("title");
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
    if (pts.length < 2) return;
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
  let said = "";
  const look = () => ({ center: map.getCenter(), zoom: map.getZoom() });

  // Zum masuk ke satu blok, atau "ftke" untuk semua blok, kemudian peta memudar di atas paparan seterusnya. done() dipanggil apabila kamera sampai.
  let trip = null;
  // Semasa terbang, Leaflet hanya membesarkan lukisan lama. --k mengecilkan garisan semula supaya tidak jadi tebal.
  const thin = k => el.style.setProperty("--k", k);
  map.on("zoom", () => { if (trip) thin(2 ** (trip.from.zoom - map.getZoom())); }).on("moveend", () => thin(1));
  function dive(b, done) {
    if (trip) return;
    settle();
    const chosen = b === "ftke" ? Object.values(blocks) : [blocks[b]], shapes = chosen.map(p => p.getElement());
    trip = { from: look(), shapes };
    el.classList.add("diving"); shapes.forEach(s => s.classList.add("target"));
    map.flyToBounds(L.featureGroup(chosen).getBounds(), { paddingTopLeft: [40, topSpace() + 30], paddingBottomRight: [40, 40], maxZoom: 20, duration: 0.75 });
    trip.timer = setTimeout(() => {
      el.classList.add("leaving");
      done();
      trip.timer = setTimeout(surface, 480);
    }, 800);
  }
  // Zum keluar dari FTKE. Peta sudah berada pada kedudukan akhir; hanya lukisannya dibesarkan, kemudian mengecil ke saiz sebenar.
  let rise = null;
  const pane = map.getPane("mapPane").style;
  const aim = on => Object.values(blocks).forEach(p => p.getElement().classList.toggle("target", on));
  // b: "ftke" atau satu blok. seen: kedudukan blok itu pada pelan 2D yang masih kelihatan (indoor.mass); blok pada peta bermula tepat di atasnya.
  function ascend(b, seen) {
    const box = L.featureGroup(b === "ftke" ? Object.values(blocks) : [blocks[b]]).getBounds(), nw = map.latLngToContainerPoint(box.getNorthWest()), se = map.latLngToContainerPoint(box.getSouthEast());
    const { x: W, y: H } = map.getSize(), top = topSpace() + 30, w = se.x - nw.x, h = se.y - nw.y;
    let S = Math.min((W - 80) / w, (H - top - 40) / h), mid = [W / 2, (top + H - 40) / 2];
    let mx = (nw.x + se.x) / 2, my = (nw.y + se.y) / 2;
    if (seen) {
      const o = el.getBoundingClientRect(), pts = BLOCK_SHAPES[b].flat().map(p => { const q = map.latLngToContainerPoint(p); return [q.x, q.y]; }), m = massOf(pts, BLOCK_SHAPES[b].length > 1);
      S = Math.sqrt(seen.area / m.area); mid = [seen.x - o.left, seen.y - o.top]; mx = m.x; my = m.y;
    } else if (b !== "ftke") S *= 0.7; // satu blok: lebih kurang sebesar blok 3D yang baru bercantum
    S = Math.max(1, Math.min(S, 90));
    const to = [mid[0] - S * mx, mid[1] - S * my], LONG = b === "ftke" ? 850 : 1150;
    el.classList.add("diving", "arriving"); aim(true);
    pane.transformOrigin = "0 0";
    // Skala berubah pada kadar sama rata bagi mata: S^(1-k). Anjakan mengikutnya supaya FTKE tidak tersasar.
    const draw = k => { const s = S ** (1 - k), f = S > 1 ? (s - 1) / (S - 1) : 1 - k; pane.translate = `${to[0] * f}px ${to[1] * f}px`; pane.scale = s; thin(1 / s); };
    draw(0);
    let t0 = 0;
    rise = {};
    const tick = now => {
      t0 = t0 || now + 200; // tunggu peta muncul
      const k = Math.max(0, Math.min(1, (now - t0) / LONG));
      draw(k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2);
      if (k < 1) rise.frame = requestAnimationFrame(tick);
      else { settle(); el.classList.add("settled"); rise = { timer: setTimeout(settle, 400) }; }
    };
    rise.frame = requestAnimationFrame(tick);
  }
  function settle() {
    if (!rise) return;
    cancelAnimationFrame(rise.frame); clearTimeout(rise.timer);
    rise = null;
    pane.translate = pane.scale = pane.transformOrigin = ""; thin(1);
    el.classList.remove("diving", "arriving", "settled"); aim(false);
  }
  // Tamatkan zum pada bila-bila masa dan pulangkan peta ke kedudukan sebelum blok ditekan.
  function surface() {
    settle();
    if (!trip) return;
    const { from, shapes, timer } = trip;
    trip = null;
    clearTimeout(timer);
    el.classList.remove("diving", "leaving"); shapes.forEach(s => s.classList.remove("target"));
    map.setView(from.center, from.zoom, { animate: false });
  }

  return {
    refresh() {
      settle(); // tetingkap berubah saiz di tengah animasi
      map.invalidateSize({ animate: false });
      if (said === t("campus")) return;
      said = t("campus"); // bahasa bertukar
      map.closePopup();
      labels.forEach(([s, l]) => s.setTooltipContent(nameOf(l)));
      for (const [c, k] of [["in", "zoomIn"], ["out", "zoomOut"]]) {
        const b = el.querySelector(".leaflet-control-zoom-" + c);
        b.title = t(k); b.setAttribute("aria-label", t(k));
      }
    },
    home,
    dive, surface, ascend,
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
        map.fitBounds(L.latLngBounds(pts), { paddingTopLeft: [50, topSpace() + 24], paddingBottomRight: [60, 40], maxZoom: 18.5, animate: true });
        walk(pts);
      } else { cancelAnimationFrame(frame); map.setView(pts[0], 18.5, { animate: true }); }
    },
  };
};
