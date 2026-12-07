import React, { useEffect, useState } from 'react';
import {
  APP_NAME,
  APP_REGION,
  IMAGE_MODEL_NAME,
  LOGO_PATH,
  NAMA_PEMANDU,
  SK_CP_BERLAKU,
  TTS_MODEL_NAME,
} from '../config';
import { loadAllAvailableSubBab } from '../data/loader';
import type { GambarMeta } from '../types/curriculum';

export function AboutPage() {
  const [images, setImages] = useState<Array<{ mapel: string; subBab: string; img: GambarMeta }>>([]);

  useEffect(() => {
    loadAllAvailableSubBab().then((list) => {
      const rows: Array<{ mapel: string; subBab: string; img: GambarMeta }> = [];
      list.forEach((s) => {
        s.gambar.forEach((img) => {
          rows.push({ mapel: s.mapel, subBab: s.subBabJudul, img });
        });
      });
      setImages(rows);
    });
  }, []);

  return (
    <div className="space-y-6">
      {/* Tentang Aplikasi */}
      <section className="block-panel p-6 space-y-3">
        <div className="flex items-center gap-4">
          <img
            src={LOGO_PATH}
            alt={APP_NAME}
            className="w-16 h-16 object-contain"
            referrerPolicy="no-referrer"
          />
          <div>
            <h1 className="font-pixel text-xl text-slate-900 dark:text-white">{APP_NAME}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              SMP/MTs Kelas 9 Semester Genap · Kurikulum Merdeka (Fase D) · {APP_REGION}
            </p>
          </div>
        </div>
        <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          Aplikasi belajar orisinal bertema blok pixel (tanpa menggunakan aset, logo, karakter, atau
          merek berhak cipta pihak lain). Tidak ada iklan, tidak ada pelacakan pribadi, dan tidak
          ada chatbot AI bagi siswa. Seluruh skor tersimpan lokal di perangkat siswa.
        </p>
        <p className="text-sm text-slate-700 dark:text-slate-200">
          <strong>Acuan CP Resmi:</strong> {SK_CP_BERLAKU}.
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Catatan modul lokal: Modul pendamping siswa Kecamatan Porong belum diunggah, sehingga
          urutan bab sementara mengikuti buku siswa SIBI Kemendikbudristek Kelas IX dan CP/ATP
          nasional. Rincian lengkap tersimpan di berkas <span className="font-code">CATATAN_VERIFIKASI.md</span>.
        </p>
      </section>

      {/* Tentang Gambar (BAGIAN 6.4) */}
      <section className="block-panel p-6 space-y-3">
        <h2 className="font-pixel text-base text-slate-900 dark:text-white">
          Tentang Gambar Pendukung (Ilustrasi AI)
        </h2>
        <p className="text-sm text-slate-700 dark:text-slate-200">
          Semua ilustrasi materi dibuat pada saat pengembangan (build time) menggunakan{' '}
          <strong>{IMAGE_MODEL_NAME}</strong> tanpa teks di dalam gambar agar bebas salah eja, lalu
          diperiksa akurasinya. Khusus diagram koordinat Matematika, digunakan diagram SVG
          matematis terverifikasi agar skala dan angka 100% akurat.
        </p>
        <div className="overflow-x-auto border-2 border-slate-300 dark:border-slate-700 text-xs">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800">
                <th className="p-2 text-left border-b border-r border-slate-300 dark:border-slate-700">Mapel / Sub Bab</th>
                <th className="p-2 text-left border-b border-r border-slate-300 dark:border-slate-700">Caption</th>
                <th className="p-2 text-left border-b border-r border-slate-300 dark:border-slate-700">Model</th>
                <th className="p-2 text-left border-b border-slate-300 dark:border-slate-700">Status Cek</th>
              </tr>
            </thead>
            <tbody>
              {images.map((row, idx) => (
                <tr key={idx} className="border-b border-slate-200 dark:border-slate-700 last:border-b-0">
                  <td className="p-2 border-r border-slate-200 dark:border-slate-700">
                    <strong>{row.mapel}</strong> — {row.subBab}
                  </td>
                  <td className="p-2 border-r border-slate-200 dark:border-slate-700">{row.img.caption}</td>
                  <td className="p-2 border-r border-slate-200 dark:border-slate-700 font-code">{row.img.model}</td>
                  <td className="p-2 font-bold">
                    {row.img.statusCek === 'ok'
                      ? 'OK (terperiksa)'
                      : row.img.statusCek === 'svg-matematika'
                        ? 'SVG Matematis'
                        : 'Perlu cek guru'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Tentang Mode Ujian & Batas Teknis (BAGIAN 15.2) */}
      <section className="block-panel p-6 space-y-3 text-sm">
        <h2 className="font-pixel text-base text-slate-900 dark:text-white">
          Tentang Mode Ujian Aman &amp; Batas Teknis
        </h2>
        <p className="text-slate-700 dark:text-slate-200">
          Mode Ujian Aman dilengkapi pengamanan berlapis: layar penuh wajib, deteksi pindah tab/fokus/split-screen,
          blokir klik kanan/salin/tempel/pintasan keyboard, jebakan tombol Back, sesi tahan refresh
          via <span className="font-code">localStorage</span>, pengacakan soal &amp; pilihan, serta
          kunci jawaban yang disimpan terpisah dan hanya ditampilkan di halaman Mode Guru dengan sandi khusus.
        </p>
        <p className="text-slate-700 dark:text-slate-200 font-semibold">
          Batas teknis yang jujur disampaikan:
        </p>
        <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-200">
          <li>Aplikasi web biasa <strong>tidak dapat</strong> mengunci perangkat 100%, memblokir tombol Home, notifikasi sistem, kamera, atau perangkat kedua di luar browser.</li>
          <li>Karena berjalan statis tanpa backend, pengguna yang sangat mahir teknis dapat memeriksa berkas jaringan melalui DevTools. Untuk keamanan tingkat server, guru dapat mengaktifkan opsi backend ringan (Firebase/Cloud Run) sesuai panduan di Mode Guru &amp; <span className="font-code">README.md</span>.</li>
          <li>Aplikasi ini <strong>tidak</strong> memasang keylogger, pelacak tersembunyi, atau mengakses kamera/mikrofon/file siswa.</li>
        </ul>
      </section>

      {/* Panduan Suara MauPintar & Rekaman Anak (BAGIAN 16.2) */}
      <section className="block-panel p-6 space-y-3 text-sm">
        <h2 className="font-pixel text-base text-slate-900 dark:text-white">
          Pemandu Suara {NAMA_PEMANDU} &amp; Panduan Rekaman
        </h2>
        <p className="text-slate-700 dark:text-slate-200">
          Suara utama dirancang memakai <strong>{TTS_MODEL_NAME}</strong> melalui skrip build-time{' '}
          <span className="font-code">scripts/generate-audio.mjs</span> (kunci API tidak pernah
          berada di kode browser). Jika berkas audio di <span className="font-code">/public/audio/</span>{' '}
          belum dibuat, aplikasi otomatis menggunakan cadangan <span className="font-code">speechSynthesis (id-ID)</span>{' '}
          bersama subtitle sinkron.
        </p>
        <p className="text-slate-700 dark:text-slate-200">
          <strong>Opsi rekaman suara anak sungguhan:</strong> Sekolah dapat merekam suara anak
          laki-laki usia sekitar 10 tahun <em>dengan izin tertulis orang tua/wali</em>, membacakan
          naskah pada <span className="font-code">src/data/suara.json</span> dengan tempo sedang dan
          ekspresif, lalu menyimpan berkas dengan nama yang sama di folder{' '}
          <span className="font-code">/public/audio/</span>.
        </p>
      </section>
    </div>
  );
}
