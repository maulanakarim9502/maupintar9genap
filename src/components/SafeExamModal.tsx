import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  KeyRound,
  Maximize2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Shuffle,
  XCircle,
} from 'lucide-react';
import { gradePilganSession, loadPilganTanpaKunci } from '../data/loader';
import type {
  ActiveExamState,
  AppSettings,
  ExamSessionLog,
  PilihanGandaItem,
  PilihanGandaTanpaKunci,
  ViolationRecord,
} from '../types/curriculum';
import { playClickSfx, playSuccessSfx, playWarnSfx } from '../utils/sfx';
import { verifyTeacherOrPrintPassword } from '../utils/accessGate';
import {
  appendExamLog,
  calculateStars,
  loadActiveExam,
  recordQuizScore,
  saveActiveExam,
} from '../utils/storage';
import { useVoice } from '../utils/voiceContext';
import { PixelChest, PixelHeart, PixelStar } from './PixelIcons';

interface Props {
  subBabKey: string;
  settings: AppSettings;
  resumedState?: ActiveExamState | null;
  onExit: () => void;
  onScoreRecorded: () => void;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatTimer(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

type GradedResult = {
  log: ExamSessionLog;
  detail: Array<
    PilihanGandaItem & {
      jawabanSiswa?: 'A' | 'B' | 'C' | 'D';
      statusBenar: boolean;
    }
  >;
};

export function SafeExamModal({
  subBabKey,
  settings,
  resumedState,
  onExit,
  onScoreRecorded,
}: Props) {
  const { speakClip, setExamSilence } = useVoice();

  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState<{
    mapel: string;
    babNo: number;
    babJudul: string;
    subBabNo: number;
    subBabJudul: string;
  } | null>(null);
  const [questions, setQuestions] = useState<PilihanGandaTanpaKunci[]>([]);

  // Phase: intro -> running -> result
  const [phase, setPhase] = useState<'intro' | 'running' | 'result'>(
    resumedState ? 'running' : 'intro'
  );
  const [namaSiswa, setNamaSiswa] = useState(resumedState?.namaSiswa ?? '');
  const [kelas, setKelas] = useState(resumedState?.kelas ?? '9A');
  const [useTimer, setUseTimer] = useState(true);
  const [formError, setFormError] = useState('');

  const [examState, setExamState] = useState<ActiveExamState | null>(resumedState ?? null);
  const [remainingSec, setRemainingSec] = useState<number>(settings.examMinutes * 60);
  const [pausedOverlay, setPausedOverlay] = useState<{
    message: string;
    level: 1 | 2 | 3;
  } | null>(
    resumedState
      ? {
          message:
            'Sesi ujian sebelumnya belum selesai. Masuk kembali ke layar penuh untuk melanjutkan.',
          level: resumedState.locked ? 3 : resumedState.violations.length >= 2 ? 2 : 1,
        }
      : null
  );
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [teacherPinInput, setTeacherPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [result, setResult] = useState<GradedResult | null>(null);

  const lastViolationTsRef = useRef<number>(0);
  const initialSizeRef = useRef<{ w: number; h: number }>({
    w: typeof window !== 'undefined' ? window.innerWidth : 1024,
    h: typeof window !== 'undefined' ? window.innerHeight : 768,
  });
  const containerRef = useRef<HTMLDivElement | null>(null);
  const finalizingRef = useRef(false);

  // Load questions WITHOUT answer keys (BAGIAN 15.1g)
  useEffect(() => {
    let active = true;
    setLoading(true);
    loadPilganTanpaKunci(subBabKey).then((res) => {
      if (!active) return;
      if (res) {
        setMeta(res.meta);
        setQuestions(res.soal);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [subBabKey]);

  // Intro voice guidance
  useEffect(() => {
    if (phase === 'intro' && !loading) {
      setExamSilence(false);
      speakClip('ujianPembuka');
    } else if (phase === 'running') {
      // MauPintar stays SILENT while student answers questions (BAGIAN 16.4)
      setExamSilence(true);
    } else if (phase === 'result') {
      setExamSilence(false);
    }
    return () => {
      setExamSilence(false);
    };
  }, [phase, loading, speakClip, setExamSilence]);

  const requestFullscreenSafe = useCallback(async () => {
    try {
      const el = containerRef.current || document.documentElement;
      if (!document.fullscreenElement && el.requestFullscreen) {
        await el.requestFullscreen();
      }
      initialSizeRef.current = { w: window.innerWidth, h: window.innerHeight };
    } catch {
      // Some sandboxed iframes/iOS Safari restrict Fullscreen API; keep running with other guards
    }
  }, []);

  const exitFullscreenSafe = useCallback(() => {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  const finishExam = useCallback(
    async (
      current: ActiveExamState,
      status: ExamSessionLog['status']
    ) => {
      if (finalizingRef.current || !meta) return;
      finalizingRef.current = true;

      const graded = await gradePilganSession(current.subBabKey, current.answers);
      if (!graded) {
        finalizingRef.current = false;
        return;
      }

      const endedAt = Date.now();
      const durasiDetik = Math.max(1, Math.round((endedAt - current.startedAt) / 1000));

      // Detect suspicious behavior without accusing directly (BAGIAN 15.1h)
      const indikasi: string[] = [];
      const answeredCount = Object.keys(current.answers).length;
      if (answeredCount >= 10 && durasiDetik / answeredCount < 3.5) {
        indikasi.push(
          `Rata-rata waktu jawab sangat cepat (${(durasiDetik / answeredCount).toFixed(1)} detik/soal).`
        );
      }
      if (current.pasteAttempts > 0) {
        indikasi.push(`Terdeteksi ${current.pasteAttempts} kali percobaan salin/tempel.`);
      }
      if (current.violations.filter((v) => v.jenis === 'kehilangan-fokus' || v.jenis === 'pindah-tab').length >= 2) {
        indikasi.push('Perubahan fokus/tab berulang selama ujian berlangsung.');
      }

      const log: ExamSessionLog = {
        id: current.sessionId,
        namaSiswa: current.namaSiswa,
        kelas: current.kelas,
        subBabKey: current.subBabKey,
        mapel: meta.mapel,
        babJudul: `Bab ${meta.babNo}: ${meta.babJudul}`,
        subBabJudul: `Sub Bab ${meta.subBabNo}: ${meta.subBabJudul}`,
        mulai: new Date(current.startedAt).toISOString(),
        selesai: new Date(endedAt).toISOString(),
        durasiDetik,
        benar: graded.benar,
        salah: graded.salah,
        kosong: graded.kosong,
        totalSoal: graded.totalSoal,
        skor: graded.skor,
        status,
        jumlahPelanggaran: current.violations.length,
        pelanggaran: current.violations,
        indikasiMencurigakan: indikasi,
      };

      appendExamLog(log);
      recordQuizScore(current.subBabKey, graded.skor);
      saveActiveExam(null);
      onScoreRecorded();
      exitFullscreenSafe();

      setExamState(null);
      setPausedOverlay(null);
      setConfirmSubmit(false);
      setResult({ log, detail: graded.detail });
      setPhase('result');
      finalizingRef.current = false;

      if (graded.skor >= 85) {
        playSuccessSfx(settings.soundEffects);
        speakClip('hasilTinggi', true);
      } else if (graded.skor >= 65) {
        playSuccessSfx(settings.soundEffects);
        speakClip('hasilSedang', true);
      } else {
        speakClip('hasilRendah', true);
      }
    },
    [meta, onScoreRecorded, exitFullscreenSafe, settings.soundEffects, speakClip]
  );

  const registerViolation = useCallback(
    (jenis: ViolationRecord['jenis'], keterangan: string) => {
      if (phase !== 'running') return;
      const now = Date.now();
      // Debounce rapid duplicate events (e.g. blur + visibilitychange + fullscreenchange together)
      if (now - lastViolationTsRef.current < 1500) return;
      lastViolationTsRef.current = now;

      setExamState((prev) => {
        if (!prev || prev.locked) return prev;
        const record: ViolationRecord = {
          waktu: new Date(now).toLocaleTimeString('id-ID'),
          jenis,
          keterangan,
        };
        const nextViolations = [...prev.violations, record];
        const count = nextViolations.length;
        const maxV = Math.max(1, settings.maxViolations);
        const isLocked = count >= maxV;

        const next: ActiveExamState = {
          ...prev,
          violations: nextViolations,
          pasteAttempts: jenis === 'salin-tempel' ? prev.pasteAttempts + 1 : prev.pasteAttempts,
          locked: isLocked,
          lockReason: isLocked
            ? `Batas ${maxV} pelanggaran tercapai (${keterangan}).`
            : undefined,
        };
        saveActiveExam(next);
        playWarnSfx(settings.soundEffects);

        if (isLocked) {
          setPausedOverlay({
            message: `Pelanggaran ke-${count}: ${keterangan}. Ujian DIKUNCI dan dapat dikumpulkan otomatis atau dibuka kunci oleh guru.`,
            level: 3,
          });
          speakClip('ujianTerkunci', true);
        } else if (count === maxV - 1) {
          setPausedOverlay({
            message: `PERINGATAN TERAKHIR (Pelanggaran ${count}/${maxV}): ${keterangan}. Satu pelanggaran lagi akan mengunci ujian otomatis.`,
            level: 2,
          });
          speakClip('ujianPeringatan2', true);
        } else {
          setPausedOverlay({
            message: `Peringatan (Pelanggaran ${count}/${maxV}): ${keterangan}. Tetaplah di halaman ujian layar penuh.`,
            level: 1,
          });
          speakClip('ujianPeringatan1', true);
        }

        return next;
      });
    },
    [phase, settings.maxViolations, settings.soundEffects, speakClip]
  );

  // Persist timer & auto-submit when time runs out
  useEffect(() => {
    if (phase !== 'running' || !examState) return;
    if (examState.endAt === 0) return; // untimed optional mode

    const tick = () => {
      const left = Math.ceil((examState.endAt - Date.now()) / 1000);
      setRemainingSec(Math.max(0, left));
      if (left <= 0 && !finalizingRef.current) {
        finishExam(examState, 'waktu-habis');
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [phase, examState, finishExam]);

  // Multi-layer browser security listeners (BAGIAN 15.1 a-f)
  useEffect(() => {
    if (phase !== 'running') return;

    // Trap browser Back button (history/popstate)
    window.history.pushState({ examLock: true }, '', window.location.href);
    const onPopState = () => {
      window.history.pushState({ examLock: true }, '', window.location.href);
      registerViolation('tombol-back', 'Mencoba menekan tombol Kembali (Back) saat ujian.');
    };

    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = 'Ujian sedang berlangsung. Yakin ingin keluar?';
    };

    const onVisibility = () => {
      if (document.hidden) {
        registerViolation('pindah-tab', 'Berpindah tab atau meminimalkan browser.');
      }
    };

    const onBlur = () => {
      registerViolation('kehilangan-fokus', 'Jendela ujian kehilangan fokus (beralih aplikasi/jendela).');
    };

    const onPageHide = () => {
      registerViolation('halaman-ditinggalkan', 'Meninggalkan halaman ujian.');
    };

    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        registerViolation('keluar-fullscreen', 'Keluar dari mode layar penuh.');
      }
    };

    const onResize = () => {
      const dw = Math.abs(window.innerWidth - initialSizeRef.current.w);
      const dh = Math.abs(window.innerHeight - initialSizeRef.current.h);
      if (dw > 180 || dh > 220) {
        registerViolation(
          'ubah-ukuran-jendela',
          'Ukuran jendela berubah drastis (terindikasi split-screen/floating window).'
        );
      }
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const onCopyCutPaste = (e: ClipboardEvent) => {
      e.preventDefault();
      registerViolation('salin-tempel', `Mencoba melakukan ${e.type} teks selama ujian.`);
    };

    const onDragStart = (e: DragEvent) => {
      e.preventDefault();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      const ctrl = e.ctrlKey || e.metaKey;
      const blocked =
        e.key === 'F12' ||
        (ctrl && ['c', 'v', 'x', 'a', 'p', 's', 'u', 'f'].includes(k)) ||
        (ctrl && e.shiftKey && ['i', 'j', 'c'].includes(k));
      if (blocked) {
        e.preventDefault();
        registerViolation('pintasan-terlarang', `Menekan pintasan terlarang (${e.key}).`);
      }
    };

    window.addEventListener('popstate', onPopState);
    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    window.addEventListener('pagehide', onPageHide);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    window.addEventListener('resize', onResize);
    document.addEventListener('contextmenu', onContextMenu);
    document.addEventListener('copy', onCopyCutPaste);
    document.addEventListener('cut', onCopyCutPaste);
    document.addEventListener('paste', onCopyCutPaste);
    document.addEventListener('dragstart', onDragStart);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('beforeunload', onBeforeUnload);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('pagehide', onPageHide);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('contextmenu', onContextMenu);
      document.removeEventListener('copy', onCopyCutPaste);
      document.removeEventListener('cut', onCopyCutPaste);
      document.removeEventListener('paste', onCopyCutPaste);
      document.removeEventListener('dragstart', onDragStart);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [phase, registerViolation]);

  const startNewExam = async (customName?: string, customKelas?: string) => {
    const nm = (customName ?? namaSiswa).trim();
    const kl = (customKelas ?? kelas).trim();
    if (nm.length < 2) {
      setFormError('Masukkan nama lengkap siswa terlebih dahulu (minimal 2 huruf).');
      return;
    }
    setFormError('');
    playClickSfx(settings.soundEffects);

    // Check if an unfinished session already exists for this sub bab
    const existing = loadActiveExam();
    if (existing && existing.subBabKey === subBabKey && !result) {
      setExamState(existing);
      setPhase('running');
      await requestFullscreenSafe();
      return;
    }

    const shuffledQ = shuffleArray(questions.map((q) => q.id));
    const optionOrders: Record<string, ('A' | 'B' | 'C' | 'D')[]> = {};
    questions.forEach((q) => {
      optionOrders[q.id] = shuffleArray(['A', 'B', 'C', 'D']);
    });

    const now = Date.now();
    const fresh: ActiveExamState = {
      sessionId: `UJ-${now.toString(36).toUpperCase()}`,
      namaSiswa: nm,
      kelas: kl || '9',
      subBabKey,
      startedAt: now,
      endAt: useTimer ? now + settings.examMinutes * 60 * 1000 : 0,
      questionOrder: shuffledQ,
      optionOrders,
      answers: {},
      answerTimestamps: {},
      currentIndex: 0,
      violations: [],
      pasteAttempts: 0,
      locked: false,
    };

    saveActiveExam(fresh);
    setExamState(fresh);
    setResult(null);
    setPausedOverlay(null);
    setPhase('running');
    await requestFullscreenSafe();
  };

  const questionMap = useMemo(
    () => new Map(questions.map((q) => [q.id, q])),
    [questions]
  );

  const selectAnswer = (qId: string, origKey: 'A' | 'B' | 'C' | 'D') => {
    if (!examState || examState.locked) return;
    playClickSfx(settings.soundEffects);
    const next: ActiveExamState = {
      ...examState,
      answers: { ...examState.answers, [qId]: origKey },
      answerTimestamps: { ...examState.answerTimestamps, [qId]: Date.now() },
    };
    setExamState(next);
    saveActiveExam(next);
  };

  const goIndex = (idx: number) => {
    if (!examState) return;
    playClickSfx(settings.soundEffects);
    const clamped = Math.max(0, Math.min(examState.questionOrder.length - 1, idx));
    const next = { ...examState, currentIndex: clamped };
    setExamState(next);
    saveActiveExam(next);
  };

  const handleTeacherUnlock = (action: 'resume' | 'stop') => {
    if (!verifyTeacherOrPrintPassword(teacherPinInput)) {
      setPinError('Sandi Guru tidak cocok.');
      return;
    }
    setPinError('');
    setTeacherPinInput('');
    if (!examState) return;

    if (action === 'stop') {
      finishExam(examState, 'dihentikan-guru');
      return;
    }

    const unlocked: ActiveExamState = {
      ...examState,
      locked: false,
      lockReason: undefined,
    };
    saveActiveExam(unlocked);
    setExamState(unlocked);
    setPausedOverlay(null);
    requestFullscreenSafe();
  };

  if (loading || !meta) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-4">
        <div className="block-panel p-6 max-w-sm w-full text-center">
          <p className="font-pixel text-sm">Memuat Mode Ujian Aman...</p>
        </div>
      </div>
    );
  }

  // PHASE 1: INTRO SCREEN
  if (phase === 'intro') {
    return (
      <div
        ref={containerRef}
        className="no-print fixed inset-0 z-50 sandbox-sky overflow-y-auto flex items-center justify-center p-4"
      >
        <div className="relative z-10 block-panel max-w-2xl w-full p-6 sm:p-8 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                Mode Ujian Aman · {meta.mapel}
              </p>
              <h1 className="font-pixel text-lg sm:text-xl text-slate-900 dark:text-white mt-1">
                Sub Bab {meta.subBabNo}: {meta.subBabJudul}
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                {questions.length} Soal Pilihan Ganda · Kunci jawaban terpisah &amp; baru dimuat setelah selesai
              </p>
            </div>
            <ShieldCheck className="w-9 h-9 text-emerald-600 shrink-0" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="font-bold block mb-1">Nama Lengkap Siswa</span>
              <input
                type="text"
                value={namaSiswa}
                onChange={(e) => setNamaSiswa(e.target.value)}
                placeholder="Contoh: Ahmad Rafi Pratama"
                className="w-full px-3 py-2.5 border-2 border-slate-700 dark:border-slate-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </label>
            <label className="block text-sm">
              <span className="font-bold block mb-1">Kelas</span>
              <input
                type="text"
                value={kelas}
                onChange={(e) => setKelas(e.target.value)}
                placeholder="Contoh: 9A"
                className="w-full px-3 py-2.5 border-2 border-slate-700 dark:border-slate-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </label>
          </div>

          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={useTimer}
              onChange={(e) => setUseTimer(e.target.checked)}
              className="w-4 h-4 accent-emerald-600"
            />
            <span>
              Aktifkan timer ujian ({settings.examMinutes} menit) — dapat diubah guru di Pengaturan
            </span>
          </label>

          {formError && (
            <div className="p-3 bg-red-50 dark:bg-red-950/40 border-2 border-red-600 text-red-800 dark:text-red-200 text-sm font-semibold">
              {formError}
            </div>
          )}

          <div className="p-4 block-slot text-xs sm:text-sm space-y-2 text-slate-800 dark:text-slate-200">
            <p className="font-extrabold text-slate-900 dark:text-white">
              Aturan Mode Ujian Aman (Harap Dibaca Jujur):
            </p>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Ujian dimulai dalam <strong>layar penuh (fullscreen)</strong>. Keluar dari layar penuh tercatat sebagai pelanggaran.</li>
              <li>Berpindah tab, berpindah aplikasi, split-screen, menekan Back, atau menyalin/menempel teks otomatis <strong>dijeda &amp; dicatat</strong>.</li>
              <li>Pelanggaran ke-{settings.maxViolations} akan <strong>mengunci ujian otomatis</strong> (hanya bisa dibuka kunci dengan PIN Guru).</li>
              <li>Jika halaman di-refresh, kamu <strong>otomatis kembali ke ujian</strong> yang sama dan waktu tetap berjalan.</li>
              <li>Urutan soal dan pilihan jawaban diacak. Tidak ada akses ke materi, AI, atau tautan keluar selama ujian.</li>
            </ol>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
              Catatan transparansi: aplikasi hanya memantau kejadian di dalam halaman ujian ini (tanpa mengakses kamera, mikrofon, atau file perangkat).
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button type="button" onClick={onExit} className="block-btn text-sm">
              Batal
            </button>
            <button
              type="button"
              onClick={() => startNewExam()}
              className="block-btn block-btn-primary text-sm"
            >
              <Maximize2 className="w-4 h-4" />
              Saya Siap — Mulai Ujian
            </button>
          </div>
        </div>
      </div>
    );
  }

  // PHASE 3: RESULT SCREEN
  if (phase === 'result' && result) {
    const { log, detail } = result;
    const stars = calculateStars(log.skor);
    const heartsFilled = Math.max(0, 3 - log.jumlahPelanggaran);

    return (
      <div className="no-print fixed inset-0 z-50 sandbox-sky overflow-y-auto p-4 sm:p-6">
        <div className="relative z-10 max-w-4xl mx-auto space-y-5 pb-20">
          <div className="block-panel p-6 sm:p-8 text-center space-y-4">
            <div className="flex justify-center">
              <PixelChest size={54} />
            </div>
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
              {log.mapel} · {log.subBabJudul}
            </p>
            <h1 className="font-pixel text-2xl sm:text-3xl text-slate-900 dark:text-white">
              Skor: {log.skor} / 100
            </h1>

            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3].map((n) => (
                <PixelStar key={n} filled={n <= stars} size={32} />
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-slate-700 dark:text-slate-200 font-code">
              <span>Benar: <strong className="text-emerald-700 dark:text-emerald-400">{log.benar}</strong></span>
              <span aria-hidden="true">·</span>
              <span>Salah: <strong className="text-red-700 dark:text-red-400">{log.salah}</strong></span>
              <span aria-hidden="true">·</span>
              <span>Kosong: <strong>{log.kosong}</strong></span>
              <span aria-hidden="true">·</span>
              <span>Durasi: <strong>{formatTimer(log.durasiDetik)}</strong></span>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span>Integritas Ujian:</span>
              {[1, 2, 3].map((n) => (
                <PixelHeart key={n} filled={n <= heartsFilled} size={18} />
              ))}
              <span>({log.jumlahPelanggaran} pelanggaran · status: {log.status})</span>
            </div>

            {log.pelanggaran.length > 0 && (
              <div className="text-left p-3.5 bg-amber-50 dark:bg-amber-950/35 border-2 border-amber-700/60 text-xs space-y-1 max-w-xl mx-auto">
                <p className="font-bold text-amber-900 dark:text-amber-300">
                  Catatan Pelanggaran Tersimpan ke Laporan Guru:
                </p>
                {log.pelanggaran.map((p, i) => (
                  <p key={i} className="font-code">
                    {i + 1}. [{p.waktu}] {p.jenis} — {p.keterangan}
                  </p>
                ))}
              </div>
            )}

            {log.indikasiMencurigakan.length > 0 && (
              <div className="text-left p-3 bg-slate-100 dark:bg-slate-800 border border-slate-400 text-xs max-w-xl mx-auto">
                <p className="font-bold">Catatan Perilaku (Untuk Peninjauan Guru):</p>
                <ul className="list-disc pl-5 mt-1">
                  {log.indikasiMencurigakan.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => startNewExam(log.namaSiswa, log.kelas)}
                className="block-btn block-btn-amber text-sm"
              >
                <Shuffle className="w-4 h-4" />
                Acak Ulang &amp; Ulangi
              </button>
              <button
                type="button"
                onClick={onExit}
                className="block-btn block-btn-primary text-sm"
              >
                Kembali ke Halaman Bab
              </button>
            </div>
          </div>

          {/* Pembahasan lengkap baru dibuka setelah dikumpulkan */}
          <div className="block-panel p-5 sm:p-6 space-y-4">
            <h2 className="font-pixel text-base sm:text-lg text-slate-900 dark:text-white">
              Ringkasan Jawaban Kamu (20 Soal Pilihan Ganda)
            </h2>
            <p className="text-xs sm:text-sm p-3 bg-amber-50 dark:bg-amber-950/35 border-2 border-amber-600/40 text-amber-950 dark:text-amber-200 mb-4">
              Kunci jawaban dan pembahasan lengkap hanya ditampilkan di halaman{' '}
              <strong>Mode Guru (/guru)</strong> dengan sandi khusus.
            </p>
            <div className="space-y-3">
              {detail.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-4 border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-1.5 text-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">
                      Soal {idx + 1} · Level {item.level}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold ${
                        item.statusBenar
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-red-700 dark:text-red-400'
                      }`}
                    >
                      {item.statusBenar ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" /> Benar
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" />{' '}
                          {item.jawabanSiswa ? `Salah (${item.jawabanSiswa})` : 'Kosong'}
                        </>
                      )}
                    </span>
                  </div>
                  <p className="font-medium text-slate-900 dark:text-slate-100">{item.soal}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Jawaban kamu:{' '}
                    <strong>
                      {item.jawabanSiswa
                        ? `${item.jawabanSiswa}. ${item.pilihan[item.jawabanSiswa]}`
                        : 'Tidak dijawab'}
                    </strong>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // PHASE 2: ACTIVE SAFE EXAM
  if (!examState) return null;
  const currentQId = examState.questionOrder[examState.currentIndex];
  const currentQ = questionMap.get(currentQId);
  const currentOptOrder = examState.optionOrders[currentQId] ?? ['A', 'B', 'C', 'D'];
  const displayLabels: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
  const answeredCount = Object.keys(examState.answers).length;
  const maxV = Math.max(1, settings.maxViolations);

  return (
    <div
      ref={containerRef}
      className="no-print exam-protected fixed inset-0 z-50 bg-[#f1f5f9] dark:bg-[#0f172a] text-slate-900 dark:text-slate-100 flex flex-col overflow-hidden"
    >
      {/* Subtle traceable watermark bar (BAGIAN 15.1f) */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none text-[10px] font-code text-slate-500/70 dark:text-slate-400/50 bg-slate-200/70 dark:bg-slate-900/90 px-3 py-1 flex items-center justify-between border-b border-slate-300 dark:border-slate-800"
      >
        <span>
          PESERTA: {examState.namaSiswa.toUpperCase()} ({examState.kelas}) · SESI {examState.sessionId}
        </span>
        <span>{new Date().toLocaleDateString('id-ID')} · MODE UJIAN AMAN</span>
      </div>

      {/* Exam Header */}
      <div className="px-4 py-3 bg-white dark:bg-slate-900 border-b-[3px] border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 truncate">
            {meta.mapel} · Sub Bab {meta.subBabNo}
          </div>
          <div className="font-bold text-sm sm:text-base truncate">{meta.subBabJudul}</div>
        </div>

        <div className="flex items-center gap-4 text-sm font-code shrink-0">
          {examState.endAt > 0 && (
            <div
              className={`flex items-center gap-1.5 font-bold ${
                remainingSec < 180 ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-white'
              }`}
            >
              <Clock className="w-4 h-4" />
              {formatTimer(remainingSec)}
            </div>
          )}
          <div
            className={`flex items-center gap-1 font-bold text-xs ${
              examState.violations.length > 0
                ? 'text-red-700 dark:text-red-400'
                : 'text-emerald-700 dark:text-emerald-400'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            Pelanggaran: {examState.violations.length}/{maxV}
          </div>
          <button
            type="button"
            onClick={() => setConfirmSubmit(true)}
            className="block-btn block-btn-primary text-xs py-1.5 px-3 min-h-[38px]"
          >
            Selesai ({answeredCount}/{examState.questionOrder.length})
          </button>
        </div>
      </div>

      {/* Question Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-5 items-start">
          {/* Active Question Card */}
          <div className="block-panel p-5 sm:p-7 space-y-5">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700 pb-2">
              <span className="font-pixel text-xs text-slate-900 dark:text-white">
                Soal {examState.currentIndex + 1} dari {examState.questionOrder.length}
              </span>
              <span>Tingkat: {currentQ?.level}</span>
            </div>

            {currentQ?.stimulus && (
              <div className="p-3.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-sm leading-relaxed">
                {currentQ.stimulus}
              </div>
            )}

            <p className="text-base sm:text-lg font-semibold leading-relaxed text-slate-900 dark:text-white">
              {currentQ?.soal}
            </p>

            <div className="space-y-2.5">
              {currentQ &&
                currentOptOrder.map((origKey, idx) => {
                  const chosen = examState.answers[currentQ.id] === origKey;
                  const label = displayLabels[idx];
                  return (
                    <button
                      key={origKey}
                      type="button"
                      onClick={() => selectAnswer(currentQ.id, origKey)}
                      className={`w-full text-left p-3.5 border-[3px] transition-colors flex items-start gap-3 cursor-pointer min-h-[48px] ${
                        chosen
                          ? 'bg-emerald-100 dark:bg-emerald-900/60 border-emerald-700 text-slate-950 dark:text-white font-bold'
                          : 'bg-white dark:bg-slate-800 border-slate-400 dark:border-slate-600 hover:border-slate-800 dark:hover:border-slate-300'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 flex items-center justify-center shrink-0 font-code text-xs font-bold border-2 ${
                          chosen
                            ? 'bg-emerald-700 text-white border-emerald-900'
                            : 'bg-slate-100 dark:bg-slate-700 border-slate-500'
                        }`}
                      >
                        {label}
                      </span>
                      <span className="text-sm sm:text-base leading-snug pt-0.5">
                        {currentQ.pilihan[origKey]}
                      </span>
                    </button>
                  );
                })}
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={examState.currentIndex === 0}
                onClick={() => goIndex(examState.currentIndex - 1)}
                className="block-btn text-sm"
              >
                <ChevronLeft className="w-4 h-4" />
                Sebelumnya
              </button>
              {examState.currentIndex < examState.questionOrder.length - 1 ? (
                <button
                  type="button"
                  onClick={() => goIndex(examState.currentIndex + 1)}
                  className="block-btn block-btn-sky text-sm"
                >
                  Berikutnya
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmSubmit(true)}
                  className="block-btn block-btn-primary text-sm"
                >
                  Kumpulkan Ujian
                </button>
              )}
            </div>
          </div>

          {/* Question Navigator Grid */}
          <aside className="block-panel p-4 space-y-3">
            <div className="text-xs font-extrabold text-slate-900 dark:text-white">
              Nomor Soal ({answeredCount}/{examState.questionOrder.length} terjawab)
            </div>
            <div className="grid grid-cols-5 gap-1.5 font-code text-xs">
              {examState.questionOrder.map((qId, idx) => {
                const answered = Boolean(examState.answers[qId]);
                const active = idx === examState.currentIndex;
                return (
                  <button
                    key={qId}
                    type="button"
                    onClick={() => goIndex(idx)}
                    className={`h-9 font-bold border-2 cursor-pointer ${
                      active
                        ? 'bg-sky-600 text-white border-sky-950'
                        : answered
                          ? 'bg-emerald-600 text-white border-emerald-900'
                          : 'bg-slate-100 dark:bg-slate-800 border-slate-400 dark:border-slate-600'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              Hijau = terjawab · Biru = aktif · Abu = belum dijawab.
            </p>
            <button
              type="button"
              onClick={() => requestFullscreenSafe()}
              className="w-full block-btn text-xs py-1.5 min-h-[38px]"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Pastikan Layar Penuh
            </button>
          </aside>
        </div>
      </div>

      {/* Confirmation Modal Before Submit */}
      {confirmSubmit && !pausedOverlay && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="block-panel max-w-md w-full p-6 space-y-4">
            <h2 className="font-pixel text-base text-slate-900 dark:text-white">
              Kumpulkan Ujian?
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-200">
              Kamu sudah menjawab <strong>{answeredCount}</strong> dari{' '}
              <strong>{examState.questionOrder.length}</strong> soal.
              {answeredCount < examState.questionOrder.length &&
                ' Masih ada soal yang kosong. Yakin ingin mengakhiri ujian?'}
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmSubmit(false)}
                className="block-btn text-sm"
              >
                Periksa Lagi
              </button>
              <button
                type="button"
                onClick={() => finishExam(examState, 'selesai')}
                className="block-btn block-btn-primary text-sm"
              >
                Ya, Kumpulkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Violation Pause / Lock Overlay (BAGIAN 15.1 a-c, j) */}
      {pausedOverlay && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 flex items-center justify-center p-4">
          <div className="block-panel max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center gap-3 text-red-700 dark:text-red-400">
              <AlertTriangle className="w-8 h-8 shrink-0" />
              <h2 className="font-pixel text-base sm:text-lg">
                {examState.locked ? 'Ujian Dikunci!' : 'Ujian Dijeda!'}
              </h2>
            </div>

            <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
              {pausedOverlay.message}
            </p>

            {!examState.locked ? (
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={async () => {
                    await requestFullscreenSafe();
                    setPausedOverlay(null);
                  }}
                  className="block-btn block-btn-primary text-sm"
                >
                  <RotateCcw className="w-4 h-4" />
                  Kembali ke Layar Penuh &amp; Lanjutkan
                </button>
              </div>
            ) : (
              <div className="space-y-4 pt-2 border-t border-slate-300 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => finishExam(examState, 'dihentikan-pelanggaran')}
                  className="w-full block-btn block-btn-danger text-sm"
                >
                  Kumpulkan Otomatis (Tanda Pelanggaran)
                </button>

                <div className="p-3.5 block-slot space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                    <KeyRound className="w-4 h-4" />
                    Buka Kunci oleh Guru
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      value={teacherPinInput}
                      onChange={(e) => setTeacherPinInput(e.target.value)}
                      placeholder="Masukkan sandi guru"
                      className="flex-1 px-3 py-2 text-sm border-2 border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleTeacherUnlock('resume')}
                      className="block-btn block-btn-amber text-xs px-3 min-h-[40px]"
                    >
                      Buka
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTeacherUnlock('stop')}
                      className="block-btn text-xs px-3 min-h-[40px]"
                    >
                      Hentikan
                    </button>
                  </div>
                  {pinError && <p className="text-xs text-red-600 font-bold">{pinError}</p>}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
