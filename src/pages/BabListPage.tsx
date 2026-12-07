import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, ChevronRight, Lock } from 'lucide-react';
import kurikulum from '../data/kurikulum.json';
import { isSubBabAvailable } from '../data/loader';
import type { KurikulumData, SubBabProgress } from '../types/curriculum';
import { useVoice } from '../utils/voiceContext';
import { PixelStar, PixelSubjectIcon } from '../components/PixelIcons';

const data = kurikulum as unknown as KurikulumData;

interface Props {
  progress: Record<string, SubBabProgress>;
  onClickSound: () => void;
}

export function BabListPage({ progress, onClickSound }: Props) {
  const { mapelId } = useParams();
  const { speakClip } = useVoice();
  const mapel = data.mapel.find((m) => m.id === mapelId);

  useEffect(() => {
    if (mapel) speakClip('layarBab');
  }, [mapel, speakClip]);

  if (!mapel) {
    return (
      <div className="block-panel p-8 text-center space-y-4">
        <p className="font-bold">Mata pelajaran tidak ditemukan.</p>
        <Link to="/mapel" className="block-btn block-btn-primary text-sm">
          Kembali ke Pilih Dunia
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link to="/mapel" onClick={onClickSound} className="block-btn text-xs sm:text-sm py-1.5 px-3 min-h-[40px]">
          <ArrowLeft className="w-4 h-4" />
          Semua Mapel
        </Link>
      </div>

      {/* Header Mapel */}
      <section className="block-panel p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="block-slot p-2 shrink-0">
          <PixelSubjectIcon id={mapel.id} size={56} />
        </div>
        <div className="space-y-1 flex-1 min-w-0">
          <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
            Kelas 9 Semester Genap {mapel.opsional ? '· Mapel Opsional' : '· Mapel Inti'}
          </p>
          <h1 className="font-pixel text-xl sm:text-2xl text-slate-900 dark:text-white leading-snug">
            {mapel.nama}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            Buku acuan: <strong>{mapel.bukuUtama.judul}</strong> ({mapel.bukuUtama.penerbit},{' '}
            {mapel.bukuUtama.tahun})
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{mapel.catatanSemester}</p>
          {mapel.agamaSiap && (
            <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">
              Versi aktif: <strong>{mapel.agamaDefault}</strong> · Struktur data siap ditambahkan:{' '}
              {mapel.agamaSiap.join(', ')}.
            </p>
          )}
        </div>
      </section>

      {/* Daftar Bab sebagai Level/Peta */}
      <div className="space-y-4">
        {mapel.bab.map((bab) => {
          const readySub = bab.subBab.filter((s) =>
            isSubBabAvailable(`${mapel.id}/${bab.id}/${s.id}`)
          );
          const stars = readySub.reduce(
            (sum, s) => sum + (progress[`${mapel.id}/${bab.id}/${s.id}`]?.bintang ?? 0),
            0
          );

          return (
            <section key={bab.id} className="block-panel p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-700 pb-3">
                <div>
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-2">
                    <span className="font-code font-bold text-slate-900 dark:text-white">
                      Level Bab {bab.no}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Halaman buku: {bab.halamanBuku}</span>
                    {bab.persiapanAsesmenAkhir && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-bold text-amber-700 dark:text-amber-400">
                          Persiapan Asesmen Akhir Jenjang
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                    {bab.judul}
                  </h2>
                </div>

                {readySub.length > 0 && (
                  <div className="flex items-center gap-1" title="Bintang pencapaian bab">
                    {[1, 2, 3].map((n) => (
                      <PixelStar key={n} filled={n <= Math.round(stars / readySub.length)} size={22} />
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {bab.subBab.map((sub) => {
                  const key = `${mapel.id}/${bab.id}/${sub.id}`;
                  const available = isSubBabAvailable(key);
                  const prog = progress[key];

                  if (!available) {
                    return (
                      <div
                        key={sub.id}
                        className="p-3.5 block-slot opacity-75 flex items-start justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                            Sub Bab {sub.no} · Peta ATP Terverifikasi
                          </div>
                          <div className="font-bold text-sm text-slate-800 dark:text-slate-200">
                            {sub.judul}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                            {sub.atp}
                          </p>
                          <p className="text-[11px] text-amber-800 dark:text-amber-400 font-semibold pt-0.5">
                            Konten materi &amp; soal disiapkan di tahap lanjutan
                          </p>
                        </div>
                        <Lock className="w-4 h-4 text-slate-500 shrink-0 mt-1" />
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={sub.id}
                      to={`/mapel/${mapel.id}/${bab.id}/${sub.id}`}
                      onClick={onClickSound}
                      className="p-3.5 border-[3px] border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/35 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/40 transition-colors flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Sub Bab {sub.no} · Siap Dipelajari</span>
                          {prog?.materiDibaca && <span>· Dibaca ✓</span>}
                        </div>
                        <div className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                          {sub.judul}
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-300">
                          Materi lengkap · 20 PG (Ujian Aman) · 10 Uraian
                          {prog?.skorTertinggi ? ` · Skor terbaik: ${prog.skorTertinggi}` : ''}
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-emerald-800 dark:text-emerald-300 shrink-0 mt-1" />
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
