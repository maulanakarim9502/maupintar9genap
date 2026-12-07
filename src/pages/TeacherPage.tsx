import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Download,
  FileText,
  KeyRound,
  Lock,
  Printer,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { APP_NAME, APP_REGION } from '../config';
import kurikulum from '../data/kurikulum.json';
import { loadSubBab } from '../data/loader';
import type {
  AppSettings,
  ExamSessionLog,
  KurikulumData,
  SubBabContent,
} from '../types/curriculum';
import {
  clearExamLogs,
  exportExamLogsToCsv,
  loadExamLogs,
} from '../utils/storage';
import {
  verifyAnswerKeyPassword,
  verifyTeacherOrPrintPassword,
} from '../utils/accessGate';

const kurData = kurikulum as unknown as KurikulumData;

interface Props {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onClickSound: () => void;
}

type TeacherTab = 'laporan' | 'kunci';

export function TeacherPage({ settings, onUpdateSettings, onClickSound }: Props) {
  // Gerbang 1: Masuk Web Guru (sandi akses guru & cetak)
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');

  // Tab aktif di dalam Mode Guru
  const [activeTab, setActiveTab] = useState<TeacherTab>('laporan');

  // Laporan ujian
  const [logs, setLogs] = useState<ExamSessionLog[]>(() => loadExamLogs());

  // Gerbang 2: Bank Kunci Jawaban (sandi khusus kunci jawaban)
  const [keysUnlocked, setKeysUnlocked] = useState(false);
  const [keyPassword, setKeyPassword] = useState('');
  const [keyErr, setKeyErr] = useState('');

  // Pilihan mapel & sub bab untuk Kunci Jawaban
  const [selectedMapelId, setSelectedMapelId] = useState<string>(kurData.mapel[0]?.id ?? 'pai');
  const subBabOptions = useMemo(() => {
    const m = kurData.mapel.find((x) => x.id === selectedMapelId);
    if (!m) return [];
    return m.bab.flatMap((b) =>
      b.subBab.map((s) => ({
        key: `${m.id}/${b.id}/${s.id}`,
        label: `Bab ${b.no}.${s.no} — ${s.judul}`,
      }))
    );
  }, [selectedMapelId]);

  const [selectedSubKey, setSelectedSubKey] = useState<string>('pai/bab-6/sub-1');
  const [keyContent, setKeyContent] = useState<SubBabContent | null>(null);
  const [loadingKey, setLoadingKey] = useState(false);
  const [keySection, setKeySection] = useState<'semua' | 'pilgan' | 'uraian'>('semua');

  useEffect(() => {
    if (subBabOptions.length > 0 && !subBabOptions.some((o) => o.key === selectedSubKey)) {
      setSelectedSubKey(subBabOptions[0].key);
    }
  }, [subBabOptions, selectedSubKey]);

  useEffect(() => {
    if (!unlocked || !keysUnlocked || !selectedSubKey) return;
    let alive = true;
    setLoadingKey(true);
    loadSubBab(selectedSubKey).then((res) => {
      if (!alive) return;
      setKeyContent(res);
      setLoadingKey(false);
    });
    return () => {
      alive = false;
    };
  }, [unlocked, keysUnlocked, selectedSubKey]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    onClickSound();
    if (verifyTeacherOrPrintPassword(password)) {
      setUnlocked(true);
      setErr('');
      setPassword('');
      setLogs(loadExamLogs());
    } else {
      setErr('Sandi Mode Guru tidak cocok.');
    }
  };

  const handleUnlockKeys = (e: React.FormEvent) => {
    e.preventDefault();
    onClickSound();
    if (verifyAnswerKeyPassword(keyPassword)) {
      setKeysUnlocked(true);
      setKeyErr('');
      setKeyPassword('');
    } else {
      setKeyErr('Sandi Kunci Jawaban tidak cocok.');
    }
  };

  const handleLockAll = () => {
    onClickSound();
    setKeysUnlocked(false);
    setKeyContent(null);
    setUnlocked(false);
    setPassword('');
    setKeyPassword('');
    setActiveTab('laporan');
  };

  if (!unlocked) {
    return (
      <div className="no-print max-w-md mx-auto block-panel p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5">
          <Lock className="w-6 h-6 text-amber-600" />
          <h1 className="font-pixel text-lg text-slate-900 dark:text-white">
            Mode Guru Terkunci
          </h1>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Masukkan sandi guru untuk membuka laporan Mode Ujian Aman, ekspor CSV, pengaturan ujian,
          dan akses halaman kunci jawaban.
        </p>
        <form onSubmit={handleLogin} className="space-y-3">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan sandi guru"
            autoComplete="current-password"
            className="w-full px-3 py-2.5 border-2 border-slate-700 dark:border-slate-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
          />
          {err && <p className="text-xs text-red-600 font-bold">{err}</p>}
          <button type="submit" className="w-full block-btn block-btn-primary text-sm">
            Masuk Mode Guru
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Navigasi Tab Mode Guru */}
      <section className="no-print block-panel p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-pixel text-xl text-slate-900 dark:text-white">
              Dasbor &amp; Web Guru
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {logs.length} sesi ujian tersimpan di perangkat ini · 31 sub bab tersedia.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLockAll}
            className="block-btn text-xs sm:text-sm"
          >
            <Lock className="w-4 h-4" />
            Kunci Mode Guru
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Menu Mode Guru"
          className="flex flex-wrap gap-2 pt-3 border-t border-slate-200 dark:border-slate-700"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'laporan'}
            onClick={() => {
              onClickSound();
              setActiveTab('laporan');
            }}
            className={`px-4 py-2.5 text-xs sm:text-sm font-bold border-2 flex items-center gap-2 cursor-pointer min-h-[42px] ${
              activeTab === 'laporan'
                ? 'bg-emerald-700 text-white border-emerald-950'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-400 dark:border-slate-600'
            }`}
          >
            <FileText className="w-4 h-4" />
            Laporan &amp; Pengaturan Ujian
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'kunci'}
            onClick={() => {
              onClickSound();
              setActiveTab('kunci');
            }}
            className={`px-4 py-2.5 text-xs sm:text-sm font-bold border-2 flex items-center gap-2 cursor-pointer min-h-[42px] ${
              activeTab === 'kunci'
                ? 'bg-amber-600 text-white border-amber-950'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-400 dark:border-slate-600'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            Bank Kunci Jawaban {keysUnlocked ? '(Terbuka)' : '(Terkunci)'}
          </button>
        </div>
      </section>

      {/* TAB 1: LAPORAN & PENGATURAN UJIAN */}
      {activeTab === 'laporan' && (
        <>
          <section className="no-print block-panel p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={logs.length === 0}
                onClick={() => {
                  onClickSound();
                  exportExamLogsToCsv(logs);
                }}
                className="block-btn block-btn-primary text-xs sm:text-sm"
              >
                <Download className="w-4 h-4" />
                Ekspor CSV
              </button>
              <button
                type="button"
                onClick={() => {
                  onClickSound();
                  window.print();
                }}
                className="block-btn block-btn-sky text-xs sm:text-sm"
              >
                <Printer className="w-4 h-4" />
                Cetak Laporan (A4 TNR 11)
              </button>
              {logs.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onClickSound();
                    clearExamLogs();
                    setLogs([]);
                  }}
                  className="block-btn block-btn-danger text-xs sm:text-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  Hapus Log
                </button>
              )}
            </div>

            {/* Pengaturan Ujian */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-700 text-sm">
              <label>
                <span className="font-bold block mb-1">Batas Pelanggaran (kunci otomatis)</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={settings.maxViolations}
                  onChange={(e) =>
                    onUpdateSettings({
                      maxViolations: Math.max(1, Math.min(10, Number(e.target.value) || 3)),
                    })
                  }
                  className="w-full px-3 py-2 border-2 border-slate-600 bg-white dark:bg-slate-900 font-code"
                />
              </label>
              <label>
                <span className="font-bold block mb-1">Durasi Default Ujian (menit)</span>
                <input
                  type="number"
                  min={5}
                  max={90}
                  value={settings.examMinutes}
                  onChange={(e) =>
                    onUpdateSettings({
                      examMinutes: Math.max(5, Math.min(90, Number(e.target.value) || 25)),
                    })
                  }
                  className="w-full px-3 py-2 border-2 border-slate-600 bg-white dark:bg-slate-900 font-code"
                />
              </label>
            </div>
          </section>

          {/* Printable A4 Report */}
          <div className="print-sheet">
            <h1>LAPORAN HASIL MODE UJIAN AMAN — KELAS IX SEMESTER GENAP</h1>
            <p style={{ fontSize: '10pt' }}>
              {APP_NAME} · {APP_REGION} · Dicetak: {new Date().toLocaleString('id-ID')}
            </p>

            {logs.length === 0 ? (
              <p style={{ marginTop: '12pt', fontStyle: 'italic' }}>
                Belum ada sesi ujian pilihan ganda yang tersimpan pada perangkat ini.
              </p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>No</th>
                    <th>Nama / Kelas</th>
                    <th>Mapel &amp; Sub Bab</th>
                    <th>Skor</th>
                    <th>B/S/K</th>
                    <th>Durasi</th>
                    <th>Status &amp; Pelanggaran</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((l, idx) => (
                    <tr key={l.id}>
                      <td>{idx + 1}</td>
                      <td>
                        <strong>{l.namaSiswa}</strong>
                        <br />
                        Kelas {l.kelas}
                      </td>
                      <td>
                        {l.mapel}
                        <br />
                        {l.subBabJudul}
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{l.skor}</td>
                      <td style={{ textAlign: 'center' }}>
                        {l.benar}/{l.salah}/{l.kosong}
                      </td>
                      <td style={{ textAlign: 'center' }}>{Math.round(l.durasiDetik / 60)} mnt</td>
                      <td>
                        {l.status} · <strong>{l.jumlahPelanggaran} pelanggaran</strong>
                        {l.pelanggaran.length > 0 && (
                          <div style={{ fontSize: '9pt', marginTop: '2pt' }}>
                            {l.pelanggaran.map((p) => `[${p.waktu}] ${p.jenis}`).join(', ')}
                          </div>
                        )}
                        {l.indikasiMencurigakan.length > 0 && (
                          <div style={{ fontSize: '9pt', fontStyle: 'italic', marginTop: '2pt' }}>
                            Catatan: {l.indikasiMencurigakan.join(' ')}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Panduan Keamanan Perangkat & Opsi Server */}
          <section className="no-print block-panel p-5 sm:p-6 space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-600" />
              <h2 className="font-pixel text-base text-slate-900 dark:text-white">
                Panduan Penguncian Perangkat &amp; Opsi Server Guru
              </h2>
            </div>
            <p className="text-slate-700 dark:text-slate-200">
              Browser web biasa tidak dapat memblokir tombol Home, kamera, notifikasi OS, atau
              perangkat kedua. Untuk ujian resmi di kelas/lab, kombinasikan aplikasi ini dengan:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-200">
              <li><strong>HP Android:</strong> Aktifkan <em>Screen Pinning / Sematkan Aplikasi</em> di Pengaturan Keamanan sebelum siswa mulai.</li>
              <li><strong>iPad / iPhone:</strong> Aktifkan <em>Guided Access / Akses Terpandu</em> (klik tombol samping/Home 3×).</li>
              <li><strong>Chromebook:</strong> Gunakan <em>Managed Kiosk Mode</em> pada konsol Google Workspace for Education.</li>
              <li><strong>Laptop Windows / macOS:</strong> Gunakan <em>Safe Exam Browser (SEB)</em> diarahkan ke URL aplikasi ini.</li>
            </ul>
          </section>
        </>
      )}

      {/* TAB 2: BANK KUNCI JAWABAN (TERKUNCI SANDI KHUSUS) */}
      {activeTab === 'kunci' && (
        <>
          {!keysUnlocked ? (
            <div className="no-print max-w-md mx-auto block-panel p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5">
                <KeyRound className="w-6 h-6 text-amber-600" />
                <h2 className="font-pixel text-base text-slate-900 dark:text-white">
                  Sandi Khusus Kunci Jawaban
                </h2>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Seluruh kunci jawaban pilihan ganda, pembahasan, dan pedoman penskoran uraian
                hanya dapat dibuka di halaman ini dengan sandi khusus.
              </p>
              <form onSubmit={handleUnlockKeys} className="space-y-3">
                <input
                  type="password"
                  value={keyPassword}
                  onChange={(e) => setKeyPassword(e.target.value)}
                  placeholder="Masukkan sandi khusus kunci jawaban"
                  autoComplete="off"
                  className="w-full px-3 py-2.5 border-2 border-slate-700 dark:border-slate-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
                {keyErr && <p className="text-xs text-red-600 font-bold">{keyErr}</p>}
                <button type="submit" className="w-full block-btn block-btn-amber text-sm">
                  Buka Kunci Jawaban
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Kontrol Pilih Mapel & Sub Bab */}
              <section className="no-print block-panel p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                    <h2 className="font-pixel text-base text-slate-900 dark:text-white">
                      Kunci Jawaban &amp; Pembahasan (Khusus Guru)
                    </h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={!keyContent}
                      onClick={() => {
                        onClickSound();
                        window.print();
                      }}
                      className="block-btn block-btn-sky text-xs sm:text-sm"
                    >
                      <Printer className="w-4 h-4" />
                      Cetak Kunci (A4 TNR 11)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClickSound();
                        setKeysUnlocked(false);
                        setKeyContent(null);
                      }}
                      className="block-btn block-btn-danger text-xs sm:text-sm"
                    >
                      <Lock className="w-4 h-4" />
                      Sembunyikan &amp; Kunci
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs sm:text-sm">
                  <label>
                    <span className="font-bold block mb-1">Mata Pelajaran</span>
                    <select
                      value={selectedMapelId}
                      onChange={(e) => {
                        onClickSound();
                        setSelectedMapelId(e.target.value);
                      }}
                      className="w-full px-3 py-2 border-2 border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    >
                      {kurData.mapel.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.nama}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="md:col-span-2">
                    <span className="font-bold block mb-1">Sub Bab</span>
                    <select
                      value={selectedSubKey}
                      onChange={(e) => {
                        onClickSound();
                        setSelectedSubKey(e.target.value);
                      }}
                      className="w-full px-3 py-2 border-2 border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    >
                      {subBabOptions.map((o) => (
                        <option key={o.key} value={o.key}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="flex flex-wrap gap-1.5 text-xs">
                  {(
                    [
                      { id: 'semua', label: 'Semua (20 PG + 10 Uraian)' },
                      { id: 'pilgan', label: 'Pilihan Ganda (20)' },
                      { id: 'uraian', label: 'Uraian (10)' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onClickSound();
                        setKeySection(opt.id);
                      }}
                      className={`px-3 py-1.5 font-bold border-2 cursor-pointer ${
                        keySection === opt.id
                          ? 'bg-emerald-700 text-white border-emerald-950'
                          : 'bg-slate-100 dark:bg-slate-800 border-slate-400 dark:border-slate-600'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </section>

              {/* Lembar Kunci Jawaban (Tampil di layar & siap cetak A4 TNR 11) */}
              {loadingKey || !keyContent ? (
                <div className="block-panel p-8 text-center text-sm font-bold">
                  Memuat kunci jawaban...
                </div>
              ) : (
                <div className="print-sheet">
                  <h1>KUNCI JAWABAN &amp; PEMBAHASAN (RAHASIA GURU)</h1>
                  <p style={{ fontSize: '10pt', marginBottom: '10pt' }}>
                    <strong>{keyContent.mapel}</strong> · Bab {keyContent.babNo}:{' '}
                    {keyContent.babJudul} — Sub Bab {keyContent.subBabNo}: {keyContent.subBabJudul}
                    <br />
                    {APP_NAME} · {APP_REGION}
                  </p>

                  {(keySection === 'semua' || keySection === 'pilgan') && (
                    <div style={{ marginBottom: '16pt' }}>
                      <h2>A. Kunci Jawaban 20 Soal Pilihan Ganda</h2>
                      <table>
                        <thead>
                          <tr>
                            <th style={{ width: '6%' }}>No</th>
                            <th style={{ width: '34%' }}>Ringkasan Soal</th>
                            <th style={{ width: '8%' }}>Kunci</th>
                            <th style={{ width: '20%' }}>Jawaban Benar</th>
                            <th style={{ width: '32%' }}>Pembahasan</th>
                          </tr>
                        </thead>
                        <tbody>
                          {keyContent.pilgan.map((q, idx) => (
                            <tr key={q.id}>
                              <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                              <td>{q.soal}</td>
                              <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{q.kunci}</td>
                              <td>{q.pilihan[q.kunci]}</td>
                              <td>{q.pembahasan}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {(keySection === 'semua' || keySection === 'uraian') && (
                    <div>
                      <h2>B. Kunci Jawaban &amp; Pedoman Penskoran 10 Soal Uraian (Total 100)</h2>
                      <table>
                        <thead>
                          <tr>
                            <th style={{ width: '6%' }}>No</th>
                            <th style={{ width: '28%' }}>Soal</th>
                            <th style={{ width: '8%' }}>Skor</th>
                            <th style={{ width: '34%' }}>Kunci Jawaban</th>
                            <th style={{ width: '24%' }}>Pedoman Penskoran</th>
                          </tr>
                        </thead>
                        <tbody>
                          {keyContent.uraian.map((u, idx) => (
                            <tr key={u.id}>
                              <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                              <td>{u.soal}</td>
                              <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{u.skor}</td>
                              <td>{u.kunci}</td>
                              <td>{u.pedoman}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
