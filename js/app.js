(function () {
  const $ = id => document.getElementById(id);
  const T = {
    ms: {
      title: "Cari Bilik FTKE", from: "Dari", to: "Ke", fromPh: "Anda di mana sekarang?", toPh: "Nama, kod atau nombor bilik",
      fromHere: "Dari sini", toHere: "Ke sini", swap: "Tukar Dari dan Ke", clear: "Kosongkan", close: "Tutup",
      avoid: "Guna lif jika ada",
      all: "Semua", lab: "Makmal", workshop: "Bengkel", research: "Penyelidikan", class: "Kuliah & seminar", surau: "Surau", office: "Pejabat", amenity: "Kemudahan",
      source: "Senarai bilik:", none: "Tiada padanan. Cuba kod seperti ME11, nombor pintu seperti E/2-21, atau nama seperti surau.",
      campus: "Kampus", block: "Blok", floor: f => `Aras ${f}`, zoomIn: "Zum masuk", zoomOut: "Zum keluar", zoomFit: "Muatkan semula", places: n => `${n} tempat`, seeFloors: "Lihat setiap aras", fold: "Kecilkan senarai", unfold: "Tunjuk senarai", chooseBlock: "Pilih blok untuk lihat setiap aras.", chooseFloor: "Pilih aras untuk buka pelannya.",
      stairs: "Tangga", lift: "Lif", entrance: "Masuk", court: "Gelanggang", place: "Kampus",
      schematic: "Skematik – belum disahkan. Pelan aras ini belum ada, jadi susunan bilik ini bukan kedudukan sebenar.",
      official: "Dilukis daripada pelan rasmi FTKE, Mei 2024",
      steps: n => `${n} langkah`, outdoor: (m, min) => `${m} m di luar, lebih kurang ${min} minit berjalan`,
      unverified: "Sebahagian laluan ini belum disahkan. Ikut papan tanda di lokasi.",
      count: (i, n) => `Langkah ${i} daripada ${n}`, prev: "Sebelum", back: "Kembali", cancel: "Batal", cancelHint: "Batalkan laluan dan kembali ke senarai", next: "Seterusnya", done: "Tamat", openingSub: "Makmal, bilik kuliah, surau dan pejabat. Dari mana-mana di kampus.", skip: "Langkau", play: "Main", pause: "Jeda", playHint: "Main semua langkah secara automatik",
      compass: ["utara", "timur laut", "timur", "tenggara", "selatan", "barat daya", "barat", "barat laut"],
      wStart: (c, m) => `Mula ke arah ${c}, ${m} m`, wleft: m => `Belok kiri, jalan ${m} m`, wright: m => `Belok kanan, jalan ${m} m`,
      near: n => `Berhampiran ${n}.`,
      findBlock: b => `Cari Blok ${b} di FTKE`, findHint: "Pintu masuk blok ini belum disahkan. Lihat papan tanda huruf blok pada bangunan.",
      doors: { "E:W": "Masuk ikut hujung barat koridor Blok E.", "E:N": "Naik tangga pendek di laluan tengah Blok E, antara Bilik Kuliah 3 dan surau.", "E:EE": "Masuk ikut hujung timur koridor Blok E.", "D:S": "Masuk ikut hujung selatan Blok D, di sebelah tangga.", "B:W": "Masuk ikut pintu hujung barat Blok B.", "B:BN": "Masuk ikut pintu di sebelah tangga Blok B.", "C:NW": "Masuk lobi ikut pintu dari halaman.", "C:SE": "Masuk lobi ikut pintu hadapan Blok C.", "A:AW": "Masuk ikut pintu di sebelah tangga Blok A.", "A:AN": "Masuk ikut hujung utara Blok A.", "F:S": "Masuk ikut laluan tengah Blok F, antara Bengkel Kuasa Industri dan Bengkel Diploma.", "F:W": "Masuk ikut hujung barat koridor Blok F.", "F:NW": "Naik tangga luar di penjuru barat laut Blok F.", "F:NE": "Naik tangga luar di penjuru timur laut Blok F." },
      exits: { "E:W": "di hujung barat", "E:N": "melalui laluan tengah", "E:EE": "di hujung timur", "D:S": "di hujung selatan", "B:W": "di hujung barat", "B:BN": "di sebelah tangga", "C:NW": "ke halaman", "C:SE": "melalui pintu hadapan", "A:AW": "di sebelah tangga", "A:AN": "di hujung utara", "F:S": "melalui laluan tengah", "F:W": "di hujung barat", "F:NW": "di penjuru barat laut", "F:NE": "di penjuru timur laut" },
      doorCheck: "Pastikan pintu ini dibuka; pelan hanya menandakannya sebagai laluan keluar.",
      yardWalk: "Jalan melalui halaman antara blok.", yardUnverified: "Laluan antara Blok D dan Blok C ini tidak dilukis pada pelan. Ikut papan tanda.",
      ileave: { room: "Keluar dari bilik", stairs: "Dari tangga", lift: "Dari lif" }, istraight: m => `jalan ${m} m`, ileft: m => `belok kiri, jalan ${m} m`, iright: m => `belok kanan, jalan ${m} m`, sleft: "di sebelah kiri", sright: "di sebelah kanan", stairsAt: { level: "Tangga", lift: "Lif", exit: "Pintu keluar", toRoom: "Pintu" },
      approx: (b, f) => `Pelan rasmi tidak menunjukkan bilik yang mana. Ia mungkin salah satu bilik bertanda jingga di Blok ${b}, ${f}. Semak papan nama di pintu.`, outside: b => `Pada pelan, pintunya menghadap ke luar, di sebelah utara Blok ${b}. Laluan luar ini belum disahkan.`, many: "Ada lebih daripada satu bilik. Semak papan nama di pintu.", signCode: (l, f) => `Nombor pintu: ${l} (${f}).`,
      enter: b => `Masuk Blok ${b}. `, up: (v, f) => `Naik ${v} ke ${f}`, down: (v, f) => `Turun ${v} ke ${f}`, vstairs: "tangga", vlift: "lif",
      levelHint: "Kedudukan tangga dalam pelan ini belum disahkan.",
      exit: (b, w) => `Keluar dari Blok ${b} ${w || ""}`.trim(), exitHint: "Kedudukan pintu keluar dalam pelan ini belum disahkan.",
      findRoom: r => `Cari bilik ${r}`, findName: n => `Pergi ke ${n}`,
      noRoom: "Nombor bilik ini tidak diketahui. Tanya kakitangan di aras tersebut.",
      readSign: (b, f, r) => `Baca nombor pintu: Blok ${b}, ${f}, bilik ${r}.`,
      arrive: n => `Anda sampai di ${n}`, same: "Tempat mula dan destinasi berada di bilik yang sama.",
      noRoute: "Tiada laluan antara dua tempat ini.", noLift: "Tiada lif pada pelan untuk bahagian ini, jadi guna tangga.", needFrom: "Pilih tempat mula untuk lihat laluan.",
    },
    en: {
      title: "FTKE Room Finder", from: "From", to: "To", fromPh: "Where are you now?", toPh: "Name, code or room number",
      fromHere: "From here", toHere: "To here", swap: "Swap From and To", clear: "Clear", close: "Close",
      avoid: "Use the lift if there is one",
      all: "All", lab: "Labs", workshop: "Workshops", research: "Research", class: "Lecture & seminar", surau: "Prayer rooms", office: "Offices", amenity: "Facilities",
      source: "Room list:", none: "No match. Try a code like ME11, a door number like E/2-21, or a name like toilet.",
      campus: "Campus", block: "Block", floor: f => `Level ${f}`, zoomIn: "Zoom in", zoomOut: "Zoom out", zoomFit: "Fit again", places: n => `${n} ${n === 1 ? "place" : "places"}`, seeFloors: "See every floor", fold: "Hide list", unfold: "Show list", chooseBlock: "Choose a block to see its floors.", chooseFloor: "Choose a floor to open its plan.",
      stairs: "Stairs", lift: "Lift", entrance: "Entrance", court: "Court", place: "Campus",
      schematic: "Schematic – not confirmed. There is no plan for this floor yet, so rooms are not in their real positions.",
      official: "Drawn from the official FTKE plan, May 2024",
      steps: n => `${n} ${n === 1 ? "step" : "steps"}`, outdoor: (m, min) => `${m} m outdoors, about ${min} min on foot`,
      unverified: "Part of this route is not confirmed yet. Follow the signs on site.",
      count: (i, n) => `Step ${i} of ${n}`, prev: "Previous", back: "Back", cancel: "Cancel", cancelHint: "Cancel the route and return to the list", next: "Next", done: "Finish", openingSub: "Labs, lecture rooms, prayer rooms and offices. From anywhere on campus.", skip: "Skip", play: "Play", pause: "Pause", playHint: "Play all steps automatically",
      compass: ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"],
      wStart: (c, m) => `Head ${c} for ${m} m`, wleft: m => `Turn left, walk ${m} m`, wright: m => `Turn right, walk ${m} m`,
      near: n => `Near ${n}.`,
      findBlock: b => `Find Block ${b} at FTKE`, findHint: "This block's entrance is not confirmed. Look for the block letter on the building.",
      doors: { "E:W": "Go in at the west end of the Block E corridor.", "E:N": "Take the short steps into the middle passage of Block E, between Lecture Room 3 and the prayer room.", "E:EE": "Go in at the east end of the Block E corridor.", "D:S": "Go in at the south end of Block D, beside the stairs.", "B:W": "Use the door at the west end of Block B.", "B:BN": "Use the door beside the Block B stairs.", "C:NW": "Enter the lobby from the courtyard.", "C:SE": "Enter the lobby by the front door of Block C.", "A:AW": "Use the door beside the Block A stairs.", "A:AN": "Go in at the north end of Block A.", "F:S": "Use the middle passage of Block F, between the Industrial Power Workshop and the Diploma Workshop.", "F:W": "Go in at the west end of the Block F corridor.", "F:NW": "Take the outside steps at the north-west corner of Block F.", "F:NE": "Take the outside steps at the north-east corner of Block F." },
      exits: { "E:W": "at the west end", "E:N": "through the middle passage", "E:EE": "at the east end", "D:S": "at the south end", "B:W": "at the west end", "B:BN": "beside the stairs", "C:NW": "to the courtyard", "C:SE": "by the front door", "A:AW": "beside the stairs", "A:AN": "at the north end", "F:S": "through the middle passage", "F:W": "at the west end", "F:NW": "at the north-west corner", "F:NE": "at the north-east corner" },
      doorCheck: "Check that this door is open; the plan only marks it as an exit.",
      yardWalk: "Walk through the courtyard between the blocks.", yardUnverified: "This path between Block D and Block C is not drawn on the plan. Follow the signs.",
      ileave: { room: "Leave the room", stairs: "From the stairs", lift: "From the lift" }, istraight: m => `walk ${m} m`, ileft: m => `turn left, walk ${m} m`, iright: m => `turn right, walk ${m} m`, sleft: "on your left", sright: "on your right", stairsAt: { level: "The stairs are", lift: "The lift is", exit: "The exit is", toRoom: "The door is" },
      approx: (b, f) => `The official plan does not show which room it is. It may be one of the rooms marked orange in Block ${b}, ${f}. Check the signs on the doors.`, outside: b => `On the plan, its door faces outside, on the north side of Block ${b}. This outdoor path is not confirmed yet.`, many: "There is more than one room. Check the name on the door.", signCode: (l, f) => `Door number: ${l} (${f}).`,
      enter: b => `Enter Block ${b}. `, up: (v, f) => `Take the ${v} up to ${f}`, down: (v, f) => `Take the ${v} down to ${f}`, vstairs: "stairs", vlift: "lift",
      levelHint: "The stair position on this plan is not confirmed.",
      exit: (b, w) => `Leave Block ${b} ${w || ""}`.trim(), exitHint: "The exit position on this plan is not confirmed.",
      findRoom: r => `Find room ${r}`, findName: n => `Go to ${n}`,
      noRoom: "This room number is not known. Ask staff on that floor.",
      readSign: (b, f, r) => `Read the door number: Block ${b}, ${f}, room ${r}.`,
      arrive: n => `You have reached ${n}`, same: "Your start and destination are in the same room.",
      noRoute: "There is no route between these places.", noLift: "The plan shows no lift for this part, so use the stairs.", needFrom: "Choose a starting point to see the route.",
    },
  };

  // Senarai ikut blok, aras, kemudian nombor bilik (tempat tanpa nombor di hujung aras).
  const num = p => parseInt(p.room, 10) || 999;
  const ROOMS = [...FACILITIES].sort((a, b) => a.block.localeCompare(b.block) || a.floor - b.floor || num(a) - num(b));
  const PLACES = [...ROOMS, ...LANDMARKS];
  const state = { lang: "ms", from: null, to: null, cat: "all", view: "out", route: null, i: 0 };
  try { if (localStorage.lang === "en") state.lang = "en"; } catch (e) { /* storan disekat */ }

  const t = (k, ...a) => { const v = T[state.lang][k]; return typeof v === "function" ? v(...a) : v; };
  const nameOf = p => (state.lang === "en" ? p.en : p.bm);
  const text = p => (p.block ? `${p.code ? p.code + " · " : ""}${nameOf(p)}` : nameOf(p));
  const floorName = f => t("floor", f);
  // Paparan: "out", "ftke", huruf blok ("E"), atau satu aras ("E-3").
  const planOf = v => { const [b, f] = v.split("-"); return f ? `${PLAN_OF[b]}-${f}` : v; };

  function h(tag, props = {}, ...kids) {
    const e = document.createElement(tag);
    for (const k in props) k in e ? (e[k] = props[k]) : e.setAttribute(k, props[k]);
    e.append(...kids.filter(k => k != null));
    return e;
  }
  function sign(p) {
    const s = h("span", { className: "sign" });
    if (p.block) s.style.setProperty("--b", BLOCK_COLORS[p.block]);
    if (p.room) s.append(h("b", {}, p.block), h("span", {}, p.door), h("span", {}, p.room));
    else if (p.block) s.append(h("b", {}, p.block), h("span", {}, floorName(p.floor)));
    else s.append(h("span", {}, t("place")));
    return s;
  }
  const row = p => [sign(p), h("span", { className: "name" }, nameOf(p), p.block && (p.code || p.room) ? h("small", {}, [p.code, p.room ? floorName(p.floor) : null].filter(Boolean).join(" · ")) : null)];

  // Kad dalam senarai sisi. Tajuk kumpulan sudah menyebut blok dan aras.
  const card = p => [h("span", { className: "tile" }, glyph(kindOf(p))), h("span", { className: "name" }, nameOf(p),
    p.code || p.room ? h("span", { className: "meta" }, p.code ? h("b", {}, p.code) : null, p.room ? sign(p) : null) : null)];

  // ---------- Carian ----------
  const norm = s => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
  function find(q) {
    const n = norm(q);
    if (!n) return PLACES;
    const words = q.toLowerCase().split(/\s+/).map(norm).filter(Boolean);
    const score = p => {
      const code = norm(p.code || ""), room = norm(p.label || ""), names = norm(p.bm + " " + p.en);
      if (code === n || room === n) return 0;
      if ((code && code.startsWith(n)) || (room && room.startsWith(n))) return 1;
      if (names.startsWith(n)) return 2;
      const all = names + code + room + (p.block ? norm(`blok ${p.block} block ${p.block} aras ${p.floor} level ${p.floor} ${p.cat === "class" ? "bk" : ""}`) : "");
      return words.every(w => all.includes(w)) ? 3 : 9;
    };
    return PLACES.map(p => [score(p), p]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  }

  function combo(which) {
    const input = $(which), list = $(which + "-list");
    let items = [], at = -1;
    const close = () => { list.hidden = true; at = -1; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); };
    const mark = i => {
      at = i;
      [...list.children].forEach((li, k) => li.setAttribute("aria-selected", k === i));
      if (list.children[i]) { list.children[i].scrollIntoView({ block: "nearest" }); input.setAttribute("aria-activedescendant", list.children[i].id); }
    };
    const open = q => {
      items = find(q);
      list.replaceChildren(...items.map((p, i) => {
        const li = h("li", { id: `${which}-o${i}`, role: "option", "aria-selected": "false" }, ...row(p));
        li.addEventListener("mousedown", e => { e.preventDefault(); choose(p); });
        return li;
      }));
      if (!items.length) list.append(h("li", { className: "none" }, t("none")));
      list.hidden = false; at = -1;
      input.setAttribute("aria-expanded", "true");
    };
    const x = document.querySelector(`[data-clear="${which}"]`);
    const showX = () => { x.hidden = !(state[which] || input.value || !list.hidden); };
    x.addEventListener("pointerdown", e => e.preventDefault()); // kekalkan fokus pada medan
    x.addEventListener("click", () => {
      const typing = document.activeElement === input;
      if (typing && !input.value) { close(); input.blur(); showX(); return; } // sudah kosong: tutup senarai
      input.value = "";
      if (state[which]) set(which, null);
      if (!typing) input.focus();
      open("");
      showX();
    });
    const choose = p => { close(); input.blur(); set(which, p); };
    input.addEventListener("focus", () => { input.select(); open(""); showX(); });
    input.addEventListener("input", () => { open(input.value); if (items.length && input.value) mark(0); showX(); });
    input.addEventListener("blur", () => { close(); input.value = state[which] ? text(state[which]) : ""; showX(); });
    input.addEventListener("keydown", e => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (list.hidden) open(input.value);
        if (items.length) mark((at + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length);
      } else if (e.key === "Enter") { e.preventDefault(); if (items[at]) choose(items[at]); }
      else if (e.key === "Escape") { e.stopPropagation(); input.blur(); }
    });
  }

  // ---------- Peta ----------
  const pick = (which, p) => set(which, p);
  const look = v => { stop(); state.view = v; renderStage(); };
  // Bilik dipilih dari senarai: buka pelannya dan tanya Dari sini atau Ke sini.
  function locate(p) {
    look(`${p.block}-${p.floor}`);
    indoor.ask(p);
  }
  // Blok ditekan pada peta: zum masuk dahulu, kemudian tunjuk setiap aras.
  let landing = false;
  function dive(b) {
    stop();
    outdoor.dive(b, () => { landing = true; look(b); landing = false; });
  }
  // Kampus -> FTKE -> blok -> aras: setiap langkah zum masuk ke langkah seterusnya.
  // Arah balik. Ke FTKE: aras -> blok -> FTKE. Ke kampus: terus, tanpa singgah di FTKE. Tekan sekali lagi untuk terus sampai.
  let homeward = null, rising = false;
  function goBack(list) {
    const to = list[0], rest = list.slice(1);
    look(to);
    if (rest.length) homeward = { to: rest[rest.length - 1], timer: setTimeout(() => goBack(rest), 1000) };
  }
  // Peta muncul di atas paparan lama dengan blok yang sama pada tempat yang sama, kemudian kamera undur.
  function goOut(b, flat) {
    rising = true; look("out"); rising = false;
    outdoor.ascend(b, flat ? indoor.mass(b) : null); // diukur selepas bar bertukar, pada kedudukan sebenar
  }
  function travel(v) {
    const [b, f] = state.view.split("-");
    if (homeward && homeward.to === v) return look(v);
    if (!(state.route && !state.route.same) && state.view !== "out") {
      if (v === "out" && (f || b === "ftke")) return goOut(b, f);
      if (v === "out") { stop(); homeward = { to: "out", timer: setTimeout(() => goOut(b), blocks.shut()) }; return; }
      if (v === "ftke" && f) return goBack([b, "ftke"]);
    }
    if (state.view === "out" && v !== "out" && !v.includes("-")) dive(v); else look(v);
  }
  const outdoor = OutdoorMap($("map"), { onPick: pick, onBlock: dive, nameOf, t });
  const blocks = BlocksMap($("blocks"), { onView: look, nameOf, t });
  const indoor = IndoorMap($("plan"), { onPick: pick, onView: look, nameOf, t });

  // Senarai boleh dikecilkan supaya peta mendapat ruang. Elemen tersembunyi hilang kedudukan skrol, jadi ia disimpan.
  let folded = false, kept = 0;
  const getScroll = () => (folded ? kept : $("directory").scrollTop);
  const setScroll = y => { kept = y; $("directory").scrollTop = y; };
  function foldLabel() {
    const b = $("fold"), label = t(folded ? "unfold" : "fold");
    b.lastChild.textContent = label; b.title = label;
    b.setAttribute("aria-label", label); b.setAttribute("aria-expanded", String(!folded));
  }
  $("fold").onclick = () => {
    if (!folded) kept = $("directory").scrollTop;
    folded = !folded;
    $("app").classList.toggle("folded", folded);
    if (!folded) $("directory").scrollTop = kept;
    foldLabel();
    dispatchEvent(new Event("resize")); // peta menyesuaikan saiz
  };

  // Paparan yang sedang dilihat sebelum destinasi dipilih: tab/aras, kedudukan peta dan senarai.
  let last = null;
  function set(which, p) {
    if (which === "to" && p && !state.to) last = { view: state.view, map: outdoor.getView(), scroll: getScroll() };
    state[which] = p;
    update();
    if (which === "to" && !p && last) setScroll(last.scroll);
    if (which === "to" && p && !state.from) {
      if (folded && !$("from").offsetParent) $("fold").click(); // desktop: ruangan carian turut tersorok
      $("from").focus();
    }
  }

  // Keluar dari laluan. Tempat mula dikekalkan supaya destinasi lain mudah dipilih.
  let after = null;
  // Tamat (arrived): peta kekal di destinasi. Batal atau Kembali: balik ke paparan sebelum destinasi dipilih.
  let reached = null;
  function exit(arrived) {
    after = { from: arrived ? null : state.from, to: null, arrived };
    if (history.state && history.state.route) history.back(); // popstate menyambung
    else restore();
  }
  function restore() {
    stop();
    const end = after && after.arrived;
    if (end) {
      state.view = end.view;
      reached = end.view === "out" ? null : { view: end.view, place: state.to };
      if (reached) indoor.hold(end.view);
    }
    if (after) { state.from = after.from; state.to = after.to; after = null; update(false); }
    else fromHash();
    if (state.to) return;
    if (!end) { state.view = last ? last.view : "out"; renderStage(); }
    if (!end) { if (last) outdoor.setView(last.map); else outdoor.home(); }
    setScroll(last ? last.scroll : 0);
    $("directory").focus({ preventScroll: true });
  }

  function update(push = true) {
    stop();
    state.route = state.from && state.to ? Router.route(state.from, state.to, { useLift: $("avoid").checked }) : null;
    state.i = 0;
    const has = !!(state.route && !state.route.same);
    if (has) outdoor.setRoute(state.route); else outdoor.clear();
    if (has) state.view = state.route.steps[0].view;
    if (!has && state.to) state.view = state.to.block ? `${state.to.block}-${state.to.floor}` : "out";
    const q = new URLSearchParams();
    if (state.from) q.set("from", state.from.id);
    if (state.to) q.set("to", state.to.id);
    // Laluan mendapat satu entri sejarah sendiri, supaya Back kembali ke senarai.
    const url = q.toString() ? "#" + q : location.pathname + location.search;
    if (has && push && !(history.state && history.state.route)) history.pushState({ route: true }, "", url);
    else history.replaceState(history.state, "", url);
    if (has && push) arm(); // Dari dan Ke baru dipilih: laluan terus bermain
    render();
  }

  // ---------- Teks dan gambar langkah ----------
  const round = m => Math.max(10, Math.round(m / 10) * 10);
  // "Keluar dari bilik, belok kanan, jalan 40 m. Pintu di sebelah kiri."
  function walkText(s) {
    const m = v => (v < 12 ? Math.max(3, Math.round(v)) : Math.round(v / 5) * 5);
    const bits = s.legs.map(l => t("i" + (l.turn || "straight"), m(l.m)));
    const from = t("ileave")[s.leaving];
    if (from && bits.length) bits.unshift(from);
    const out = [];
    if (bits.length) { const x = bits.join(", "); out.push(x[0].toUpperCase() + x.slice(1) + "."); }
    if (s.side) out.push(`${t("stairsAt")[s.kind === "level" && s.via === "lift" ? "lift" : s.kind]} ${t("s" + s.side)}.`);
    return out.join(" ");
  }
  function say(s) {
    switch (s.kind) {
      case "walk": {
        const m = round(s.metres);
        return [s.dir === "start" ? t("wStart", t("compass")[s.compass], m) : t("w" + s.dir, m), s.unverified ? t("yardUnverified") : s.yard ? t("yardWalk") : s.landmark ? t("near", nameOf(s.landmark)) : ""];
      }
      case "findBlock": return [t("findBlock", s.block), s.unverified ? t("findHint") : `${t("doors")[s.block + ":" + s.door]} ${t("doorCheck")}`];
      case "level": return [(s.entering ? t("enter", s.enterBlock) : "") + t(s.up ? "up" : "down", t("v" + s.via), floorName(s.target)), s.unverified ? t("levelHint") : walkText(s)];
      case "exit": return [t("exit", s.block, s.unverified ? "" : t("exits")[s.block + ":" + s.door]), s.unverified ? t("exitHint") : walkText(s)];
      case "toRoom": {
        const p = s.place, head = (s.entering ? t("enter", s.enterBlock) : "") + t("findName", text(p)), f = floorName(p.floor);
        if (p.approx) return [head, t("approx", p.block, f)];
        return [head, [s.unverified ? "" : walkText(s), p.room ? t("signCode", p.label, f) : s.unverified ? t("noRoom") : "", p.many ? t("many") : "", p.outside ? t("outside", p.block) : ""].filter(Boolean).join(" ")];
      }
      default: return [t("arrive", nameOf(s.place)), ""];
    }
  }
  const icon = s => ({ walk: { start: "↑", left: "↰", right: "↱" }[s.dir], findBlock: s.block, level: s.up ? "↗" : "↘", exit: "⇥", toRoom: "●", arrive: "●" })[s.kind];
  function photoKey(s) {
    if (s.kind === "toRoom") return "room:" + s.place.id;
    if (s.kind === "level" && s.via === "stairs") return "stairs:" + s.block;
    if (s.kind === "findBlock" || s.kind === "exit") return "block:" + s.block;
    if (s.kind === "arrive") return "place:" + s.place.id;
    return s.landmark ? "place:" + s.landmark.id : "";
  }
  function picture(s) {
    const box = h("div", { className: "pic" }), src = PHOTOS[photoKey(s)];
    if (src) {
      const img = h("img", { src, alt: say(s)[0] });
      img.onerror = () => { box.innerHTML = art(s); };
      box.append(img);
    } else box.innerHTML = art(s);
    return box;
  }
  // Ilustrasi papan tanda; hanya menggunakan data kami sendiri, bukan input pengguna.
  function art(s) {
    const open = '<svg viewBox="0 0 230 144" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="230" height="144" fill="#ff9a4d"/>';
    const F = 'font-family="Bahnschrift,DIN Alternate,Arial Narrow,sans-serif" font-weight="700" text-anchor="middle"';
    const line = (d, x = 0) => `<path d="${d}" transform="translate(${x})" fill="none" stroke="#16245c" stroke-width="13" stroke-linejoin="miter"/>`;
    const man = '<circle cy="-29" r="6.5" fill="#16245c"/><path d="M0 -20V-9L-6 0M0 -9L6 0M-8 -15H8" fill="none" stroke="#16245c" stroke-width="4.5"/>';
    const town = '<path d="M0 144V92h20V66h30v26h16v52zM164 144V80h24V56h26v24h16v64z" fill="#f28138"/>';
    const facade = '<path d="M50 126V38h130v88z" fill="#16245c"/><g fill="#ffe9d9"><path d="M60 50h14v14H60zM60 74h14v14H60zM156 50h14v14h-14zM156 74h14v14h-14z"/></g><path d="M28 126h174v6H28z" fill="#16245c"/>';
    let g = "";
    if (s.kind === "walk") g = town + `<g><g class="nudge-${s.dir}">` + line({ start: "M115 124V30M85 60L115 28L145 60", left: "M138 124V58H82M104 30L76 58L104 86", right: "M92 124V58H148M126 30L154 58L126 86" }[s.dir]) + "</g></g>";
    else if (s.kind === "level" && s.via === "lift") {
      g = '<path d="M98 128V18h84v110z" fill="#16245c"/><path d="M107 128V46h66v82z" fill="#ffe9d9"/><path d="M40 126h150v6H40z" fill="#16245c"/>'
        + `<g><g transform="translate(140 125) scale(1.8)">${man}</g></g>`
        + `<path d="${s.up ? "M130 38L140 25L150 38z" : "M130 26L140 39L150 26z"}" fill="#ff9a4d"/>`
        + `<g><rect x="49" y="18" width="42" height="42" rx="3" fill="#fff"/><text x="70" y="51" font-size="34" ${F} fill="#16245c">${s.target}</text></g>`;
    }
    else if (s.kind === "level") {
      const up = s.up, lx = up ? 72 : 158;
      g = `<path d="${up ? "M48 128V106H74V86H100V66H126V46H184V128Z" : "M46 128V46H104V66H130V86H156V106H184V128Z"}" fill="#16245c"/>`
        + `<g><g class="${up ? "climb" : "descend"}">${man}</g></g>`
        + `<g><rect x="${lx - 21}" y="14" width="42" height="42" rx="3" fill="#fff"/><text x="${lx}" y="47" font-size="34" ${F} fill="#16245c">${s.target}</text></g>`;
    } else if (s.kind === "findBlock" || s.kind === "exit") {
      g = facade + `<g><rect x="87" y="46" width="56" height="52" fill="#ff9a4d"/><text x="115" y="90" font-size="50" ${F} fill="#16245c">${s.block}</text></g>`
        + (s.kind === "exit" ? '<g><g class="nudge-right"><path d="M98 113H134M123 104L134 113L123 122" fill="none" stroke="#fff" stroke-width="6"/></g></g>' : '<path d="M103 126v-20h24v20z" fill="#ffe9d9"/>');
    } else if (s.kind === "toRoom") {
      const r = s.place.room || s.place.code || t("floor", s.place.floor);
      g = '<path d="M132 126V24h50v102z" fill="#16245c"/><path d="M142 34h30v36h-30z" fill="#ffe9d9"/><circle cx="142" cy="82" r="4" fill="#ff9a4d"/><path d="M20 126h190v6H20z" fill="#16245c"/>'
        + `<g><rect x="46" y="30" width="76" height="70" rx="3" fill="#16245c"/><text x="84" y="54" font-size="20" ${F} fill="#fff">${s.place.block}${s.place.room ? " / " + s.place.door : ""}</text><text x="84" y="90" font-size="${r.length > 5 ? 19 : r.length > 3 ? 25 : 36}" ${F} fill="#ff9a4d">${r}</text></g>`;
    } else g = town + '<ellipse cx="115" cy="124" rx="34" ry="8" fill="#d9702a"/><g><path d="M115 122C82 82 80 70 80 58a35 35 0 0 1 70 0c0 12-2 24-35 64z" fill="#16245c"/><circle cx="115" cy="58" r="13" fill="#ff9a4d"/></g>';
    return open + g + "</svg>";
  }

  // ---------- Paparan ----------
  let timer = 0;
  function stop() { clearTimeout(timer); timer = 0; if (homeward) clearTimeout(homeward.timer); homeward = null; }
  // Jadualkan langkah seterusnya; berhenti sendiri pada langkah akhir.
  function arm() {
    timer = state.i < state.route.steps.length - 1 ? setTimeout(() => {
      state.i++; arm();
      state.view = state.route.steps[state.i].view;
      renderStage();
    }, STEP_MS + 1400) : 0;
  }
  function play() {
    stop();
    if (state.i === state.route.steps.length - 1) state.i = 0;
    arm();
    state.view = state.route.steps[state.i].view;
    renderStage();
  }
  function go(i) {
    stop();
    state.i = i;
    state.view = state.route.steps[i].view;
    renderStage();
  }

  function cancel() {
    const b = h("button", { type: "button", className: "cancel", title: t("cancelHint") }, "✕ " + t("cancel"));
    b.onclick = () => exit();
    return b;
  }

  const barSpace = () => document.querySelector(".stage").style.setProperty("--bar", $("views").offsetHeight + "px");
  let shown = ""; // paparan yang dilukis sebelum ini
  function renderStage() {
    if (!landing) outdoor.surface(); // tindakan lain membatalkan zum ke blok
    const r = state.route && !state.route.same ? state.route : null, s = r ? r.steps[state.i] : null;
    const showStep = s && planOf(s.view) === planOf(state.view);
    // Tab: kampus, blok, aras
    const views = $("views"), tab = (label, view, on, title) => {
      const b = h("button", { type: "button", title: title || label, "aria-pressed": String(on) }, label);
      b.onclick = () => travel(view);
      return b;
    };
    const v = state.view, [vb, vf] = v.split("-"), inBlock = vb in PLAN_OF;
    const first = h("div", {}, tab(t("campus"), "out", v === "out"), tab("FTKE", "ftke", v === "ftke"));
    const letters = h("div", { className: "letters", role: "group", "aria-label": t("block") }, h("span", {}, t("block")), ...Object.keys(PLAN_OF).map(b => {
      const e = tab(b, b, vb === b, `${t("block")} ${b}`);
      e.style.setProperty("--b", BLOCK_COLORS[b]);
      return e;
    }));
    views.replaceChildren(first, letters);
    if (inBlock) views.append(h("div", {}, ...FLOOR_LIST.map(f => tab(f === vf ? floorName(f) : f, `${vb}-${f}`, f === vf, floorName(f)))));
    const card = $("card");
    card.hidden = !(r || (state.from && state.to) || (state.to && !state.from));
    card.classList.toggle("msg", !r);
    if (r) {
      const [head, hint] = say(s), last = state.i === r.steps.length - 1;
      const prev = h("button", { type: "button", className: "prev" }, "‹ " + t(state.i ? "prev" : "back"));
      // Butang lif hidup tetapi laluan masih perlu tangga: beritahu pada langkah tangga itu.
      const climbs = r.steps.filter(x => x.via === "stairs"), noLift = $("avoid").checked && r.stairs && (climbs.length ? climbs.includes(s) : !state.i);
      const next = h("button", { type: "button", className: "next" }, last ? t("done") : t("next") + " ›");
      prev.onclick = () => { if (state.i) go(state.i - 1); else exit(); };
      next.onclick = () => { if (last) exit(s); else go(state.i + 1); };
      const auto = h("button", { type: "button", className: "play", title: t("playHint") }, (timer ? "❚❚ " : "▶ ") + t(timer ? "pause" : "play"));
      auto.onclick = () => { if (timer) { stop(); renderStage(); } else play(); };
      const focused = card.contains(document.activeElement) ? ["next", "play", "prev"].find(c => document.activeElement.classList.contains(c)) : null;
      card.replaceChildren(picture(s), h("div", { className: "body" },
        h("div", {}, h("div", { className: "cardtop" }, h("p", { className: "count" }, t("count", state.i + 1, r.steps.length)), cancel()), h("h2", {}, head), hint ? h("p", { className: "hint" }, hint) : null, noLift ? h("p", { className: "nolift" }, t("noLift")) : null),
        h("div", { className: "nav" }, prev, auto, next)));
      if (focused) card.querySelector("." + focused).focus();
      [...$("steps").children].forEach((li, i) => {
        const b = li.firstChild;
        if (i === state.i) { b.setAttribute("aria-current", "step"); b.scrollIntoView({ block: "nearest" }); } else b.removeAttribute("aria-current");
      });
    } else if (!card.hidden) {
      card.replaceChildren(h("div", { className: "cardtop" }, h("p", {}, !state.from ? t("needFrom") : state.route ? t("same") : t("noRoute")), cancel()));
    }

    $("app").classList.toggle("inside", !r && v !== "out"); // telefon: beri lebih ruang kepada pelan
    if (reached && (state.to || reached.view !== v)) reached = null; // destinasi kekal bertanda sehingga pengguna beralih
    const goal = state.to && state.to.block ? state.to : reached ? reached.place : null, iso = v === "ftke" || (inBlock && !vf);
    const from = vf ? blocks.spot(v) : null; // diukur sebelum paparan blok disembunyikan
    // Dari satu blok (susunan aras atau pelan) ke susunan aras blok lain: ikut turutan huruf.
    const was = shown, [wb, wf] = was.split("-"), fold = !vf && wf && wb === vb, move = inBlock && !vf && wb in PLAN_OF && shown !== v ? (vb > wb ? "next" : "prev") : null;
    shown = v;
    $("map").hidden = v !== "out"; $("blocks").hidden = !iso && !from && !rising; $("plan").hidden = !vf && !(wf && (move || fold || rising));
    const known = vf && FLOORS[planOf(v)].source === "plan", badge = $("badge");
    badge.hidden = v === "out";
    badge.className = "badge" + (known ? " ok" : "");
    badge.textContent = v === "ftke" ? t("chooseBlock") : !vf ? t("chooseFloor") : t(known ? "official" : "schematic");
    barSpace(); // peta mengukur bar dan nota, jadi kedua-duanya mesti siap dahulu
    if (v === "out") { outdoor.refresh(); if (showStep) outdoor.showStep(s); }
    else if (iso) blocks.show(v, goal, move, fold);
    else indoor.show(planOf(v), vb, showStep ? s : null, goal, from);
    if (fold) { // pelan rebah semula ke tempatnya dalam susunan aras
      const spot = blocks.spot(was);
      indoor.leave("in", spot); blocks.gather(spot.floor);
    } else if (!vf) indoor.leave(wf ? move : null, null, wf && rising ? 260 : 0);
    if (!iso) blocks.leave(from ? from.floor : null, rising ? 260 : 0);
  }
  function render() {
    document.documentElement.lang = state.lang;
    document.title = t("title") + " UTeM";
    document.querySelectorAll("[data-t]").forEach(e => { e.textContent = t(e.dataset.t); });
    document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === state.lang)));
    for (const w of ["from", "to"]) {
      $(w).placeholder = t(w + "Ph");
      $(w).value = state[w] ? text(state[w]) : "";
      const c = document.querySelector(`[data-clear="${w}"]`);
      c.hidden = !state[w]; c.setAttribute("aria-label", `${t("clear")}: ${t(w)}`);
    }
    foldLabel();
    $("swap").setAttribute("aria-label", t("swap")); $("swap").title = t("swap");

    const r = state.route && !state.route.same ? state.route : null;
    $("app").classList.toggle("routing", !!r);
    $("directory").hidden = !!r; $("route").hidden = !r;
    $("chips").replaceChildren(...["all", "lab", "class", "workshop", "research", "surau", "office", "amenity"].map(c => {
      const b = h("button", { type: "button", "aria-pressed": String(state.cat === c) }, glyph(c), h("span", {}, t(c)));
      b.onclick = () => { state.cat = c; render(); };
      return b;
    }));
    const shown = ROOMS.filter(f => state.cat === "all" || f.cat === state.cat);
    $("places").replaceChildren(...Object.keys(PLAN_OF).filter(b => shown.some(p => p.block === b)).map(b => {
      const mine = shown.filter(p => p.block === b), head = h("button", { type: "button", className: "bhead", title: t("seeFloors"), "aria-label": `${t("block")} ${b}, ${t("places", mine.length)}. ${t("seeFloors")}` },
        h("span", { className: "big" }, b), h("span", { className: "about" }, `${t("block")} ${b}`, h("small", {}, t("places", mine.length)), h("small", { className: "go" }, t("seeFloors") + " ›")), miniBlock(b));
      head.onclick = () => travel(b);
      const box = h("section", { className: "group", "aria-label": `${t("block")} ${b}` }, h("h2", {}, head));
      box.style.setProperty("--b", BLOCK_COLORS[b]);
      for (const f of FLOOR_LIST) {
        const here = mine.filter(p => p.floor === f);
        if (here.length) box.append(h("h3", {}, h("b", { "aria-hidden": "true" }, b), floorName(f)), h("ul", {}, ...here.map(p => {
          const e = h("button", { type: "button", className: "spot" }, ...card(p));
          e.onclick = () => locate(p);
          return h("li", {}, e);
        })));
      }
      return box;
    }));
    if (r) {
      const bits = [t("steps", r.steps.length)];
      if (r.outdoorMetres) bits.push(t("outdoor", round(r.outdoorMetres), Math.max(1, Math.round(r.outdoorMetres / 75))));
      $("summary").replaceChildren(bits.join(" · "), r.unverified ? h("small", {}, t("unverified")) : "");
      $("steps").replaceChildren(...r.steps.map((s, i) => {
        const b = h("button", { type: "button" }, h("span", { className: "ico", "aria-hidden": "true" }, icon(s)), h("span", {}, say(s)[0]));
        b.onclick = () => go(i);
        return h("li", {}, b);
      }));
    }
    renderStage();
  }

  combo("from"); combo("to");
  $("search").addEventListener("submit", e => e.preventDefault());
  $("swap").onclick = () => { [state.from, state.to] = [state.to, state.from]; update(); };
  $("avoid").onchange = () => update();
  document.querySelectorAll("[data-lang]").forEach(b => {
    b.onclick = () => { state.lang = b.dataset.lang; try { localStorage.lang = state.lang; } catch (e) { /* storan disekat */ } render(); };
  });
  // Pembukaan skrin penuh. Klik, Esc atau Langkau menamatkannya.
  let endOpening = null;
  function intro() {
    if (endOpening) return;
    const app = $("app"), panel = document.querySelector(".panel");
    state.view = "out"; renderStage();
    app.classList.add("opening"); $("map").classList.add("intro"); $("opening").hidden = false; panel.inert = true;
    const finish = outdoor.opening($("opening")), timer = setTimeout(() => endOpening(), 5300);
    endOpening = () => {
      clearTimeout(timer); endOpening = null;
      app.classList.remove("opening"); $("map").classList.remove("intro"); $("opening").hidden = true; panel.inert = false;
      finish();
      app.classList.add("reveal"); setTimeout(() => app.classList.remove("reveal"), 700);
    };
  }
  document.querySelector(".stage").addEventListener("click", e => { if (endOpening) { e.stopPropagation(); endOpening(); } }, true);
  addEventListener("keydown", e => { if (e.key !== "Escape") return; if (endOpening) endOpening(); else if (state.to) exit(); });
  function fromHash() {
    if (endOpening) endOpening();
    const q = new URLSearchParams(location.hash.slice(1)), get = k => PLACES.find(p => p.id === q.get(k)) || null;
    state.from = get("from"); state.to = get("to");
    update(false);
  }
  addEventListener("popstate", restore);
  addEventListener("resize", () => { barSpace(); if (state.view === "out") outdoor.refresh(); else if (state.view.includes("-")) indoor.resize(); else blocks.resize(); });
  fromHash();
  outdoor.home();
  let seen = false; // sekali bagi setiap sesi
  try { seen = !!sessionStorage.opened; sessionStorage.opened = 1; } catch (e) { /* storan disekat */ }
  if (state.route) renderStage();
  else if (!state.to && !state.from && !seen) intro();
})();
