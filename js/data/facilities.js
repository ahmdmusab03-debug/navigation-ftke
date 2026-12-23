// Sumber: https://ftke.utem.edu.my/en/about/facilities.html (disemak 23 Dis 2026) untuk makmal dan nombor bilik,
// dan papan direktori serta pelan kecemasan FTKE (Mei 2024) untuk tempat lain.
// Lajur: id, kod, blok, aras, nombor pintu, kategori, nama BM, nama BI, pilihan
//   aras        aras sebenar 1-4. Nombor pintu menggunakan G, 1, 2, 3: "E / 2 – 21" berada di ARAS 3.
//   pilihan     key: kunci bilik dalam plans.js jika berbeza daripada id
//               approx: ada dalam direktori tetapi tidak dilabel pada pelan; hanya aras yang diketahui
//               outside: pintunya pada pelan menghadap ke luar bangunan
//               many: beberapa bilik berkongsi nama; semak papan nama di pintu
// Nama BI tanpa padanan di laman FTKE ialah terjemahan kami.
(function () {
  const rows = [
    ["ME1", "ME1", "E", 1, "2", "lab", "Makmal Sistem Kuasa", "Power System Laboratory"],
    ["ME2", "ME2", "E", 1, "7", "lab", "Makmal Sistem Kuasa 2", "Power System Laboratory 2"],
    ["ME3", "ME3", "E", 2, "19", "lab", "Makmal Kecekapan Tenaga", "Energy Efficiency Laboratory"],
    ["ME4", "ME4", "F", 1, "27", "lab", "Makmal Sistem Perlindungan (BEKM)", "Protection System Laboratory (BEKM)"],
    ["ME5", "ME5", "F", 3, "4", "lab", "Makmal Elektrik & Elektronik 1", "Electrical & Electronics Laboratory 1"],
    ["ME6", "ME6", "F", 3, "15", "lab", "Makmal Elektrik & Elektronik 2 (Makmal PSM & Stor Komponen)", "Electrical & Electronics Laboratory 2 (FYP Lab & Component Store)"],
    ["ME7", "ME7", "D", 3, "11", "lab", "Makmal Teknologi Elektrik", "Electrical Technology Laboratory"],
    ["ME11", "ME11", "E", 3, "21", "lab", "Makmal Sistem Kawalan", "Control System Laboratory"],
    ["ME12", "ME12", "E", 2, "14", "lab", "Makmal Simulasi CIA", "CIA Simulation Laboratory"],
    ["ME13", "ME13", "E", 4, "13", "lab", "Makmal PLC & Kawalan Proses", "PLC & Process Control Laboratory"],
    ["ME14", "ME14", "F", 4, "8", "lab", "Makmal Mikropemproses", "Microprocessor Laboratory"],
    ["ME15", "ME15", "F", 4, "5", "lab", "Makmal Instrumentasi & DSP", "Instrumentation & DSP Laboratory"],
    ["ME17", "ME17", "E", 4, "18", "lab", "Makmal Robotik & Automasi", "Robotics & Automation Laboratory"],
    ["ME18", "ME18", "E", 1, "15", "lab", "Makmal Pneumatik & Hidraulik", "Pneumatics & Hydraulics Laboratory"],
    ["ME19", "ME19", "E", 1, "20", "lab", "Makmal Elektronik Kuasa", "Power Electronics Laboratory"],
    ["ME20", "ME20", "E", 3, "7", "lab", "Makmal Simulasi Elektronik Kuasa", "Power Electronics Simulation Laboratory"],
    ["ME21", "ME21", "E", 3, "2", "lab", "Makmal Aplikasi Elektronik Kuasa", "Power Electronics Application Laboratory"],
    ["ME22", "ME22", "F", 1, "14", "lab", "Makmal Mesin Elektrik 1", "Electrical Machines Laboratory 1"],
    ["ME23", "ME23", "F", 1, "11", "lab", "Makmal Mesin Elektrik 2", "Electrical Machines Laboratory 2"],
    ["BE25", "BE25", "F", 1, "4", "workshop", "Bengkel Kuasa Industri", "Industrial Power Workshop"],
    ["ME29", "ME29", "F", 4, "2", "lab", "Makmal Sistem Mekatronik (BEKM)", "Mechatronic System Laboratory (BEKM)"],
    ["ME9-A", "ME9", "F", 1, "22 (A)", "workshop", "Bengkel Mekatronik (BEKM)", "Mechatronics Workshop (BEKM)"],
    ["BE26", "BE26", "F", 1, "6 (B)", "workshop", "Bengkel Diploma", "Diploma Workshop"],
    ["ME9-D", "ME9", "F", 1, "22 (D)", "research", "Makmal Penyelidikan Teknologi Dalam Air", "Underwater Technology Research Lab"],
    ["ME10", "ME10", "F", 1, "18", "research", "Makmal Penyelidikan Kejuruteraan Voltan Tinggi", "High Voltage Engineering Research Laboratory", { many: true }],
    ["ME24", "ME24", "F", 1, "30", "research", "Makmal Penyelidikan Pemprosesan Isyarat Digit Termaju", "Advanced Digital Signal Processing Research Lab"],
    ["ME16", "ME16", "E", 3, "16", "research", "Makmal Penyelidikan Kawalan Gerakan", "Motion Control Research Lab"],
    ["ME27", "ME27", "F", 1, "6 (A)", "research", "Makmal Penyelidikan Robotik & Automasi Industri (CERIA)", "Robotics and Industrial Automation Research Lab (CERIA)"],
    ["MP2", "MP2", "E", 2, "3", "research", "Makmal Penyelidikan Pemacu Kenderaan Elektrik", "Electric Vehicle Drives Research Lab"],
    ["MPSM", "MPSM", "E", 2, "5", "research", "Makmal Penyelidikan Elektronik Kuasa & Pemacu", "Power Electronic and Drives Research Lab"],
    ["MP3", "MP3", "E", 4, "2", "research", "Makmal Penyelidikan Tenaga & Sistem Kuasa", "Energy and Power System Research Lab"],
    ["PV", null, "D", 1, "11", "research", "Makmal Penyelidikan Sistem PV Solar dan Grid Pintar", "Solar PV System and Smart Grid Laboratory"],
    ["EMD", null, "D", 1, "11", "research", "Makmal Penyelidikan Rekabentuk Mesin Elektrik", "Electrical Machine Design Research Lab"],
    ["REAT", "REAT", "F", 3, null, "research", "Makmal Penyelidikan Kejuruteraan Pemulihan dan Teknologi Bantuan", "Rehabilitation Engineering and Assistive Technology Research Lab", { many: true }],

    // Nombor 1 dan 2 ikut papan direktori; laman web FTKE menyatakan sebaliknya.
    ["BPS1", "BPS1", "E", 2, "4", "class", "Bilik Pasca Siswazah 1", "Postgraduate Room 1"],
    ["BPS2", "BPS2", "D", 3, "10", "class", "Bilik Pasca Siswazah 2", "Postgraduate Room 2"],
    ["BK1", "BK1", "B", 1, null, "class", "Bilik Kuliah 1", "Lecture Room 1"],
    ["BK2", "BK2", "A", 1, null, "class", "Bilik Kuliah 2", "Lecture Room 2"],
    ["BK3", "BK3", "E", 1, null, "class", "Bilik Kuliah 3", "Lecture Room 3"],
    ["BK4", "BK4", "E", 2, null, "class", "Bilik Kuliah 4", "Lecture Room 4"],
    ["BK5", "BK5", "E", 3, null, "class", "Bilik Kuliah 5", "Lecture Room 5"],
    ["BK6", "BK6", "E", 4, null, "class", "Bilik Kuliah 6", "Lecture Room 6"],
    ["BK9", "BK9", "E", 2, null, "class", "Bilik Kuliah 9", "Lecture Room 9"],
    ["BK10", "BK10", "E", 2, null, "class", "Bilik Kuliah 10", "Lecture Room 10"],
    ["BK11", "BK11", "E", 3, null, "class", "Bilik Kuliah 11", "Lecture Room 11"],
    ["BK12", "BK12", "E", 3, null, "class", "Bilik Kuliah 12", "Lecture Room 12"],
    ["BK13", "BK13", "E", 4, null, "class", "Bilik Kuliah 13", "Lecture Room 13"],
    ["BK14", "BK14", "E", 4, null, "class", "Bilik Kuliah 14", "Lecture Room 14"],
    ["BK15", "BK15", "F", 3, null, "class", "Bilik Kuliah 15", "Lecture Room 15"],
    ["BK16", "BK16", "F", 3, null, "class", "Bilik Kuliah 16", "Lecture Room 16"],
    ["BT6", "BT6", "E", 3, null, "class", "Bilik Tutorial 6", "Tutorial Room 6"],
    ["BT7", "BT7", "E", 4, null, "class", "Bilik Tutorial 7", "Tutorial Room 7"],
    // Belum dimasukkan, tempat sebenar belum diketahui: ["BTM", null, "C", 4, null, "class", "Bilik Tutorial Math", "Maths Tutorial Room", { approx: true }],
    ["BSS", null, "A", 2, null, "class", "Bilik Seminar Staf", "Staff Seminar Room"],
    ["BSP", null, "A", 3, null, "class", "Bilik Seminar Pelajar", "Student Seminar Room"],
    ["BB1", null, "B", 2, null, "class", "Bilik Bincang 1", "Discussion Room 1"],
    ["BB2", null, "B", 3, null, "class", "Bilik Bincang 2", "Discussion Room 2"],
    ["BBT", null, "F", 2, null, "class", "Bilik Bincang Teknikal", "Technical Discussion Room"],
    ["CIA", null, "D", 2, null, "workshop", "Bengkel CIA & Mekatronik", "CIA & Mechatronics Workshop"],

    ["SPL", null, "E", 1, null, "surau", "Surau Pelajar Lelaki", "Male Students' Prayer Room"],
    ["SPW", null, "E", 2, null, "surau", "Surau Pelajar Wanita", "Female Students' Prayer Room"],
    ["SSL", null, "C", 4, null, "surau", "Surau Staf Lelaki", "Male Staff Prayer Room"],
    // Belum dimasukkan, tempat sebenar belum diketahui: ["SSW", null, "A", 2, null, "surau", "Surau Staf Wanita", "Female Staff Prayer Room", { approx: true }],

    ["AKAD", null, "C", 1, null, "office", "Bahagian Pentadbiran (Unit Akademik)", "Academic Administration Unit"],
    ["ADMIN", null, "C", 2, null, "office", "Bahagian Pentadbiran", "Administration Office"],
    ["DEKAN", null, "C", 2, null, "office", "Bilik Dekan", "Dean's Office"],
    ["TD", null, "C", 2, null, "office", "Bilik Timbalan Dekan (Akademik, Penyelidikan)", "Deputy Deans' Offices (Academic, Research)", { many: true }],
    ["KJ", null, "C", 2, null, "office", "Bilik Ketua Jabatan", "Heads of Department Offices", { many: true }],
    ["LI", null, "B", 1, null, "office", "Bilik LI", "LI Room"],
    ["MESY", null, "C", 3, null, "office", "Bilik Mesyuarat", "Meeting Room"],
    ["BELM", null, "C", 3, null, "office", "Bilik Fail/Skrip BELM", "BELM File & Script Room"],
    ["BELG", null, "C", 3, null, "office", "Bilik Fail/Skrip BELG", "BELG File & Script Room"],
    ["DIP", null, "C", 3, null, "office", "Bilik Fail/Skrip Diploma", "Diploma File & Script Room"],
    ["ISO", null, "C", 3, null, "office", "Bilik ISO", "ISO Room"],

    ["LOBI", null, "C", 1, null, "amenity", "Lobi", "Lobby"],
    ["PETI", null, "C", 1, null, "amenity", "Bilik Peti Surat", "Mail Room"],
    ["PS", null, "C", 4, null, "amenity", "Pusat Sumber", "Resource Centre"],
    ["PAP", null, "D", 2, null, "amenity", "Pusat Aktiviti Pelajar", "Student Activity Centre"],
    ["XINYI", null, "D", 2, null, "amenity", "Ruang Serbaguna Xinyi-UTeM", "Xinyi-UTeM Multipurpose Space"],
    ["CLEAR", null, "E", 1, null, "amenity", "Clear Room", "Clear Room"],
    ["KOMP", null, "E", 1, null, "amenity", "Bilik Kompresor", "Compressor Room", { outside: true }],
    ["LIF-C", null, "C", 1, null, "amenity", "Lif Blok C", "Block C Lift", { key: "L1" }],
    ["LIF-D", null, "D", 1, null, "amenity", "Lif Blok D", "Block D Lift", { key: "L1" }],
    ["OKU", null, "D", 1, null, "amenity", "Tandas OKU Blok D", "Block D Accessible Toilet"],
    ["OKU-F", null, "F", 1, null, "amenity", "Tandas OKU Blok F", "Block F Accessible Toilet"],
  ];
  // Tandas lelaki dan wanita bersebelahan, jadi setiap lokasi ialah satu tempat.
  for (const b of "ABCDF") for (const f of b === "F" ? [1, 3] : [1, 2, 3, 4])
    rows.push([`WC-${b}${f}`, null, b, f, null, "amenity", `Tandas Blok ${b}, Aras ${f}`, `Block ${b} Toilets, Level ${f}`, { key: "WC" + b }]);

  const DOOR = ["", "G", "1", "2", "3"];
  window.PLAN_OF = { A: "ABC", B: "ABC", C: "ABC", D: "DE", E: "DE", F: "F" };
  window.FACILITIES = rows.map(([id, code, block, floor, room, cat, bm, en, o = {}]) => ({
    id, code, block, floor: String(floor), door: DOOR[floor], room, cat, bm, en, approx: !!o.approx, outside: !!o.outside, many: !!o.many,
    roomKey: o.key || id,
    planId: `${PLAN_OF[block]}-${floor}`,
    label: room ? `${block} / ${DOOR[floor]} – ${room}` : "",
  }));
})();
