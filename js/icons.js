// Ikon jenis tempat (24 x 24, garisan) dan lukisan mini setiap blok untuk senarai di sisi.
(function () {
  const PATHS = {
    all: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
    lab: "M13 2.5L5.5 13.5H11L10 21.5L18.5 10H12.5z",
    class: "M3 4h18v11H3zM12 15v3M7.5 21L12 18L16.5 21M7 8h6M7 11h9",
    workshop: "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-8 8l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 8-8z",
    research: "M9 3h6M10 3v6L4.6 18.4A1.7 1.7 0 0 0 6.1 21h11.8a1.7 1.7 0 0 0 1.5-2.6L14 9V3M7.6 15h8.8",
    surau: "M4 13h16v8H4zM6 13C6 9 12 8 12 4C12 8 18 9 18 13M10 21v-3a2 2 0 0 1 4 0v3",
    office: "M3 8h18v12H3zM9 8V5h6v3M3 13h18M12 12v2.5",
    amenity: "M12 21.5s7-6.5 7-11.5a7 7 0 0 0-14 0c0 5 7 11.5 7 11.5zM12 12.5a2.5 2.5 0 1 0 0-5a2.5 2.5 0 0 0 0 5",
    toilet: "M6.5 6.2a1.7 1.7 0 1 0 0-3.4a1.7 1.7 0 0 0 0 3.4M4 9h5v6H8v6H5v-6H4zM12 3v18M17.5 6.2a1.7 1.7 0 1 0 0-3.4a1.7 1.7 0 0 0 0 3.4M16 9h3l2 7h-2v5h-3v-5h-2z",
    access: "M10 5.4a1.6 1.6 0 1 0 0-3.2a1.6 1.6 0 0 0 0 3.2M10 8v6h5.5l2.5 5.5h2M10 11h4.5M7.5 11.6a5.2 5.2 0 1 0 7.3 6.4",
    motion: "M3 7h7M3 12h5M3 17h7M13 5.5L21 12L13 18.5z",
    lift: "M5 3h14v18H5zM12 3v18M7.3 10l1.2-2l1.2 2M14.3 14l1.2 2l1.2-2",
  };
  window.glyph = function (name) {
    const e = svgEl("svg", { class: "glyph", viewBox: "0 0 24 24", "aria-hidden": "true" });
    svgEl("path", { d: PATHS[name] }, e);
    return e;
  };
  window.kindOf = p => (/^WC-/.test(p.id) ? "toilet" : /^OKU/.test(p.id) ? "access" : /^LIF-/.test(p.id) ? "lift" : p.cat);

  // Tapak sebenar blok (sama seperti pada peta kampus), diangkat empat aras.
  window.miniBlock = function (b) {
    const [y0, x0] = BLOCK_SHAPES[b][0][0], UP = 7, pts = [];
    const rings = BLOCK_SHAPES[b].map(r => r.map(([y, x]) => { const e = (x - x0) * 111229, s = (y0 - y) * 110574; return [(e - s) * 0.8, (e + s) * 0.42]; }));
    const e = svgEl("svg", { class: "mini", "aria-hidden": "true" });
    for (let i = 0; i < 4; i++) {
      const g = svgEl("g", { class: "tier", style: `--i:${i}` }, e);
      // Bentuk yang lebih jauh dilukis dahulu.
      [...rings].sort((p, q) => Math.max(...p.map(v => v[1])) - Math.max(...q.map(v => v[1]))).forEach(r => {
        const at = dy => "M" + r.map(p => `${p[0].toFixed(1)} ${(p[1] - i * UP + dy).toFixed(1)}`).join("L") + "Z";
        r.forEach(p => pts.push([p[0], p[1] - i * UP]));
        svgEl("path", { class: "edge", d: at(3) }, g);
        svgEl("path", { class: "roof", d: at(0) }, g);
      });
    }
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x = Math.min(...xs) - 3, y = Math.min(...ys) - 9;
    e.setAttribute("viewBox", `${x} ${y} ${Math.max(...xs) + 3 - x} ${Math.max(...ys) + 7 - y}`);
    return e;
  };
})();