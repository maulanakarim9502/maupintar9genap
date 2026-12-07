import {
  DEFAULT_EXAM_MINUTES,
  DEFAULT_MAX_VIOLATIONS,
  DEFAULT_TEACHER_PIN,
  STORAGE_KEYS,
} from '../config';
import type {
  ActiveExamState,
  AppSettings,
  ExamSessionLog,
  SubBabProgress,
} from '../types/curriculum';

export const DEFAULT_SETTINGS: AppSettings = {
  darkMode: false,
  fontSize: 'md',
  soundEffects: true,
  voiceEnabled: true,
  voiceMuted: false,
  voiceRate: 'normal',
  teacherPin: DEFAULT_TEACHER_PIN,
  maxViolations: DEFAULT_MAX_VIOLATIONS,
  examMinutes: DEFAULT_EXAM_MINUTES,
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

export function loadProgress(): Record<string, SubBabProgress> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROGRESS);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function saveProgress(map: Record<string, SubBabProgress>): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function markMateriDibaca(key: string): Record<string, SubBabProgress> {
  const all = loadProgress();
  const prev = all[key];
  all[key] = {
    key,
    materiDibaca: true,
    skorTertinggi: prev?.skorTertinggi ?? 0,
    bintang: prev?.bintang ?? 0,
    jumlahPercobaan: prev?.jumlahPercobaan ?? 0,
    terakhirDikerjakan: prev?.terakhirDikerjakan ?? new Date().toISOString(),
  };
  saveProgress(all);
  return all;
}

export function calculateStars(score: number): 0 | 1 | 2 | 3 {
  if (score >= 85) return 3;
  if (score >= 70) return 2;
  if (score >= 50) return 1;
  return 0;
}

export function recordQuizScore(key: string, score: number): Record<string, SubBabProgress> {
  const all = loadProgress();
  const prev = all[key];
  const best = Math.max(prev?.skorTertinggi ?? 0, score);
  all[key] = {
    key,
    materiDibaca: true,
    skorTertinggi: best,
    bintang: calculateStars(best),
    jumlahPercobaan: (prev?.jumlahPercobaan ?? 0) + 1,
    terakhirDikerjakan: new Date().toISOString(),
  };
  saveProgress(all);
  return all;
}

export function loadExamLogs(): ExamSessionLog[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.EXAM_LOGS);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function appendExamLog(entry: ExamSessionLog): ExamSessionLog[] {
  const logs = loadExamLogs();
  const next = [entry, ...logs];
  try {
    localStorage.setItem(STORAGE_KEYS.EXAM_LOGS, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function clearExamLogs(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.EXAM_LOGS);
  } catch {
    // ignore
  }
}

export function loadActiveExam(): ActiveExamState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE_EXAM);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveActiveExam(state: ActiveExamState | null): void {
  try {
    if (!state) {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_EXAM);
    } else {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_EXAM, JSON.stringify(state));
    }
  } catch {
    // ignore
  }
}

export function exportExamLogsToCsv(logs: ExamSessionLog[]): void {
  const headers = [
    'ID Sesi',
    'Nama Siswa',
    'Kelas',
    'Mata Pelajaran',
    'Bab',
    'Sub Bab',
    'Waktu Mulai',
    'Waktu Selesai',
    'Durasi (detik)',
    'Benar',
    'Salah',
    'Kosong',
    'Skor',
    'Status',
    'Jumlah Pelanggaran',
    'Rincian Pelanggaran',
    'Indikasi Perlu Cek',
  ];

  const escapeCsv = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = logs.map((l) => [
    l.id,
    l.namaSiswa,
    l.kelas,
    l.mapel,
    l.babJudul,
    l.subBabJudul,
    new Date(l.mulai).toLocaleString('id-ID'),
    new Date(l.selesai).toLocaleString('id-ID'),
    l.durasiDetik,
    l.benar,
    l.salah,
    l.kosong,
    l.skor,
    l.status,
    l.jumlahPelanggaran,
    l.pelanggaran.map((p) => `[${p.waktu}] ${p.jenis}: ${p.keterangan}`).join(' | '),
    l.indikasiMencurigakan.join(' | '),
  ]);

  const csv = [headers, ...rows].map((r) => r.map(escapeCsv).join(',')).join('\r\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `laporan-ujian-kelas9-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
