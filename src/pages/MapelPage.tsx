import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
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

export function MapelPage({ progress, onClickSound }: Props) {
  const { speakClip } = useVoice();
  const [filter, setFilter] = useState<'semua' | 'siap'>('semua');

  useEffect(() => {
    speakClip('layarMapel');
  }, [speakClip]);

  const list = data.mapel.filter((m) => {
    if (filter === 'semua') return true;
    return m.bab.some((b) =>
      b.subBab.some((s) => isSubBabAvailable(`${m.id}/${b.id}/${s.id}`))
    );
  });

  return (
    <div className="space-y-6">
      <div className="block-panel p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-pixel text-xl sm:text-2xl text-slate-900 dark:text-white">
            Pilih Dunia (Mata Pelajaran)
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            12 mata pelajaran SMP/MTs Kelas 9 Semester Genap · Pilih satu kotak untuk membuka peta bab.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200 dark:bg-slate-800 border-2 border-slate-700 dark:border-slate-600">
          <button
            type="button"
            onClick={() => {
              onClickSound();
              setFilter('semua');
            }}
            className={`px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap ${
              filter === 'semua'
                ? 'bg-emerald-700 text-white'
                : 'text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            Semua ({data.mapel.length})
          </button>
          <button
            type="button"
            onClick={() => {
              onClickSound();
              setFilter('siap');
            }}
            className={`px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap ${
              filter === 'siap'
                ? 'bg-emerald-700 text-white'
                : 'text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            Konten Siap (6)
          </button>
        </div>
      </div>

      {/* Inventory-style Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((mapel) => {
          const allSubKeys = mapel.bab.flatMap((b) =>
            b.subBab.map((s) => `${mapel.id}/${b.id}/${s.id}`)
          );
          const readyKeys = allSubKeys.filter((k) => isSubBabAvailable(k));
          const doneKeys = readyKeys.filter((k) => progress[k]?.materiDibaca);
          const stars = readyKeys.reduce((acc, k) => acc + (progress[k]?.bintang ?? 0), 0);
          const xpPercent = readyKeys.length
            ? Math.round((doneKeys.length / readyKeys.length) * 100)
            : 0;

          return (
            <Link
              key={mapel.id}
              to={`/mapel/${mapel.id}`}
              onClick={onClickSound}
              className="block-panel p-5 flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-transform focus-visible:outline-3 focus-visible:outline-amber-500"
            >
              <div className="flex items-start gap-3.5">
                <div className="block-slot p-1.5 shrink-0">
                  <PixelSubjectIcon id={mapel.id} size={44} />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="font-extrabold text-base text-slate-900 dark:text-white leading-snug">
                    {mapel.nama}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
                    {mapel.bab.length} bab · {allSubKeys.length} sub bab
                    {mapel.opsional ? ' · Opsional' : ''}
                    {mapel.agamaDefault ? ` · Default: ${mapel.agamaDefault}` : ''}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={
                      readyKeys.length > 0
                        ? 'font-bold text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }
                  >
                    {readyKeys.length > 0
                      ? `${readyKeys.length} sub bab konten lengkap siap`
                      : 'Peta kurikulum siap (konten tahap lanjut)'}
                  </span>
                  {readyKeys.length > 0 && (
                    <span className="inline-flex items-center gap-1 font-code font-bold text-amber-700 dark:text-amber-400">
                      <PixelStar filled={stars > 0} size={14} />
                      {stars}/{readyKeys.length * 3}
                    </span>
                  )}
                </div>

                <div className="xp-track" aria-label={`Progres ${xpPercent}%`}>
                  <div className="xp-fill" style={{ width: `${xpPercent}%` }} />
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 pt-0.5">
                  <span className="font-code">XP {xpPercent}%</span>
                  <span className="inline-flex items-center gap-1 font-bold text-slate-900 dark:text-white">
                    Buka Peta Bab <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
