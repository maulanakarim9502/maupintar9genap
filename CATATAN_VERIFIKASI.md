# Catatan Verifikasi Sumber & Kurikulum

**Aplikasi:** Dunia Belajar Kotak — SMP/MTs Kelas 9 Semester Genap  
**Konteks Lokal:** Kabupaten Sidoarjo, Kecamatan Porong  
**Tanggal Pemetaan:** 7 Desember 2026  

## 1. Regulasi Capaian Pembelajaran (CP)
- **Terverifikasi:** **Keputusan Kepala BSKAP Kemendikdasmen Nomor 046/H/KR/2025** (ditetapkan 16 Juli 2025), yang secara resmi **mencabut dan menggantikan** SK Kepala BSKAP Nomor 032/H/KR/2024.
- Jenjang **SMP/MTs Kelas IX** berada pada **Fase D**.

## 2. Status Modul Pendamping Siswa Kecamatan Porong
- **Status:** `belum tersedia` (belum ada file PDF/foto modul lokal Kecamatan Porong atau ATP sekolah yang diunggah oleh pengguna pada sesi ini).
- **Tindakan jujur (sesuai BAGIAN 3.5):** Seluruh urutan bab dan isi materi sementara mengikuti CP resmi (SK 046/H/KR/2025) dan buku siswa SIBI Kemendikbudristek Kelas IX. Guru dapat mengunggah modul lokal Porong kapan saja untuk penyesuaian urutan/istilah.

## 3. Catatan Verifikasi Buku & Nomor Halaman
- Nomor halaman persis pada buku cetak dapat berbeda tipis antar edisi cetak; karena PDF buku siswa SIBI tidak diunggah, kolom halaman pada `kurikulum.json` dan tiap sub bab ditandai agar dicocokkan dengan buku cetak sekolah.
- Mapel dengan `"verifikasi": false` pada `kurikulum.json` yang memerlukan konfirmasi guru/buku sekolah:
  - **PJOK** (pembagian bab semester ganjil/genap sangat fleksibel per sekolah).
  - **Seni Budaya** (sekolah memilih salah satu: Seni Rupa/Musik/Tari/Teater; sementara dipetakan Seni Rupa).
  - **Prakarya** (mapel opsional; sementara dipetakan bidang Pengolahan).
  - **Muatan Lokal Bahasa Jawa (Jawa Timur)** (urutan wulangan mengikuti *Kirtya Basa / Satata Basa / Pangreksa Basa* yang dipakai masing-masing sekolah di Porong).

## 4. Pemeriksaan Akurasi Gambar (BAGIAN 6.3)
| ID Gambar | File | Model | Status Cek | Catatan |
| --- | --- | --- | --- | --- |
| `pai-6-1-img1` | `/src/assets/images/pai_khalifah_alam_1796637551497.jpg` | `gemini-2.5-flash-image` | `ok` | Bebas teks, proporsi wajar, busana sopan |
| `pancasila-4-1-img1` | `/src/assets/images/pancasila_kearifan_lokal_1796637553611.jpg` | `gemini-2.5-flash-image` | `ok` | Diberi caption "ilustrasi umum" (bukan foto detail Candi Pari) |
| `bindo-4-1-img1` | `/src/assets/images/bindo_umkm_kerupuk_1796637554429.jpg` | `gemini-2.5-flash-image` | `ok` | Bebas teks, rapi & higienis |
| `mtk-3-1-svg1` | `svg-inline:translasi-refleksi` | SVG Matematis | `svg-matematika` | Tidak memakai AI agar koordinat & skala 100% akurat |
| `ipa-5-1-img1` | `/src/assets/images/ipa_reaksi_kimia_1796637555252.jpg` | `gemini-2.5-flash-image` | `ok` | 4 contoh tepat (gas, karat, warna, lilin), bebas teks |
| `ipa-5-1-img2` | `/src/assets/images/ipa_tambak_pesisir_1796637557348.jpg` | `gemini-2.5-flash-image` | `ok` | Ilustrasi umum tambak bandeng & bakau delta |
| `ips-3-1-img1` | `/src/assets/images/ips_ekonomi_digital_1796637557304.jpg` | `gemini-2.5-flash-image` | `ok` | Bebas teks, tanpa merek berhak cipta |

## 5. Status Audio Statis MauPintar
- Berkas audio `.wav` di `/public/audio/` **belum digenerate** karena pemanggilan CLI `gemini-2.5-flash-preview-tts` memerlukan `GEMINI_API_KEY` lokal.
- Saat ini aplikasi otomatis memakai cadangan **Web Speech API (`speechSynthesis` `id-ID`)** yang halus disertai **subtitle sinkron tersorot** di `VoiceBar`.
- Untuk menghasilkan suara anak laki-laki ekspresif dengan Gemini TTS, jalankan:
  ```bash
  GEMINI_API_KEY="KUNCI_ANDA" node scripts/generate-audio.mjs
  ```

## 6. STATUS PROGRES PENULISAN KONTEN (TAHAP 2)
- **SELESAI & LULUS VALIDASI (6 Sub Bab = 120 Soal PG + 60 Soal Uraian):**
  1. `pai/bab-6/sub-1` — Menjaga Alam dan Lingkungan sebagai Khalifatullah fil Ard
  2. `pancasila/bab-4/sub-1` — Menjaga Tradisi, Kearifan Lokal, dan Budaya dalam Bhinneka Tunggal Ika
  3. `bindo/bab-4/sub-1` — Memahami Teks Eksplanasi dan Ide Pokok
  4. `matematika/bab-3/sub-1` — Translasi (Pergeseran) dan Refleksi (Pencerminan)
  5. `ipa/bab-5/sub-1` — Reaksi Kimia, Ciri-Ciri, dan Jenis-Jenisnya
  6. `ips/bab-3/sub-1` — Perkembangan Ekonomi Digital dan Literasi Finansial
- **TERPETAKAN (SIAP DILANJUTKAN SAAT PENGGUNA MENGETIK `LANJUT`):**
  - Sisa sub bab PAI (Bab 6.2, Bab 7–10), Pendidikan Pancasila (Bab 4.2, Bab 5), Bahasa Indonesia (Bab 5–6), Matematika (Bab 3.2, Bab 4), IPA (Bab 5.2, Bab 6–7), IPS (Bab 4), Bahasa Inggris (Chapter 4–5), PJOK (Bab 5–7), Informatika (Bab 6–7), Seni Budaya (Bab 3), Prakarya (Bab 3), dan Bahasa Jawa (Wulangan 4–5).
