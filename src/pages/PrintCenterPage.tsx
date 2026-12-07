import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckSquare, Download, Lock, Printer, Square } from 'lucide-react';
import { loadAllAvailableSubBab } from '../data/loader';
import type { SubBabContent } from '../types/curriculum';
import { useVoice } from '../utils/voiceContext';
import { verifyTeacherOrPrintPassword } from '../utils/accessGate';
import { PrintDocument, type PrintDocType, type PrintOptions } from '../components/PrintDocument';

interface Props {
  onClickSound: () => void;
}

export function PrintCenterPage({ onClickSound }: Props) {
  const [params] = useSearchParams();
  const { speakClip, stop } = useVoice();

  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState('');
  const [authErr, setAuthErr] = useState('');

  const [allItems, setAllItems] = useState<SubBabContent[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [docType, setDocType] = useState<PrintDocType>(
    (params.get('type') as PrintDocType) || 'paket-hafalan'
  );
  const [includeRewriteSheet, setIncludeRewriteSheet] = useState(true);
  const [includeCombinedUraian, setIncludeCombinedUraian] = useState(false);
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('IX - ');
  const [dateText, setDateText] = useState(
    new Date().toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' })
  );

  useEffect(() => {
    if (!unlocked) return;
    setLoading(true);
    speakClip('layarCetak');
    loadAllAvailableSubBab().then((list) => {
      setAllItems(list);
      const paramKey = params.get('key');
      if (paramKey && list.some((i) => i.key === paramKey)) {
        setSelectedKeys([paramKey]);
      } else if (list.length > 0) {
        setSelectedKeys([list[0].key]);
      }
      setLoading(false);
    });
  }, [unlocked, params, speakClip]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    onClickSound();
    if (verifyTeacherOrPrintPassword(password)) {
      setUnlocked(true);
      setAuthErr('');
      setPassword('');
    } else {
      setAuthErr('Sandi salah. Akses Pusat Cetak ditolak.');
    }
  };

  if (!unlocked) {
    return (
      <div className="no-print max-w-md mx-auto block-panel p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5">
          <Lock className="w-6 h-6 text-amber-600" />
          <h1 className="font-pixel text-lg text-slate-900 dark:text-white">
            Pusat Cetak Terkunci
          </h1>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Masukkan sandi akses untuk membuka Pusat Cetak A4 &amp; Paket Belajar Hafalan.
        </p>
        <form onSubmit={handleUnlock} className="space-y-3">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan sandi akses cetak"
            autoComplete="current-password"
            className="w-full px-3 py-2.5 border-2 border-slate-700 dark:border-slate-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
          />
          {authErr && <p className="text-xs text-red-600 font-bold">{authErr}</p>}
          <button type="submit" className="w-full block-btn block-btn-primary text-sm">
            Buka Pusat Cetak
          </button>
        </form>
      </div>
    );
  }

  const toggleKey = (key: string) => {
    onClickSound();
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const selectedItems = allItems.filter((i) => selectedKeys.includes(i.key));

  const options: PrintOptions = {
    type: docType,
    includeKeys: false,
    includeRewriteSheet,
    includeCombinedUraian,
    studentName,
    studentClass,
    dateText,
  };

  const handlePrint = () => {
    onClickSound();
    stop(); // Ensure MauPintar never speaks while printing (BAGIAN 16.4)
    window.setTimeout(() => window.print(), 120);
  };

  return (
    <div className="space-y-6">
      {/* Control Panel (hidden during print) */}
      <section className="no-print block-panel p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-pixel text-xl sm:text-2xl text-slate-900 dark:text-white">
              Pusat Cetak A4 &amp; Paket Hafalan
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Standar cetak: Kertas A4 potret (210 × 297 mm), margin 20/15/20/20 mm, font Times New
              Roman 11 pt, latar putih polos hemat tinta.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={selectedItems.length === 0}
              onClick={handlePrint}
              className="block-btn block-btn-primary text-sm"
            >
              <Printer className="w-4 h-4" />
              Cetak Sekarang
            </button>
            <button
              type="button"
              disabled={selectedItems.length === 0}
              onClick={handlePrint}
              className="block-btn block-btn-sky text-sm"
              title="Pilih 'Save as PDF' / 'Simpan sebagai PDF' pada dialog cetak browser"
            >
              <Download className="w-4 h-4" />
              Simpan sebagai PDF
            </button>
            <button
              type="button"
              onClick={() => {
                onClickSound();
                setUnlocked(false);
              }}
              className="block-btn text-sm"
            >
              <Lock className="w-4 h-4" />
              Kunci
            </button>
          </div>
        </div>

        {/* Pilih Jenis Dokumen */}
        <div className="space-y-2">
          <div className="text-xs font-extrabold text-slate-900 dark:text-white">
            1. Pilih Jenis Dokumen
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {(
              [
                { id: 'paket-hafalan', label: 'Paket Belajar Hafalan', desc: 'Sampul + Materi + 10 Uraian' },
                { id: 'materi', label: 'Materi Lengkap', desc: 'Bacaan, tabel, gambar, Hafalkan' },
                { id: 'uraian', label: 'Soal Uraian', desc: '10 soal + garis menulis jawaban' },
                { id: 'pilgan', label: 'Soal Pilihan Ganda', desc: '20 soal A–D per sub bab' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  onClickSound();
                  setDocType(opt.id);
                }}
                className={`p-3 text-left border-[3px] cursor-pointer ${
                  docType === opt.id
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-700 text-slate-950 dark:text-white'
                    : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'
                }`}
              >
                <div className="font-bold text-sm">{opt.label}</div>
                <div className="text-xs text-slate-600 dark:text-slate-300">{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Pilih Sub Bab */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-slate-900 dark:text-white">
              2. Pilih Sub Bab ({selectedKeys.length}/{allItems.length} dipilih)
            </span>
            <div className="flex gap-2 text-xs">
              <button
                type="button"
                onClick={() => setSelectedKeys(allItems.map((i) => i.key))}
                className="underline font-bold text-emerald-700 dark:text-emerald-400 cursor-pointer"
              >
                Pilih Semua
              </button>
              <button
                type="button"
                onClick={() => setSelectedKeys([])}
                className="underline font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Kosongkan
              </button>
            </div>
          </div>

          {loading ? (
            <p className="text-sm">Memuat daftar sub bab...</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {allItems.map((item) => {
                const checked = selectedKeys.includes(item.key);
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleKey(item.key)}
                    className={`p-2.5 text-left border-2 flex items-start gap-2 cursor-pointer text-xs ${
                      checked
                        ? 'bg-sky-50 dark:bg-sky-950/40 border-sky-700 text-slate-900 dark:text-white'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-sky-700 dark:text-sky-400 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <span>
                      <strong className="block">{item.mapel} (Bab {item.babNo})</strong>
                      Sub Bab {item.subBabNo}: {item.subBabJudul}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Identitas & Opsi Tambahan */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-700">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <label>
              <span className="font-bold block mb-1">Nama Siswa (opsional)</span>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Kosongkan u/ tulis tangan"
                className="w-full px-2.5 py-2 border-2 border-slate-500 bg-white dark:bg-slate-900"
              />
            </label>
            <label>
              <span className="font-bold block mb-1">Kelas</span>
              <input
                type="text"
                value={studentClass}
                onChange={(e) => setStudentClass(e.target.value)}
                className="w-full px-2.5 py-2 border-2 border-slate-500 bg-white dark:bg-slate-900"
              />
            </label>
            <label>
              <span className="font-bold block mb-1">Tanggal</span>
              <input
                type="text"
                value={dateText}
                onChange={(e) => setDateText(e.target.value)}
                className="w-full px-2.5 py-2 border-2 border-slate-500 bg-white dark:bg-slate-900"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            {docType === 'paket-hafalan' && (
              <>
                <label className="flex items-center gap-2 cursor-pointer font-semibold">
                  <input
                    type="checkbox"
                    checked={includeRewriteSheet}
                    onChange={(e) => setIncludeRewriteSheet(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600"
                  />
                  Sertakan Lembar &quot;Tulis Ulang Materi&quot; (bergaris + kata kunci)
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-semibold">
                  <input
                    type="checkbox"
                    checked={includeCombinedUraian}
                    onChange={(e) => setIncludeCombinedUraian(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600"
                  />
                  Tambahkan Gabungan Uraian di Akhir Paket
                </label>
              </>
            )}
          </div>
        </div>

        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          Tips cetak PDF: Pada dialog cetak browser, pilih ukuran kertas <strong>A4</strong>,
          margin <strong>Default</strong>, dan matikan &quot;Headers and footers&quot; browser agar
          margin 20/15/20/20 mm tetap rapi. Kunci jawaban tidak disertakan di halaman ini dan hanya
          tersedia di menu <strong>Mode Guru</strong> dengan sandi khusus.
        </p>
      </section>

      {/* Live Print Preview */}
      <div>
        <div className="no-print text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 text-center">
          Pratinjau Kertas A4 (Times New Roman 11 pt)
        </div>
        <PrintDocument items={selectedItems} options={options} />
      </div>
    </div>
  );
}
