import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Trophy } from 'lucide-react';
import kurikulum from '../data/kurikulum.json';
import { AVAILABLE_SUBBAB_KEYS, isSubBabAvailable } from '../data/loader';
import type { KurikulumData, SubBabProgress } from '../types/curriculum';
import { PixelChest, PixelStar, PixelSubjectIcon } from '../components/PixelIcons';

const data = kurikulum as unknown as KurikulumData;

interface Props {
  progress: Record<string, SubBabProgress>;
  onClickSound: () => void;
}

export function ProgressPage({ progress, onClickSound }: Props) {
  const totalReady = AVAILABLE_SUBBAB_KEYS.length;
  const readCount = AVAILABLE_SUBBAB_KEYS.filter((k) => progress[k]?.materiDibaca).length;
  const totalStars = AVAILABLE_SUBBAB_KEYS.reduce((s, k) => s + (progress[k]?.bintang ?? 0), 0);
  const xpPoints = AVAILABLE_SUBBAB_KEYS.reduce((s, k) => {
    const p = progress[k];
    if (!p) return s;
    return s + (p.materiDibaca ? 50 : 0) + p.skorTertinggi;
  }, 0);
  const level = Math.floor(xpPoints / 150) + 1;

  return (
    <div className="space-y-6">
      <section className="block-panel p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <PixelChest size={56} />
          <div>
            <p className="text-xs font-bold text-amber-700 dark:text-amber-400">
              Dunia Saya · Tersimpan Lokal di Perangkat
            </p>
            <h1 className="font-pixel text-xl sm:text-2xl text-slate-900 dark:text-white mt-0.5">
              Level {level} · {xpPoints} XP
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
              {readCount}/{totalReady} materi dibaca · {totalStars}/{totalReady * 3} bintang
            </p>
          </div>
        </div>
        <Link to="/mapel" onClick={onClickSound} className="block-btn block-btn-primary text-sm">
          <BookOpen className="w-4 h-4" />
          Lanjut Belajar
        </Link>
      </section>

      <section className="block-panel p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-600" />
          <h2 className="font-pixel text-base text-slate-900 dark:text-white">
            Rincian Pencapaian Sub Bab Siap
          </h2>
        </div>

        <div className="space-y-3">
          {data.mapel.map((m) => {
            const subs = m.bab.flatMap((b) =>
              b.subBab
                .filter((s) => isSubBabAvailable(`${m.id}/${b.id}/${s.id}`))
                .map((s) => ({ bab: b, sub: s, key: `${m.id}/${b.id}/${s.id}` }))
            );
            if (subs.length === 0) return null;

            return subs.map(({ bab, sub, key }) => {
              const p = progress[key];
              return (
                <div
                  key={key}
                  className="p-4 block-slot flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <PixelSubjectIcon id={m.id} size={36} className="shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs text-slate-600 dark:text-slate-400 font-semibold">
                        {m.nama} · Bab {bab.no} Sub Bab {sub.no}
                      </div>
                      <Link
                        to={`/mapel/${m.id}/${bab.id}/${sub.id}`}
                        onClick={onClickSound}
                        className="font-bold text-sm sm:text-base text-slate-900 dark:text-white hover:underline block truncate"
                      >
                        {sub.judul}
                      </Link>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-code shrink-0">
                    <span>{p?.materiDibaca ? 'Dibaca ✓' : 'Belum dibaca'}</span>
                    <span>
                      Skor: <strong>{p?.skorTertinggi ?? 0}</strong>
                    </span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map((n) => (
                        <PixelStar key={n} filled={n <= (p?.bintang ?? 0)} size={16} />
                      ))}
                    </div>
                  </div>
                </div>
              );
            });
          })}
        </div>
      </section>
    </div>
  );
}
