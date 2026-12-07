import React, { useState } from 'react';
import {
  Download,
  KeyRound,
  Printer,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { APP_NAME, APP_REGION } from '../config';
import type { AppSettings, ExamSessionLog } from '../types/curriculum';
import {
  clearExamLogs,
  exportExamLogsToCsv,
  loadExamLogs,
} from '../utils/storage';

interface Props {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onClickSound: () => void;
}

export function TeacherPage({ settings, onUpdateSettings, onClickSound }: Props) {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  const [logs, setLogs] = useState<ExamSessionLog[]>(() => loadExamLogs());
  const [newPin, setNewPin] = useState(settings.teacherPin);
  const [savedMsg, setSavedMsg] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    onClickSound();
    if (pin.trim() === settings.teacherPin) {
      setUnlocked(true);
      setErr('');
      setLogs(loadExamLogs());
    } else {
      setErr('PIN Guru tidak cocok. PIN bawaan adalah 1234.');
    }
  };

  if (!unlocked) {
    return (
      <div className="max-w-md mx-auto block-panel p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5">
          <KeyRound className="w-6 h-6 text-amber-600" />
          <h1 className="font-pixel text-lg text-slate-900 dark:text-white">
            Mode Guru
          </h1>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Masukkan PIN Guru untuk membuka laporan sesi Mode Ujian Aman, ekspor CSV, cetak laporan
          A4, dan pengaturan pengamanan ujian.
        </p>
        <form onSubmit={handleLogin} className="space-y-3">
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Masukkan PIN Guru (default: 1234)"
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
      {/* Control Panel */}
      <section className="no-print block-panel p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-pixel text-xl text-slate-900 dark:text-white">
              Dasbor &amp; Laporan Guru
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {logs.length} sesi ujian tersimpan di perangkat ini (localStorage).
            </p>
          </div>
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
        </div>

        {/* Pengaturan Ujian */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-200 dark:border-slate-700 text-sm">
          <label>
            <span className="font-bold block mb-1">Ubah PIN Guru</span>
            <input
              type="text"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              className="w-full px-3 py-2 border-2 border-slate-600 bg-white dark:bg-slate-900 font-code"
            />
          </label>
          <label>
            <span className="font-bold block mb-1">Batas Pelanggaran (kunci otomatis)</span>
            <input
              type="number"
              min={1}
              max={10}
              value={settings.maxViolations}
              onChange={(e) =>
                onUpdateSettings({ maxViolations: Math.max(1, Math.min(10, Number(e.target.value) || 3)) })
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
                onUpdateSettings({ examMinutes: Math.max(5, Math.min(90, Number(e.target.value) || 25)) })
              }
              className="w-full px-3 py-2 border-2 border-slate-600 bg-white dark:bg-slate-900 font-code"
            />
          </label>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (newPin.trim().length < 4) {
                setSavedMsg('PIN minimal 4 karakter.');
                return;
              }
              onUpdateSettings({ teacherPin: newPin.trim() });
              setSavedMsg('Pengaturan PIN & ujian disimpan.');
              window.setTimeout(() => setSavedMsg(''), 3000);
            }}
            className="block-btn block-btn-amber text-xs py-1.5 min-h-[38px]"
          >
            Simpan PIN Baru
          </button>
          {savedMsg && <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{savedMsg}</span>}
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

      {/* Panduan Keamanan Perangkat & Opsi Server (BAGIAN 15.2) */}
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
          <li><strong>Opsi Backend Terpusat (opsional):</strong> Untuk menyimpan kunci jawaban di server dan merekap nilai seluruh kelas secara otomatis, sambungkan ke Firebase Firestore + Cloud Functions atau Cloud Run dengan endpoint penilaian <span className="font-code">POST /api/grade</span> (lihat <span className="font-code">README.md</span>).</li>
        </ul>
      </section>
    </div>
  );
}
