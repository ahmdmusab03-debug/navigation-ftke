// Mercu tanda kampus. Lokasi dan nod pintu datang daripada campus-osm.js.
// Lajur: id bangunan OSM, nama BM, nama BI
(function () {
  const rows = [
    [546522580, "Perpustakaan Laman Hikmah", "Laman Hikmah Library"],
    [546522582, "Masjid Sayyidina Abu Bakar", "Sayyidina Abu Bakar Mosque"],
    [721144011, "Kafeteria Pelajar 1", "Student Cafeteria 1"],
    [546522581, "Kafeteria Pelajar 2", "Student Cafeteria 2"],
    [546522576, "Kafeteria Pelajar 3", "Student Cafeteria 3"],
    [721156797, "Kafeteria Satria", "Satria Cafeteria"],
    [721144024, "Canselori", "Chancellery"],
    [546522584, "Dewan Canselor", "Chancellor Hall"],
    [1450742140, "Kompleks Dewan Kuliah", "Lecture Hall Complex"],
    [721143999, "Pusat Persatuan Pelajar", "Student Centre"],
    [721144001, "Pusat Kesihatan Universiti", "University Health Centre"],
    [721144010, "Bangunan HEPA", "Student Affairs (HEPA) Building"],
    [1546033898, "Pejabat Bendahari", "Bursar's Office"],
    [721144027, "Fakulti Elektronik & Komputer", "Faculty of Electronics & Computer Engineering"],
    [721144003, "Fakulti Teknologi Maklumat & Komunikasi", "Faculty of ICT"],
    [1450742448, "Fakulti Teknologi Kejuruteraan Mekanikal", "Faculty of Mechanical Technology & Engineering"],
    [1450742535, "Fakulti Industri & Pembuatan", "Faculty of Industrial & Manufacturing Engineering"],
    [721144012, "Sekolah Bahasa Global", "School of Global Languages"],
    [721120655, "Pusat Sukan", "Sports Centre"],
    [721976296, "Stadium", "Stadium"],
    [721156794, "Asrama Tuah", "Tuah Hostel"],
    [721156793, "Asrama Jebat", "Jebat Hostel"],
    [721156790, "Asrama Kasturi", "Kasturi Hostel"],
    [721156792, "Asrama Lekir", "Lekir Hostel"],
    [721156791, "Asrama Lekiu", "Lekiu Hostel"],
    [721144008, "Asrama Blok A", "Hostel Block A"],
    [721976306, "Asrama Blok B1", "Hostel Block B1"],
    [721976307, "Asrama Blok B2", "Hostel Block B2"],
    [1450744896, "Pejabat Keselamatan", "Security Office"],
  ];
  const byId = Object.fromEntries(CAMPUS_OSM.buildings.map(b => [b.id, b]));
  window.LANDMARKS = rows.map(([osm, bm, en]) => ({
    id: "L" + osm, osm, bm, en, node: byId[osm].node, ring: byId[osm].ring,
  }));
  window.FTKE_BUILDINGS = [721976297, 721976298];
  // Nod laluan yang melintas di antara dua bangunan FTKE; pintu Blok F yang sebenar belum diketahui.
  window.FTKE_ARRIVAL_NODE = 844;
  // Bentuk blok, dalam meter (timur, utara) dari 2.3148, 102.32. Garis luar OSM terlalu kasar, jadi ia dilukis
  // semula berpandukan Google Maps dan pelan FTKE. Blok F ada dua bangunan: bar selatan dan bentuk U di utara.
  const at = pts => pts.map(([x, y]) => [2.3148 + y / 110574, 102.32 + x / 111229]);
  window.BLOCK_SHAPES = {
    A: [at([[13.5, -27.3], [23.1, -27.3], [23.1, -32.4], [27.2, -32.6], [26.5, -61.8], [10.7, -61.8], [11.2, -32.6], [13.5, -32.6]])],
    B: [at([[-42.9, -78.6], [-37.8, -78.6], [-37.8, -76.3], [-4, -76], [-4, -91], [-16.7, -91.2], [-16.7, -89.6], [-42.9, -90.5]])],
    C: [at([[10.7, -61.8], [26.5, -61.8], [25.9, -76.7], [22.6, -76.7], [22.6, -83.2], [14.8, -90.5], [-4, -91], [-4, -76], [6.1, -75.8], [9.8, -72.6], [9.8, -67.5], [10.7, -67.5]])],
    D: [at([[-29.8, -15.8], [-7.5, -16.3], [-7.5, -66.4], [-29.8, -66.4]])],
    E: [at([[-54.8, 2.1], [42.9, 2.3], [43.1, -17.2], [-7.5, -17.2], [-7.5, -16.3], [-29.8, -15.8], [-54.8, -15.6]])],
    F: [at([[-56.3, 46.4], [-51, 46.2], [-28, 45.2], [-28, 45.9], [-13.3, 45.5], [-13.6, 38.1], [-11, 38.1], [-10.6, 48.5], [9.4, 47.8], [9.4, 49.6], [12.9, 49.6], [12.9, 46.4], [26.9, 45.7], [26.9, 45], [47.1, 44.1], [46.4, 29.4], [26.4, 30.1], [26.4, 28], [-28.3, 29.1], [-28.3, 29.8], [-52.6, 30.3], [-52.6, 31.7], [-57, 31.9]]),
      at([[-51.5, 78.1], [-31.5, 77.4], [-31.3, 84.8], [26.9, 84.3], [26.6, 77.6], [44.8, 77.2], [43.7, 48.7], [24.8, 49.4], [25.5, 68.4], [-30.1, 68.9], [-30.6, 49.1], [-51.9, 49.8]])],
  };
  // Halaman antara blok. Laluan B-C-A-jalan barat ada pada pelan kecemasan; sambungan ke Blok D (yD) tidak dilukis di situ.
  window.YARD = {
    nodes: Object.fromEntries(Object.entries({ yA: [7, -58], yB: [-18, -72], yC: [3, -71], yD: [-4, -69.5] }).map(([id, p]) => [id, at([p])[0]])),
    edges: [["yA", "yC"], ["yB", "yC"], ["yB", "o821"], ["yD", "yC"]],
    unverified: ["yD"],
  };
})();