# A Sky for Syifaa

Source code dari website live:
https://a-sky-for-syifaa.premiumportal025.chatgpt.site

## Menjalankan di VS Code (Windows)
1. Ekstrak ZIP.
2. Buka VS Code > File > Open Folder > A_Sky_For_Syifaa.
3. Buka index.html atau show.js untuk melihat dan mengedit source code.
4. Klik dua kali index.html melalui File Explorer untuk melihat animasi di browser.
   Tidak perlu Python, Node.js, npm atau koneksi internet untuk versi lokal.

Alternatif: instal ekstensi Live Server (Ritwick Dey) di VS Code,
klik kanan index.html > Open with Live Server. Simpan perubahan
dengan Ctrl+S; browser akan memuat ulang halaman.

## Struktur
- index.html: layout fullscreen, gaya, judul halaman, tombol putar ulang.
- show.js: Canvas 2D, kota, air, partikel kembang api, timeline 20 detik,
  pembentukan tulisan finale dan fungsi replay.
- .vscode/extensions.json: rekomendasi ekstensi Live Server (opsional).

## Mengubah animasi
- Warna: objek C di show.js.
- Jadwal dan ukuran fireworks: array schedule.
- Tulisan finale: array lines dalam makeText(). Ubah kedua variasi
  layout (layar lebar dan layar portrait), dan judul serta aria-label
  di index.html.
- Timing finale: drawTitle(t).
- Durasi: batas 20 dalam run(now); jika diubah, sesuaikan juga jadwal
  peluncuran dan timing finale.

Website lokal otomatis mulai saat dibuka dan tombol Putar lagi tampil
setelah 20 detik. Versi ini tidak memiliki audio, panel coding, atau
kebutuhan library eksternal. Perubahan lokal tidak otomatis mengubah
website live; perlu deploy ulang jika ingin membagikan versi baru.
