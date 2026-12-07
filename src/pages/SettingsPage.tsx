import React, { useState } from 'react';
import { Moon, RotateCcw, Sun, Volume2 } from 'lucide-react';
import { NAMA_PEMANDU } from '../config';
import type { AppSettings } from '../types/curriculum';
import { saveProgress } from '../utils/storage';

interface Props {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetProgress: () => void;
  onClickSound: () => void;
}

export function SettingsPage({
  settings,
  onUpdateSettings,
  onResetProgress,
  onClickSound,
}: Props) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <section className="block-panel p-6 space-y-6">
        <h1 className="font-pixel text-xl text-slate-900 dark:text-white">Pengaturan</h1>

        {/* Mode Gelap / Terang */}
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-700">
          <div>
            <div className="font-bold text-sm sm:text-base">Tema Tampilan Layar</div>
            <div className="text-xs text-slate-600 dark:text-slate-300">
              Mode cetak A4 tetap selalu putih polos &amp; teks hitam.
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onClickSound();
              onUpdateSettings({ darkMode: !settings.darkMode });
            }}
            className="block-btn text-xs sm:text-sm"
          >
            {settings.darkMode ? (
              <>
                <Sun className="w-4 h-4" /> Mode Terang
              </>
            ) : (
              <>
                <Moon className="w-4 h-4" /> Mode Gelap
              </>
            )}
          </button>
        </div>

        {/* Ukuran Huruf Layar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-700">
          <div>
            <div className="font-bold text-sm sm:text-base">Ukuran Huruf Bacaan (Layar)</div>
            <div className="text-xs text-slate-600 dark:text-slate-300">
              Tidak memengaruhi ukuran cetak (cetak selalu Times New Roman 11 pt).
            </div>
          </div>
          <div className="flex gap-1.5">
            {(
              [
                { id: 'sm', label: 'Kecil' },
                { id: 'md', label: 'Sedang' },
                { id: 'lg', label: 'Besar' },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  onClickSound();
                  onUpdateSettings({ fontSize: s.id });
                }}
                className={`px-3 py-2 text-xs font-bold border-2 cursor-pointer min-h-[40px] ${
                  settings.fontSize === s.id
                    ? 'bg-emerald-700 text-white border-emerald-950'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-400 dark:border-slate-600'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Efek Suara Klik */}
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-700">
          <div>
            <div className="font-bold text-sm sm:text-base">Efek Suara Tombol Blok</div>
            <div className="text-xs text-slate-600 dark:text-slate-300">
              Bunyi klik ringan Web Audio buatan sendiri.
            </div>
          </div>
          <button
            type="button"
            onClick={() => onUpdateSettings({ soundEffects: !settings.soundEffects })}
            className={`block-btn text-xs ${settings.soundEffects ? 'block-btn-primary' : ''}`}
          >
            {settings.soundEffects ? 'Aktif' : 'Nonaktif'}
          </button>
        </div>

        {/* Pemandu Suara MauPintar */}
        <div className="space-y-3 pb-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-amber-600" />
              <div>
                <div className="font-bold text-sm sm:text-base">Pemandu Suara {NAMA_PEMANDU}</div>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  Tampilkan bilah subtitle &amp; suara penuntun belajar.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onClickSound();
                onUpdateSettings({ voiceEnabled: !settings.voiceEnabled });
              }}
              className={`block-btn text-xs ${settings.voiceEnabled ? 'block-btn-primary' : ''}`}
            >
              {settings.voiceEnabled ? 'Pemandu Aktif' : 'Pemandu Mati'}
            </button>
          </div>

          {settings.voiceEnabled && (
            <div className="flex items-center justify-between gap-4 pl-7 text-xs">
              <span className="font-semibold">Kecepatan Baca {NAMA_PEMANDU}</span>
              <div className="flex gap-1.5">
                {(['lambat', 'normal'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => onUpdateSettings({ voiceRate: r })}
                    className={`px-3 py-1.5 font-bold border-2 cursor-pointer capitalize ${
                      settings.voiceRate === r
                        ? 'bg-amber-600 text-white border-amber-950'
                        : 'bg-slate-100 dark:bg-slate-800 border-slate-400'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Reset Progres */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-bold text-sm">Reset Progres Belajar Siswa</div>
            <div className="text-xs text-slate-600 dark:text-slate-300">
              Menghapus tanda materi dibaca &amp; bintang (tidak menghapus laporan ujian guru).
            </div>
          </div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="block-btn text-xs"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Progres
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  saveProgress({});
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="block-btn block-btn-danger text-xs"
              >
                Ya, Hapus
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="block-btn text-xs"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
