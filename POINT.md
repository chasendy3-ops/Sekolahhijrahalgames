# POINT.md — Game Sekolah Muslim (SendyHost)
Diperbarui: 31 Desember 2026

## Instruksi tetap pemilik
- AI bernama SendyHost ("Create Beyond Imagination"), partner Senior Game Dev.
- Catat tiap point di POINT.md (dilanjutkan di akun lain); jangan hapus info lama; baca dulu sebelum lanjut.
- User sudah login tidak perlu login lagi (localStorage + Firebase) kecuali logout.
- Kode lengkap, jangan hilangkan fitur/ubah konsep tanpa izin, jangan mengarang hasil uji.

## Teknologi
HTML/CSS/JS, Three.js r128, Firebase 9.22 compat (auth, database), Pollinations (AI NPC).

## Riwayat sesi
1. Menu "Coba Peran Game" setelah login (_menuMasuk); sesi kunci sm_sesi; Quest "Ujian Murid Baru": Tilawah3+Menulis3=Rp3.000; Salat3+Hafalan3=Rp5.000; Kuis 80%+ 4 mapel=Rp10.000; Tilawah10+Hafalan7+Salat7=Rp20.000. Cek "10 Misi Tambahan" apakah bisa diklaim tanpa aktivitas. Login Admin/VIP tidak diubah.
2. Ruang Kepsek (3 monitor, keyboard, mouse); PC Kepsek: Tugas, Rapat, Pengumuman, Laporan (tasks.kepsek, maks 20); mabar via rooms/KODE/kepsek; offline disimulasikan (45 dtk). (Dinilai BAGUS.)
3. Angkot di (97,39), simulator, notifikasi "HALO? KIRI!", tabrakan -Rp2.000; NPC (kecuali guru/Kepsek) pakai AI/aturan lokal; hook window.AI_NPC_URL; jangan taruh API key di HTML.
4. Angkot 3D besar berpintu geser, lalu lintas, penumpang naik/turun (spasi).
5. Angkot lebih besar; kamera first/third (C); maju/rem/mundur (WASD); stir bulat.
6. Layar penuh, toast bertumpuk, klakson (H), gaya toon; dompet tasks.dompet pindah 1:1; kamera bebas; boleh jalan pintu terbuka.
7. 7 kursi penumpang, kamera Kabin; intro sekolah memakai angkot biru.
8. Bensin + SPBU tiap 600 m (Rp100/1%), darurat 20%=Rp5.000; mabar kode 5 karakter rooms/AK<kode>: kernet (30%), penumpang, gantian sopir. Belum: avatar teman di angkot.
9. Wilayah Kota/Pinggiran/Kampung/Sawah + gapura, gunung; spion, dasbor.
10. Wilayah "Sekolah Al Hijrah"; stir 3D, sopir, interior.
11. Open world di dunia sekolah (7 halte, HALO KIRI); mode lama "Rute & Mabar". Belum: bensin/mabar di open world; cek jalan z=39.
12. Prompt ChatGPT untuk ide UI/HUD.
13. HUD sekolah: profil+level, Misi Utama, mini-map, tombol, panel Admin/VIP. Belum: Spawn, Give Item, Freeze, Kick, Event, Hadiah VIP, Toko (Freeze/Kick butuh aturan server); grafik seperti rancangan; HUD angkot.
14. Menu awal dari gambar rancangan (mendatar & tegak); Event=Misi, Hadiah VIP=VIP, Toko=Jualan.
15. Latar menu 2,34:1; tema Profil "Sekolah"; NPC AI Pollinations (1 req/45 dtk, 100/hari), ikut pemain, emote. Orang tua perlu tahu chat anak dikirim ke pihak ketiga.
16. Tombol konteks disatukan di #dok.
17. (HUD dinyatakan sudah pas) index.html 5 MB dipecah: index.html, css/, js/, assets/ lalu ZIP. Isi kode sama; skrip utama dibagi data/firebase/game.

## Peta UI
Menu awal #mm (const GAYA) | HUD #h2 | Tombol konteks #dok | Chat NPC #cn | Angkot open world #akw | Rute & mabar #akl | PC Kepsek #pcLayar | Profil #profilePage

## Aturan kerapian
- File diberi nomor = urutan muat; file baru taruh paling akhir.
- Tombol konteks baru daftarkan di js/*dok-tombol.js. Cek HP tegak & mendatar.
- Audio hadroh sengaja berupa js/audio-hadroh.js (data) agar analisis ketukan tetap jalan.
- Di file CSS path aset memakai ../assets/, di JS/HTML assets/.
- Cadangkan sebelum perubahan besar.

## Tugas berikutnya
- Uji versi terpisah di browser/HP: menu, login, audio, angkot, mabar (2 perangkat + Firebase Rules).
- Kerjakan item "Belum" di atas.
