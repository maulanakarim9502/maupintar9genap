import React, { useState } from 'react';
import { Pause, Play, RotateCcw, SkipForward, Volume2, VolumeX, ChevronDown, ChevronUp } from 'lucide-react';
import { LOGO_PATH, NAMA_PEMANDU } from '../config';
import type { AppSettings } from '../types/curriculum';
import { useVoice } from '../utils/voiceContext';

interface Props {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
}

export function VoiceBar({ settings, onUpdateSettings }: Props) {
  const {
    currentItem,
    activeSentenceIndex,
    isPlaying,
    isPaused,
    usingStaticAudio,
    togglePlayPause,
    replay,
    skip,
    speakClip,
    examSilence,
  } = useVoice();

  const [collapsed, setCollapsed] = useState(false);

  if (!settings.voiceEnabled || examSilence) return null;

  const sentences = currentItem?.sentences ?? [
    `Halo! Aku ${NAMA_PEMANDU}. Ketuk Putar kapan saja untuk mendengarkan 6 langkah Cara Belajar.`,
  ];

  return (
    <aside
      aria-label={`Pemandu suara ${NAMA_PEMANDU}`}
      className="no-print fixed bottom-2 left-2 right-2 z-40 max-w-4xl mx-auto"
    >
      <div className="block-panel bg-amber-50 dark:bg-slate-800 border-amber-900/80 dark:border-amber-500/70 px-3 py-2">
        <div className="flex items-center gap-2.5 justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src={LOGO_PATH}
              alt={`Ikon ${NAMA_PEMANDU}`}
              className="w-8 h-8 object-contain shrink-0 bg-white rounded-xs p-0.5 border border-slate-300"
              referrerPolicy="no-referrer"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 font-bold">
                <span className="font-pixel text-[11px] text-amber-800 dark:text-amber-300 truncate">
                  {NAMA_PEMANDU}
                </span>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span className="font-normal text-[11px] text-slate-600 dark:text-slate-300 truncate">
                  {settings.voiceMuted
                    ? 'Bisu (Subtitle)'
                    : isPlaying
                      ? usingStaticAudio
                        ? 'Audio AI'
                        : 'Berbicara'
                      : isPaused
                        ? 'Dijeda'
                        : 'Siap'}
                </span>
              </div>
              {collapsed && (
                <p className="text-xs text-slate-800 dark:text-slate-100 truncate">
                  {sentences[activeSentenceIndex] || sentences[0]}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => (currentItem ? togglePlayPause() : speakClip('caraBelajar', true))}
              className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center border-2 border-slate-800 dark:border-slate-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white hover:bg-amber-100 dark:hover:bg-slate-600 cursor-pointer"
              title={isPlaying ? 'Jeda suara' : 'Putar suara'}
              aria-label={isPlaying ? 'Jeda suara' : 'Putar suara'}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={replay}
              disabled={!currentItem}
              className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center border-2 border-slate-800 dark:border-slate-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white hover:bg-amber-100 dark:hover:bg-slate-600 disabled:opacity-40 cursor-pointer"
              title="Ulangi"
              aria-label="Ulangi suara"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={skip}
              disabled={!currentItem}
              className="p-2 min-w-[36px] min-h-[36px] hidden sm:flex items-center justify-center border-2 border-slate-800 dark:border-slate-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white hover:bg-amber-100 dark:hover:bg-slate-600 disabled:opacity-40 cursor-pointer"
              title="Lewati kalimat"
              aria-label="Lewati kalimat"
            >
              <SkipForward className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  voiceRate: settings.voiceRate === 'normal' ? 'lambat' : 'normal',
                })
              }
              className="px-2 min-h-[36px] hidden sm:flex items-center justify-center text-[11px] font-bold border-2 border-slate-800 dark:border-slate-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white hover:bg-amber-100 dark:hover:bg-slate-600 cursor-pointer whitespace-nowrap"
              title="Kecepatan suara"
            >
              {settings.voiceRate === 'lambat' ? '0.8×' : '1.0×'}
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ voiceMuted: !settings.voiceMuted })}
              className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center border-2 border-slate-800 dark:border-slate-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white hover:bg-amber-100 dark:hover:bg-slate-600 cursor-pointer"
              title={settings.voiceMuted ? 'Nyalakan suara' : 'Bisukan suara'}
              aria-label={settings.voiceMuted ? 'Nyalakan suara' : 'Bisukan suara'}
            >
              {settings.voiceMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center border-2 border-slate-800 dark:border-slate-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white hover:bg-amber-100 dark:hover:bg-slate-600 cursor-pointer"
              title={collapsed ? 'Perluas subtitle' : 'Ringkas subtitle'}
              aria-label={collapsed ? 'Perluas subtitle' : 'Ringkas subtitle'}
            >
              {collapsed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {!collapsed && (
          <div className="mt-1.5 text-xs sm:text-sm leading-snug text-slate-800 dark:text-slate-100 max-h-16 overflow-y-auto pr-1">
            {sentences.map((s, idx) => (
              <span
                key={idx}
                className={
                  idx === activeSentenceIndex && (isPlaying || isPaused)
                    ? 'bg-amber-200 dark:bg-amber-700/70 text-slate-950 dark:text-white px-0.5 font-semibold'
                    : idx === activeSentenceIndex
                      ? 'font-semibold'
                      : 'text-slate-500 dark:text-slate-400'
                }
              >
                {s}{' '}
              </span>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
