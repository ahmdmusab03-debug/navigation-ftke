# Cari Bilik FTKE UTeM

Website navigasi ke makmal, bilik kuliah, pejabat, surau dan kemudahan FTKE, dari kampus hingga ke pintu bilik.
Klik dua kali `index.html` untuk buka. Tiada pemasangan diperlukan.

## Status data

| Bahagian | Status |
|---|---|
| Blok A, B, C, D, E, F (Aras 1-4) | Dilukis semula daripada pelan rasmi FTKE, Mei 2024 |
| Nama, kod dan nombor bilik | Papan direktori dan laman Facilities FTKE |
| Bentuk Blok A-F di peta kampus | Dilukis semula berpandukan Google Maps dan pelan FTKE; anggaran, bukan ukuran |
| Bangunan dan laluan kampus | OpenStreetMap (lesen ODbL); boleh jadi tidak lengkap |

## Aras dan nombor pintu

| Pada pintu | Aras |
|---|---|
| G | Aras 1 |
| 1 | Aras 2 |
| 2 | Aras 3 |
| 3 | Aras 4 |

Contoh: `E / 2 – 21` ialah Blok E, **Aras 3**, Bilik 21.

## Perlu disahkan di lokasi

- **Bilik Pasca Siswazah 1 dan 2:** laman web dan papan tanda bercanggah. Website ikut papan tanda (1 di Blok E Aras 2, 2 di Blok D Aras 3).
- **Laluan antara Blok D dan Blok C:** tidak dilukis pada pelan.
- **Pintu masuk:** pelan menunjukkan laluan kecemasan, bukan semestinya pintu harian.
- **Surau Staf Wanita (Blok A, Aras 2) dan Bilik Tutorial Math (Blok C, Aras 4):** ada dalam direktori tetapi tidak dilabel pada pelan, jadi belum dimasukkan ke website.
- **Bilik Kompresor:** pintunya menghadap ke luar pada pelan; laluan luar ke situ belum disahkan.
- **Ruang di sebelah Bengkel Diploma (Blok F Aras 1):** tiada label. Pelan menunjukkan makmal CERIA dimasuki melalui ruang ini.
- **Lif Blok D:** pelan Aras 1 melukisnya di tempat yang sedikit berbeza daripada Aras 2 dan 3.

## Ubah pelan

Ubah koordinat bilik, pintu dan koridor dalam `js/data/plans.js`. Buka `tests/check.html` selepas setiap perubahan. Semua baris mesti LULUS.

Jangan masukkan foto asal pelan ke website awam. Foto itu ada tandatangan dan nama kakitangan.

## Fail utama

| Fail | Isi |
|---|---|
| `js/data/facilities.js` | Senarai tempat |
| `js/data/plans.js` | Bilik, pintu, koridor, tangga dan lif |
| `js/data/campus.js` | Bentuk blok dan laluan antara blok |
| `js/map-blocks.js` | Paparan blok terpisah |
| `js/map-indoor.js` | Pelan 2D |
| `js/icons.js` | Ikon jenis tempat dan lukisan mini blok |
| `images/logo-ftke.png` | Logo FTKE dari ftke.utem.edu.my; hak milik UTeM |
| `js/router.js` | Pengiraan laluan |

## Masukkan gambar langkah

Simpan gambar dalam `images/`, kemudian tambah satu baris dalam `js/data/photos.js`:

```js
"room:ME11": "images/me11.jpg",
```

## Pautan terus

Pautan seperti `index.html#from=L546522580&to=ME11` membuka laluan yang sudah siap dipilih.

## Hoskan

Muat naik semua fail ke GitHub Pages atau mana-mana hos statik.
Untuk ujian tempatan melalui http, jalankan `tests/serve.ps1` dari folder projek.