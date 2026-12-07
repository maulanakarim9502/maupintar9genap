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

## 6. STATUS PROGRES PENULISAN KONTEN (LENGKAP 100% TERBUKA)
- **SELESAI, TERBUKA PENUH & LULUS VALIDASI (31/31 Sub Bab · 12/12 Mapel = 620 Soal PG + 310 Soal Uraian · 0 Galat):**
  - **PAI (6 sub bab):** `pai/bab-6/sub-1`, `pai/bab-6/sub-2`, `pai/bab-7/sub-1`, `pai/bab-8/sub-1`, `pai/bab-9/sub-1`, `pai/bab-10/sub-1`
  - **Pendidikan Pancasila (3 sub bab):** `pancasila/bab-4/sub-1`, `pancasila/bab-4/sub-2`, `pancasila/bab-5/sub-1`
  - **Bahasa Indonesia (3 sub bab):** `bindo/bab-4/sub-1`, `bindo/bab-5/sub-1`, `bindo/bab-6/sub-1`
  - **Matematika (3 sub bab):** `matematika/bab-3/sub-1`, `matematika/bab-3/sub-2`, `matematika/bab-4/sub-1`
  - **IPA (4 sub bab):** `ipa/bab-5/sub-1`, `ipa/bab-5/sub-2`, `ipa/bab-6/sub-1`, `ipa/bab-7/sub-1`
  - **IPS (2 sub bab):** `ips/bab-3/sub-1`, `ips/bab-4/sub-1`
  - **Bahasa Inggris (2 sub bab):** `binggris/bab-4/sub-1`, `binggris/bab-5/sub-1`
  - **PJOK (2 sub bab):** `pjok/bab-5/sub-1`, `pjok/bab-7/sub-1`
  - **Informatika (2 sub bab):** `informatika/bab-6/sub-1`, `informatika/bab-7/sub-1`
  - **Seni Budaya — Seni Rupa (1 sub bab):** `seni/bab-3/sub-1`
  - **Prakarya — Pengolahan (1 sub bab):** `prakarya/bab-3/sub-1`
  - **Muatan Lokal Bahasa Jawa Jatim (2 sub bab):** `bjawa/bab-4/sub-1`, `bjawa/bab-5/sub-1`
- Seluruh 31 sub bab tervalidasi `20 PG` (kunci seimbang `A:5 B:5 C:5 D:5`, bebas duplikat Jaccard `< 0.82`), `10 uraian` (total skor `100`, `≥ 6` soal tulis kembali), naskah pengantar suara di `src/data/suara.json`, serta tidak ada satu pun materi yang terkunci di antarmuka.

