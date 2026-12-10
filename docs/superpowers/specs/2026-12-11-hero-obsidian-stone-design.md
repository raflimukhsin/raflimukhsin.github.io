# Hero: batu obsidian berurat emas

> **Revisi (2026-12-11):** versi batu raymarched dinilai tidak menarik (gelap di atas latar
> gelap, pantulan kotak terasa murahan, urat terlalu tipis). Diganti dengan **batu dari debu
> emas**: mesin partikel planet lama dipakai lagi, bentuknya kerikil pipih yang ringkas tanpa
> cincin, dengan dua urat partikel yang lebih terang dan halo debu tipis yang dekat. Penempatan,
> baris info atas, bintang About di HP, Pause, dan reduced motion tetap seperti di bawah.

Tanggal: 2026-12-11 · Status: disetujui

## Maksud

Planet partikel di hero diganti dengan sebongkah **batu obsidian mengilap berurat emas tipis**.
Kesan yang dituju saat halaman dibuka: **kalem, tenang, elegan, tidak lebay**. Objeknya tetap
memukau karena materialnya terlihat nyata, bukan karena efek yang ramai.

Alasan tambahan: cincin planet yang melebar selalu menabrak teks hero di HP. Batu yang ringkas
menghilangkan masalah itu dari akarnya.

## Tujuan

- Objek hero baru yang terasa premium dan tenang, sewarna dengan situs (obsidian + emas).
- Tidak menabrak teks di ukuran layar mana pun.
- Ringan di HP, intro tetap mulus.
- Sekalian: bintang emas di About dan cincin di Work ikut tampil di HP.

## Bukan tujuan

- Tidak menambah library (tanpa three.js). Tetap WebGL mentah seperti sekarang.
- Tidak mengubah teks, warna, atau layout hero selain objeknya.
- Tidak mengubah bentuk sculpture emas di section lain.

## Anti-tujuan (gagal walau "jalan")

- Putaran cepat, kilau berkedip, glow tebal, ledakan partikel: semua itu lebay.
- Membuat intro lebih lama atau halaman patah-patah di HP.
- Batu terlihat seperti bola plastik hitam (material tidak terbaca sebagai batu mengilap).

## Pendekatan yang dipertimbangkan

1. **Batu obsidian berurat emas (raymarched).** Paling tenang dan premium, satu keluarga dengan
   cincin/bintang emas yang sudah pakai teknik yang sama. Lebih berat dari partikel, jadi kanvas
   hanya digambar di area sekitar batu. **Dipilih.**
2. Pita sutra emas dari partikel. Murah karena memakai mesin partikel yang ada, tapi bentuknya
   melebar (risiko tabrakan teks kembali) dan mudah terasa seperti screensaver.
3. Planet tanpa cincin. Perubahan terkecil, tapi bukan objek baru dan efek "wow"-nya paling kecil.

## Rancangan

**Bentuk** (usulanku): batu kerikil yang dipoles halus, sedikit pipih dan tidak simetris
sempurna, supaya terbaca sebagai batu, bukan bola. Dua sampai tiga urat emas tipis berkelok
melintasi permukaan, seperti kintsugi. Uratnya logam emas yang memantulkan cahaya, bukan
neon yang menyala.

**Material:** obsidian = cermin hitam dengan lapisan bening (pantulan tajam, tubuh sangat gelap
dengan sedikit warna dalam). Pencahayaan studio gelap seperti `GoldSculpture.jsx` (softbox
kiri atas, lampu strip untuk rim), agar kilapnya terbaca.

**Gerak:** berputar sangat pelan (kira-kira satu putaran per menit) dan sedikit mengayun.
Kursor atau sentuhan menggeser arah cahaya utama dengan easing, jadi pantulan mengalir pelan
di permukaan batu. Interaksi "Move your cursor to move the light" tetap berlaku dan teksnya
tetap benar.

**Intro:** batu muncul perlahan dari gelap, lalu urat emasnya menyala menyusuri panjangnya,
menggema tirai intro yang terbuka "along a gold seam". Durasi kurang lebih sama dengan reveal
sekarang (sekitar 2,6 detik). `onReady` tetap dipanggil setelah frame pertama.

**Penempatan:** tetap memakai `fitLayout` dan `data-keepout` yang ada. Batu ringkas, jadi
radiusnya bisa diambil langsung dari hasil fit tanpa bagian yang menjulur.

**Performa:**
- Kanvas WebGL hanya seukuran kotak di sekitar batu (bukan satu layar penuh), diposisikan
  dari hasil `fitLayout`.
- DPR dibatasi 2 (1,5 untuk pointer kasar/HP). Langkah raymarch dibatasi.
- Loop berhenti saat tidak terlihat, tab tersembunyi, motion di-pause, atau reduced motion
  sudah settle, sama seperti sekarang.

**Aksesibilitas dan fallback:**
- Tombol Pause motion menghentikan putaran dan ayunan. Cahaya masih boleh mengikuti kursor,
  karena gerak itu dikendalikan pengguna.
- Reduced motion: batu diam, tanpa animasi intro.
- WebGL gagal: fallback CSS berupa oval gelap dengan kilap dan satu garis emas.
- Glow radial emas di belakang objek dipertahankan, dibuat lebih lembut.

**Sekalian di HP:**
- Bintang di About tampil di bawah `lg`: lebih kecil (sekitar 128px), di antara paragraf About
  dan kartu profil, tanpa menutupi keduanya.
- Cincin di Work sudah tampil di HP (perubahan sebelumnya), cukup dicek ulang serasi dengan
  hero baru.

**Baris info di atas hero** (disetujui): sepertiga atas hero kosong, terutama di desktop.
Tambahkan satu baris kecil berwarna redup tepat di bawah menu, dengan garis tipis di atasnya:

```
──────────────────────────────────────────────────────────────────────────
Information Systems Student            Yogyakarta, Indonesia · 14:32 WIB
```

- Kiri: `profile.status`. Kanan: `profile.location` + jam lokal WIB (Asia/Jakarta) yang berjalan,
  diperbarui per menit, tanpa animasi.
- Baris status + lokasi yang sebelumnya ada di sebelah role (desktop) dan di bawah tombol (HP)
  dihapus. Sekarang hanya ada di baris atas ini, sama di HP dan desktop.
- Baris ini diberi `data-keepout` supaya batu menghindarinya.
- Tidak menambah info yang belum ada di data (nama kampus, status kerja, dan sebagainya).
- Di layar sangat sempit, kedua sisi boleh turun ke dua baris, tanpa terpotong.
- Jam ditandai `<time>` dan tidak diumumkan berulang ke pembaca layar.

## File yang tersentuh

- `src/components/ObsidianScene.jsx`: diganti isinya menjadi scene batu (nama file boleh tetap).
- `src/components/obsidianShader.js`: diganti shader raymarch batu.
- `src/components/About.jsx`: bintang tampil di HP.
- `src/components/Hero.jsx`: hanya kalau komentar atau penempatan perlu disesuaikan.

## Diserahkan ke builder

- Rumus bentuk batu dan urat (SDF, noise) serta konstanta pencahayaan, selama hasilnya sesuai
  "kalem, mengilap, urat emas tipis".
- Jumlah langkah raymarch dan ukuran kotak kanvas, selama HP tetap mulus.

## Cara cek selesai

- Desktop 1280×800 dan HP 390×844: batu tidak menyentuh teks, intro mulus, tidak ada error
  di console, lint lolos.
- Pause motion dan reduced motion bekerja.
- Bintang About terlihat di HP tanpa menutupi teks atau kartu.
