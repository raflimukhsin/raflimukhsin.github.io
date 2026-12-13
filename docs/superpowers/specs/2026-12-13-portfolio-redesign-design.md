# Rombak portofolio: monopo gelap + kartu misterius

Tanggal: 2026-12-13 · Status: disetujui lewat mockup FigCraft

Mockup acuan: `D:\dev\figcraft-agent\portfolio-redesign.figcraft` (kolom tengah, frame
`1 · Hero` sampai `6 · Contact + Footer`, plus `0 · Intro (loading)` dan komponen `Card / Back`).
Frame yang diberi label "not chosen" bukan acuan.

## Maksud

Seluruh halaman dirombak ke gaya **monopo versi gelap** (galeri editorial: latar hitam, huruf
raksasa yang tipis, label kecil berhuruf kapital berjarak, banyak ruang kosong, tombol kapsul,
gerakan lambat yang meluncur), sambil **mempertahankan elemen unik situs lama**: tumpukan kartu
project tertelungkup, kartu profil yang dibalik, intro garis emas, pita emas, pita skill, coretan
emas, teks About yang menyala saat di-scroll. Alur scroll meniru rasa halois.id: satu fokus per
layar, elemen masuk pelan, scroll berinersia.

Pemilik berekspektasi tinggi: hasil kode harus **lebih bagus dari situs lama dari segi apa pun**
(tampilan, gerakan, kecepatan, HP, aksesibilitas).

## Tujuan

- Tampilan desktop sama dengan mockup; versi HP disusun ulang khusus, bukan sekadar dikecilkan.
- Hero memakai **cahaya cair** (emas, merah tua, hijau) yang bergerak pelan, foto pemilik versi
  cut-out yang sudah di-grade, bintang emas, dan orbit.
- Scroll halus berinersia dan animasi masuk yang lambat di setiap bagian.
- Teks tentang pemilik profesional dan minim istilah teknis.
- Kecepatan minimal sama dengan situs lama (diukur Lighthouse sebelum dan sesudah).

## Bukan tujuan

- Tidak menambah halaman baru atau CMS. Semua isi tetap di `src/data/profile.js`.
- Tidak mengubah cara deploy (GitHub Pages lewat `.github/workflows/deploy.yml`).
- Tidak memakai three.js. WebGL tetap mentah seperti sekarang.

## Anti-tujuan (gagal walau "jalan")

- Lebih lambat atau patah-patah dari situs lama, terutama di HP.
- Gerakan yang ramai atau berkedip: semua gerak harus lambat dan tenang.
- Teks penuh istilah teknis ("Two-Phase Locking", "back end", "MySQL") di kalimat.
- Kehilangan fitur aksesibilitas yang sudah ada (tombol jeda animasi, keyboard, reduced motion,
  kontras, skip link, dialog project yang bisa ditutup dengan Escape).

## Pendekatan yang dipertimbangkan

**Cahaya cair**
1. *CSS: beberapa gradien radial ber-blur yang digeser pelan.* Paling ringan, tapi gerakannya
   terasa seperti gumpalan yang bergeser, bukan cairan.
2. *WebGL: satu shader layar penuh (domain-warped noise) yang mencampur tiga warna di atas hitam.*
   Benar-benar terlihat seperti cairan, satu quad, murah di GPU, bisa sedikit mengikuti kursor.
   **Dipilih.** Fallback ke pendekatan 1 kalau WebGL tidak tersedia; frame diam saat jeda atau
   reduced motion.

**Scroll halus**
1. *CSS `scroll-behavior: smooth` saja.* Hanya menghaluskan lompatan anchor, tidak ada inersia.
2. *Lenis (pustaka kecil, ~4 KB gzip).* Inersia seperti halois.id, anchor link tetap jalan.
   **Dipilih.** Dimatikan saat reduced motion.
3. *GSAP ScrollSmoother.* Lebih berat dan berlisensi; tidak perlu.

**Patung emas 3D (`GoldSculpture`)**
Dipertahankan di dua tempat saja: bintang emas besar di Hero, planet hitam di pita emas. Cincin
di Works, bintang di About, dan bintang Contact (HP) dihapus, sesuai mockup.

## Desain per bagian

Semua bagian: lebar isi maksimal 1280 px dengan margin 80 px di desktop. Label bagian berupa garis
tipis + "(01)  SELECTED WORK" dalam huruf kecil kapital berjarak; judul bagian raksasa, tipis.

### Tipografi dan warna
- **Plus Jakarta Sans** (200–800) untuk semua teks; judul raksasa pakai weight 200–300.
- **Instrument Serif italic** hanya untuk aksen kecil (mis. satu kata, label kartu).
- Warna tetap: obsidian `#07070a` (latar diganti hitam `#000` di bagian monopo), bone `#ece7dd`,
  ash `#9a958c`, gold `#e7b865`, oxblood `#5a1418`, green `#12382c`. Emas satu-satunya aksen UI.
- Sudut: kartu dan gambar tajam (0); tombol kapsul penuh.
- Easing: `cubic-bezier(0.19, 1, 0.22, 1)`, durasi 0.8–1.25 s.

### 0 · Intro
Tetap: "Welcome" + nama, lalu garis emas membelah dan dua bagian layar terbuka. Teks diganti ke
Plus Jakarta Sans tipis; nama berwarna emas.

### Nav
Nama kiri, WORK / ABOUT / CONTACT kanan, huruf 12 px kapital berjarak. Latar transparan di atas
Hero, hitam tembus pandang ber-blur setelah di-scroll. Menu HP layar penuh tetap.

### 1 · Hero
- Latar: shader cahaya cair layar penuh.
- Kiri: foto cut-out ter-grade (hitam ke krem, butiran halus, tepi emas, bawah memudar),
  hampir setinggi layar, muncul dari bawah. Cahaya emas samar di belakangnya. Tiga coretan emas
  kecil di samping kepala.
- Kanan atas: "Fullstack developer building websites and web applications." (besar, tipis),
  label "INFORMATION SYSTEMS, UNIVERSITAS AHMAD DAHLAN · YOGYAKARTA", intro kecil
  "From the screens people use to the system that runs behind them."
- Kanan bawah: nama raksasa "Rafli Mukhsin"; huruf "R" terselip di belakang lengan foto.
- Tombol: "See my work" (kapsul putih) dan "Email me →" (kapsul garis).
- Ornamen: bintang emas besar (GoldSculpture star) di dalam tiga orbit tipis, orbit miring di
  belakang nama, bintang kecil dan titik debu emas.
- Tombol "Pause motion" tetap ada (kecil, di bawah).
- HP: foto di atas (lebar penuh, bawah memudar), lalu nama, kalimat, tombol. Orbit dikecilkan.

### 2 · Works
- Label "(01) SELECTED WORK" + "3 PROJECTS"; judul "Selected work".
- Tumpukan kartu tertelungkup (punggung: cincin emas, planet, inisial MR), klik untuk mengipas
  dan membalik; kartu terbuka: screenshot memudar ke badan kartu, meta emas
  (tahun · peran), judul tipis, ringkasan awam, label stack kecil, kapsul "View project →".
- Kartu bersudut tajam dengan bayangan garis emas bergeser (TiltCard).
- Dialog detail project tetap.

### 3 · Pita emas
Bidang emas penuh lebar layar. Label "(02) NEXT PROJECT", judul "Have a project in mind?",
kalimat "I build websites and web applications, from the first screen to a working product.",
kapsul hitam "Start a conversation →" (mailto). Ukiran orbit + planet hitam (GoldSculpture).
Daftar "What I can build" dihapus.

### 4 · Pita skill
Nama skill besar, tipis, selang-seling putih penuh dan garis tepi emas, mengalir pelan; berhenti
saat jeda/hover. Bukan huruf kapital.

### 5 · About
- Label "(03) ABOUT". Paragraf besar yang menyala kata demi kata saat di-scroll; coretan emas di
  bawah "Universitas Ahmad Dahlan".
- Baris info: STUDY "Information Systems, UAD" · WORK "Websites & web apps" ·
  MAIN TOOLS "Laravel · React".
- Kanan: kartu profil. Depan: gambar garis emas. Belakang: foto asli berwarna (dengan dinding
  batu) + nama, peran, skill. Tombol "Reveal my photo".

### 6 · Contact + Footer
"Let's talk" raksasa, email besar dengan coretan emas, kapsul "Copy email", daftar WhatsApp /
GitHub / Instagram dengan handle dan panah. Cahaya cair naik dari bawah (versi CSS statis yang
bergerak pelan). Footer: "© {tahun} M. Rafli Mukhsin" dan "BACK TO TOP ↑".

## Isi teks (final)

- Hero: "Fullstack developer building websites and web applications."
- Intro hero: "From the screens people use to the system that runs behind them."
- About: "I am a third-semester Information Systems student at Universitas Ahmad Dahlan in
  Yogyakarta. I build websites and web applications, both the part people see and the system that
  runs behind it. In 2026 I led the team that built BoundTech HRIS, a hiring system that keeps
  registrations accurate even when many people sign up at the same moment. Outside class, I served
  on the core committee of CREATE-IN 6.0, the competition held by the Information Systems student
  association at UAD."
- Pita emas: lihat di atas.
- Ringkasan project ditulis ulang tanpa istilah teknis; BoundTech: "A hiring system that keeps
  sign-ups accurate when many people register for the same 20 seats at once."
- Perbaiki karakter rusak "Â·" di `index.html` dan `profile.js`.

## Aset

- `public/profile/rafli-hero.webp`: cut-out ter-grade (dibuat dari foto asli dengan rembg di
  `D:\dev\rembg`, skrip `grade.py`).
- `public/profile/rafli.webp`: foto asli berwarna untuk sisi belakang kartu profil.
- Foto tidak lagi diambil dari situs GitHub Pages lama.

## Gerak dan aksesibilitas

- Lenis untuk scroll; anchor link (`#work` dll.) dan skip link tetap jalan.
- Bagian masuk saat terlihat: judul naik dari mask, garis tipis menggambar, elemen bertahap.
- Satu tombol jeda menghentikan semua animasi berulang (cahaya cair, pita skill, patung emas).
- `prefers-reduced-motion`: tanpa Lenis, tanpa animasi masuk, cahaya cair diam.
- Kontras teks kecil minimal 4.5:1 di atas hitam.

## Verifikasi

- `npm run lint` dan `npm run build` lolos.
- Lighthouse (mobile) situs lama diukur dulu sebagai patokan; hasil baru tidak boleh lebih rendah
  untuk Performance, Accessibility, Best Practices.
- Dicek di browser pada 1440×900 dan 390×844, dibandingkan dengan mockup; screenshot dikirim ke
  pemilik.

## Diserahkan ke pembangun

Angka spacing dan ukuran huruf per breakpoint, detail shader, layout HP tiap bagian (mengikuti
aturan di atas), dan urutan animasi masuk.
