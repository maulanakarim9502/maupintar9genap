import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Info,
  Printer,
  Settings,
  ShieldCheck,
  Trophy,
  Volume2,
} from 'lucide-react';
import {
  APP_NAME,
  APP_REGION,
  APP_SUBTITLE,
  LOGO_PATH,
  NAMA_PEMANDU,
  SK_CP_BERLAKU,
} from '../config';
import kurikulum from '../data/kurikulum.json';
import { AVAILABLE_SUBBAB_KEYS } from '../data/loader';
import type { KurikulumData, SubBabProgress } from '../types/curriculum';
import { useVoice } from '../utils/voiceContext';
import { PixelStar } from '../components/PixelIcons';

const data = kurikulum as unknown as KurikulumData;

interface Props {
  progress: Record<string, SubBabProgress>;
  onClickSound: () => void;
}

export function HomePage({ progress, onClickSound }: Props) {
  const { speakClip, isUnlocked } = useVoice();

  useEffect(() => {
    if (isUnlocked) {
      // keep welcome speech if already triggered, otherwise stay calm
    }
  }, [isUnlocked]);

  const totalAvailable = AVAILABLE_SUBBAB_KEYS.length;
  const readCount = AVAILABLE_SUBBAB_KEYS.filter((k) => progress[k]?.materiDibaca).length;
  const totalStars = AVAILABLE_SUBBAB_KEYS.reduce((acc, k) => acc + (progress[k]?.bintang ?? 0), 0);
  const maxStars = totalAvailable * 3;
  const totalBab = data.mapel.reduce((sum, m) => sum + m.bab.length, 0);

  return (
    <div className="space-y-8">
      {/* Hero Game Menu */}
      <section className="block-panel p-6 sm:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-8 items-center">
          <div className="space-y-4">
            <p className="text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-400">
              {APP_REGION} · Semester Genap
            </p>
            <h1 className="font-pixel text-2xl sm:text-4xl text-slate-900 dark:text-white leading-tight text-balance">
              {APP_NAME}
            </h1>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 max-w-xl leading-relaxed">
              {APP_SUBTITLE}. Belajar terstruktur dengan metode{' '}
              <strong>hafalkan poin inti</strong>, <strong>tulis ulang soal uraian</strong>, dan{' '}
              <strong>latihan 20 pilihan ganda dalam Mode Ujian Aman</strong>.
            </p>

            {/* Menu Blok Utama (BAGIAN 8.1) */}
            <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
              <Link
                to="/mapel"
                onClick={onClickSound}
                className="block-btn block-btn-primary text-sm sm:text-base sm:col-span-2"
              >
                <BookOpen className="w-5 h-5" />
                Mulai Belajar (12 Mapel)
              </Link>
              <Link
                to="/dunia-saya"
                onClick={onClickSound}
                className="block-btn block-btn-amber text-sm"
              >
                <Trophy className="w-4 h-4" />
                Dunia Saya
              </Link>
              <Link
                to="/cetak"
                onClick={onClickSound}
                className="block-btn block-btn-sky text-sm"
              >
                <Printer className="w-4 h-4" />
                Cetak &amp; Paket Hafalan
              </Link>
              <Link
                to="/pengaturan"
                onClick={onClickSound}
                className="block-btn text-sm"
              >
                <Settings className="w-4 h-4" />
                Pengaturan
              </Link>
              <Link
                to="/tentang"
                onClick={onClickSound}
                className="block-btn text-sm"
              >
                <Info className="w-4 h-4" />
                Tentang &amp; Sumber
              </Link>
            </div>
          </div>

          <div className="block-slot p-6 text-center space-y-4">
            <img
              src={LOGO_PATH}
              alt="Logo Mau Pintar Bimbingan Belajar"
              className="w-40 h-40 sm:w-48 sm:h-48 object-contain mx-auto"
              referrerPolicy="no-referrer"
            />
            <div className="space-y-1">
              <p className="font-pixel text-xs text-slate-900 dark:text-white">
                Pemandu Suara: {NAMA_PEMANDU}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Tak Perlu Ragu · Prestasi Menunggu
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onClickSound();
                speakClip('caraBelajar', true);
              }}
              className="w-full block-btn text-xs sm:text-sm"
            >
              <Volume2 className="w-4 h-4" />
              Dengarkan 6 Langkah Cara Belajar
            </button>
          </div>
        </div>
      </section>

      {/* Ringkasan Statistik Nyata (4 kolom penuh) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="block-panel p-4">
          <div className="text-xs text-slate-600 dark:text-slate-400 font-semibold">
            Mata Pelajaran Terpetakan
          </div>
          <div className="font-pixel text-2xl text-slate-900 dark:text-white mt-1 tabular-nums">
            {data.mapel.length}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
            {totalBab} bab semester genap
          </div>
        </div>

        <div className="block-panel p-4">
          <div className="text-xs text-slate-600 dark:text-slate-400 font-semibold">
            Sub Bab Konten Siap
          </div>
          <div className="font-pixel text-2xl text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
            {totalAvailable}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
            {totalAvailable * 20} PG · {totalAvailable * 10} uraian
          </div>
        </div>

        <div className="block-panel p-4">
          <div className="text-xs text-slate-600 dark:text-slate-400 font-semibold">
            Materi Selesai Dibaca
          </div>
          <div className="font-pixel text-2xl text-sky-700 dark:text-sky-400 mt-1 tabular-nums">
            {readCount}/{totalAvailable}
          </div>
          <div className="xp-track mt-2">
            <div
              className="xp-fill"
              style={{
                width: `${totalAvailable ? Math.round((readCount / totalAvailable) * 100) : 0}%`,
              }}
            />
          </div>
        </div>

        <div className="block-panel p-4">
          <div className="text-xs text-slate-600 dark:text-slate-400 font-semibold">
            Bintang Pencapaian
          </div>
          <div className="flex items-center gap-2 mt-1">
            <PixelStar filled size={24} />
            <span className="font-pixel text-2xl text-amber-600 dark:text-amber-400 tabular-nums">
              {totalStars}/{maxStars}
            </span>
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
            3 bintang bila skor ≥ 85
          </div>
        </div>
      </section>

      {/* 6 Langkah Cara Belajar & Catatan Sumber */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="block-panel p-6 space-y-3">
          <h2 className="font-pixel text-base text-slate-900 dark:text-white">
            6 Langkah Cara Belajar
          </h2>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-800 dark:text-slate-200">
            <li>Baca materi pelan-pelan dan dengarkan penjelasan {NAMA_PEMANDU}.</li>
            <li>Hafalkan kotak <strong>Hafalkan</strong> sedikit demi sedikit.</li>
            <li>Tutup materi, lalu tulis ulang dengan kata-katamu di lembar soal uraian.</li>
            <li>Cocokkan tulisanmu dengan materi, perbaiki bagian yang masih terlupa.</li>
            <li>Kerjakan 20 soal pilihan ganda di <strong>Mode Ujian Aman</strong> secara jujur.</li>
            <li>Ulangi sampai percaya diri menghadapi Asesmen Akhir Jenjang.</li>
          </ol>
        </div>

        <div className="block-panel p-6 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            <h2 className="font-pixel text-base text-slate-900 dark:text-white">
              Acuan Resmi &amp; Fitur Guru
            </h2>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            Kurikulum mengacu pada <strong>{SK_CP_BERLAKU}</strong> dan buku siswa SIBI
            Kemendikbudristek Kelas IX. Konteks lokal mengangkat kehidupan nyata di Kabupaten
            Sidoarjo dan Kecamatan Porong secara netral dan edukatif.
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Catatan kejujuran: Modul pendamping siswa khusus Kecamatan Porong belum diunggah,
            sehingga urutan sementara mengikuti CP/ATP nasional dan buku SIBI. Guru dapat
            mengakses laporan ujian, ekspor CSV, dan kunci jawaban uraian di menu Mode Guru (PIN
            bawaan: <span className="font-code font-bold">1234</span>).
          </p>
          <div className="pt-1">
            <Link to="/guru" onClick={onClickSound} className="block-btn text-xs">
              Buka Mode Guru &amp; Laporan Ujian
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
