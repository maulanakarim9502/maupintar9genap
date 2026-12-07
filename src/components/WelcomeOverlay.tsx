import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { APP_NAME, APP_REGION, APP_SUBTITLE, LOGO_PATH, NAMA_PEMANDU } from '../config';

interface Props {
  onStart: (withVoice: boolean) => void;
}

export function WelcomeOverlay({ onStart }: Props) {
  return (
    <div className="no-print fixed inset-0 z-50 sandbox-sky flex flex-col justify-between overflow-y-auto">
      <div className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="block-panel max-w-xl w-full p-6 sm:p-8 text-center">
          <div className="flex justify-center mb-4">
            <img
              src={LOGO_PATH}
              alt="Logo Mau Pintar Bimbingan Belajar"
              className="w-28 h-28 sm:w-32 sm:h-32 object-contain"
              referrerPolicy="no-referrer"
            />
          </div>

          <p className="text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
            {APP_REGION}
          </p>
          <h1 className="font-pixel text-2xl sm:text-3xl text-slate-900 dark:text-white leading-snug text-balance">
            {APP_NAME}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300">
            {APP_SUBTITLE}
          </p>

          <div className="mt-5 p-3.5 block-slot text-left text-xs sm:text-sm text-slate-700 dark:text-slate-200 space-y-1.5">
            <p className="font-bold text-slate-900 dark:text-white">
              Pemandu suara {NAMA_PEMANDU} siap menemani belajar:
            </p>
            <p>
              Browser membatasi pemutaran suara otomatis sebelum ada sentuhan pertama. Ketuk tombol
              di bawah agar {NAMA_PEMANDU} langsung menyapa dan memandu langkah hafalan, tulis ulang,
              serta latihan soal.
            </p>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onStart(true)}
              className="block-btn block-btn-primary text-sm sm:text-base w-full sm:w-auto"
            >
              <Volume2 className="w-5 h-5" />
              Ketuk untuk Mulai Petualangan!
            </button>
            <button
              type="button"
              onClick={() => onStart(false)}
              className="block-btn text-xs sm:text-sm w-full sm:w-auto"
            >
              <VolumeX className="w-4 h-4" />
              Masuk Tanpa Suara
            </button>
          </div>
        </div>
      </div>

      <div className="relative z-10">
        <div className="grass-strip" />
        <div className="dirt-strip h-10 flex items-center justify-center text-xs text-amber-100/90 px-4">
          Metode Belajar: Hafalkan Poin Inti · Tulis Ulang Uraian · Uji Jujur Pilihan Ganda
        </div>
      </div>
    </div>
  );
}
