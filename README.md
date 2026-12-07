# Dunia Belajar Kotak — SMP/MTs Kelas 9 Semester Genap

Aplikasi belajar interaktif bertema blok pixel orisinal (Kurikulum Merdeka Fase D, konteks Kabupaten Sidoarjo & Kecamatan Porong) untuk mendukung metode **Hafalkan Poin Inti → Tulis Ulang Soal Uraian → Uji Jujur Pilihan Ganda**.

## Asumsi Bawaan yang Dipakai (BAGIAN 0.1)
- **Agama:** Islam (struktur `kurikulum.json` siap ditambahkan Kristen, Katolik, Hindu, Buddha, Konghucu).
- **Bahasa Inggris & Bahasa Jawa (Jatim):** Dimasukkan dalam pemetaan 12 mata pelajaran.
- **Perangkat:** Responsif untuk HP, tablet, dan laptop (di kelas maupun di rumah).
- **Laporan Ujian:** Tersimpan lokal di perangkat (`localStorage`) + ekspor CSV + cetak A4 Times New Roman 11 pt.
- **Pemandu Suara:** **MauPintar** (logo *Mau Pintar Bimbingan Belajar* terpasang).
- **PIN Guru Bawaan:** `1234` (dapat diubah di menu **Mode Guru**).
- **Regulasi CP:** Keputusan Kepala BSKAP Kemendikdasmen Nomor **046/H/KR/2025** (16 Juli 2025).
- **Model Gambar AI:** `gemini-2.5-flash-image` (Gemini Nano Banana) — dibuat saat build-time, bukan di browser siswa.
- **Model Audio TTS:** `gemini-2.5-flash-preview-tts` (voice `Puck`, skrip `scripts/generate-audio.mjs`), dengan fallback otomatis ke `speechSynthesis` (`id-ID`) + subtitle sinkron.

## Cara Menjalankan & Validasi
```bash
npm install
node scripts/validate-data.mjs   # Memeriksa semua aturan BAGIAN 12
npm run dev                      # Jalankan server lokal di port 3000
npm run build                    # Build produksi ke folder dist/
```

## Skrip Build-Time Opsional (Kunci API tidak pernah masuk ke kode browser)
```bash
# Membuat ilustrasi tambahan untuk sub bab baru
GEMINI_API_KEY="KUNCI_ANDA" node scripts/generate-images.mjs

# Membuat berkas audio WAV statis MauPintar di /public/audio/
GEMINI_API_KEY="KUNCI_ANDA" node scripts/generate-audio.mjs
```

## Cara Mencetak (A4, Times New Roman 11 pt)
1. Buka menu **Cetak** (atau tab **Cetak** di dalam halaman bab).
2. Pilih jenis dokumen: **Paket Belajar Hafalan**, **Materi Lengkap**, **Soal Uraian**, atau **Soal Pilihan Ganda**.
3. Centang satu atau beberapa sub bab, lalu klik **Cetak Sekarang** atau **Simpan sebagai PDF**.
4. Pada dialog cetak browser, pilih ukuran kertas **A4**, margin **Default**, dan nonaktifkan *Headers & Footers* bawaan browser.

## Catatan Keamanan Mode Ujian Aman & Opsi Server
Browser web biasa tidak dapat mengunci tombol Home, notifikasi OS, atau perangkat kedua. Untuk ujian resmi sekolah, aktifkan **Screen Pinning** (Android), **Guided Access** (iPad/iPhone), **Kiosk Mode** (Chromebook), atau **Safe Exam Browser** (laptop). Untuk penilaian tingkat server (kunci jawaban tidak pernah dikirim ke browser), tambahkan backend ringan (Firebase Cloud Functions / Cloud Run) dengan endpoint `POST /api/grade`.
