import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  FileText,
  KeyRound,
  Lock,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import kurikulum from '../data/kurikulum.json';
import { isSubBabAvailable, loadSubBab } from '../data/loader';
import type {
  AppSettings,
  KurikulumData,
  SubBabContent,
  SubBabProgress,
} from '../types/curriculum';
import { useVoice } from '../utils/voiceContext';
import { verifyTeacherOrPrintPassword } from '../utils/accessGate';
import { MateriRenderer } from '../components/MateriRenderer';
import { PixelStar } from '../components/PixelIcons';

const kurData = kurikulum as unknown as KurikulumData;

type TabType = 'materi' | 'pilgan' | 'uraian' | 'cetak';

interface Props {
  settings: AppSettings;
  progress: Record<string, SubBabProgress>;
  onMarkRead: (key: string) => void;
  onStartExam: (key: string) => void;
  onClickSound: () => void;
}

export function BabDetailPage({
  settings,
  progress,
  onMarkRead,
  onStartExam,
  onClickSound,
}: Props) {
  const { mapelId, babId, subId } = useParams();
  const navigate = useNavigate();
  const { speakClip, speakSubBabIntro } = useVoice();

  const [tab, setTab] = useState<TabType>('materi');
  const [content, setContent] = useState<SubBabContent | null>(null);
  const [loading, setLoading] = useState(true);

  // Sandi akses untuk Tab Cetak Cepat
  const [printUnlocked, setPrintUnlocked] = useState(false);
  const [printPwd, setPrintPwd] = useState('');
  const [printErr, setPrintErr] = useState('');

  const mapel = kurData.mapel.find((m) => m.id === mapelId);
  const bab = mapel?.bab.find((b) => b.id === babId);
  const activeSubId = subId || bab?.subBab[0]?.id;
  const subKey = `${mapelId}/${babId}/${activeSubId}`;

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setContent(null);
    setPrintPwd('');
    setPrintErr('');

    if (!isSubBabAvailable(subKey)) {
      setLoading(false);
      return;
    }

    loadSubBab(subKey).then((res) => {
      if (!alive) return;
      setContent(res);
      setLoading(false);
      if (res) {
        speakSubBabIntro(subKey, res.naskahSuaraPengantar);
      }
    });

    return () => {
      alive = false;
    };
  }, [subKey, speakSubBabIntro]);

  const handleTabChange = (next: TabType) => {
    onClickSound();
    setTab(next);
    if (next === 'materi') speakClip('layarMateri');
    if (next === 'uraian') speakClip('layarUraian');
    if (next === 'cetak') speakClip('layarCetak');
  };

  const handleUnlockPrint = (e: React.FormEvent) => {
    e.preventDefault();
    onClickSound();
    if (verifyTeacherOrPrintPassword(printPwd)) {
      setPrintUnlocked(true);
      setPrintErr('');
      setPrintPwd('');
    } else {
      setPrintErr('Sandi salah. Akses cetak ditolak.');
    }
  };

  if (!mapel || !bab) {
    return (
      <div className="block-panel p-8 text-center space-y-4">
        <p className="font-bold">Bab tidak ditemukan.</p>
        <Link to="/mapel" className="block-btn block-btn-primary text-sm">
          Kembali ke Mata Pelajaran
        </Link>
      </div>
    );
  }

  const prog = progress[subKey];

  return (
    <div className="space-y-5">
      {/* Breadcrumb Back */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/mapel/${mapel.id}`}
          onClick={onClickSound}
          className="block-btn text-xs sm:text-sm py-1.5 px-3 min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          Peta Bab {mapel.namaPendek}
        </Link>

        {prog && (
          <div className="flex items-center gap-2 text-xs font-code text-slate-700 dark:text-slate-200">
            {[1, 2, 3].map((n) => (
              <PixelStar key={n} filled={n <= prog.bintang} size={18} />
            ))}
            <span>Skor terbaik: {prog.skorTertinggi}</span>
          </div>
        )}
      </div>

      {/* Header Bab */}
      <section className="block-panel p-5 sm:p-6 space-y-4">
        <div>
          <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
            {mapel.nama} · Bab {bab.no}
          </p>
          <h1 className="font-pixel text-lg sm:text-2xl text-slate-900 dark:text-white mt-1 leading-snug">
            {bab.judul}
          </h1>
        </div>

        {/* Hotbar Sub Bab (BAGIAN 8.4 & 9) */}
        <div aria-label="Pilih sub bab (hotbar)" className="space-y-1.5">
          <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
            Bilah Cepat Sub Bab (Hotbar):
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {bab.subBab.map((s) => {
              const active = s.id === activeSubId;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    onClickSound();
                    navigate(`/mapel/${mapel.id}/${bab.id}/${s.id}`);
                  }}
                  className={`px-3 py-2 text-xs font-bold border-[3px] whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer min-h-[42px] ${
                    active
                      ? 'bg-emerald-700 text-white border-emerald-950'
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-700 dark:border-slate-500 text-slate-900 dark:text-white hover:bg-emerald-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <span className="font-code">{s.no}.</span>
                  <span className="max-w-[200px] truncate">{s.judul}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4 Tab Utama (BAGIAN 8.4) */}
        <div
          role="tablist"
          aria-label="Menu bab"
          className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-slate-200 dark:border-slate-700"
        >
          {(
            [
              { id: 'materi', label: 'Materi', icon: BookOpen },
              { id: 'pilgan', label: 'Latihan Pilihan Ganda', icon: ShieldCheck },
              { id: 'uraian', label: 'Soal Uraian', icon: FileText },
              { id: 'cetak', label: 'Cetak', icon: Printer },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleTabChange(t.id)}
                className={`px-3.5 py-2.5 text-xs sm:text-sm font-bold border-2 flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer min-h-[44px] ${
                  active
                    ? 'bg-slate-900 dark:bg-emerald-600 text-white border-slate-950 dark:border-emerald-400'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Isi Tab */}
      {loading ? (
        <div className="block-panel p-10 text-center">
          <p className="font-pixel text-sm">Memuat sub bab...</p>
        </div>
      ) : !content ? (
        <div className="block-panel p-8 text-center space-y-3">
          <BookOpen className="w-10 h-10 mx-auto text-slate-400" />
          <h2 className="font-pixel text-base text-slate-900 dark:text-white">
            Gagal Memuat Sub Bab
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
            Data sub bab tidak ditemukan. Silakan kembali ke daftar mata pelajaran dan pilih ulang sub bab yang ingin dipelajari.
          </p>
        </div>
      ) : (
        <section className="block-panel p-5 sm:p-8">
          {/* TAB 1: MATERI */}
          {tab === 'materi' && (
            <MateriRenderer
              data={content}
              fontSize={settings.fontSize}
              isRead={Boolean(prog?.materiDibaca)}
              onMarkRead={() => {
                onClickSound();
                onMarkRead(subKey);
              }}
            />
          )}

          {/* TAB 2: PILIHAN GANDA (SELALU MODE UJIAN AMAN) */}
          {tab === 'pilgan' && (
            <div className="max-w-2xl mx-auto text-center space-y-5 py-4">
              <ShieldCheck className="w-14 h-14 mx-auto text-emerald-700 dark:text-emerald-400" />
              <h2 className="font-pixel text-lg sm:text-xl text-slate-900 dark:text-white">
                Kerjakan Pilihan Ganda (20 Soal)
              </h2>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                Sesuai aturan pembelajaran, latihan pilihan ganda selalu berjalan dalam{' '}
                <strong>Mode Ujian Aman</strong>: layar penuh wajib, soal &amp; pilihan diacak,
                anti salin/tempel, tahan refresh, dan deteksi pindah tab. Kunci jawaban serta
                pembahasan hanya ditampilkan di halaman <strong>Mode Guru</strong>.
              </p>

              <div className="grid grid-cols-3 gap-3 text-center font-code text-xs sm:text-sm">
                <div className="block-slot p-3">
                  <div className="text-slate-500 dark:text-slate-400">Jumlah Soal</div>
                  <div className="font-bold text-lg">{content.pilgan.length}</div>
                </div>
                <div className="block-slot p-3">
                  <div className="text-slate-500 dark:text-slate-400">Durasi</div>
                  <div className="font-bold text-lg">{settings.examMinutes} mnt</div>
                </div>
                <div className="block-slot p-3">
                  <div className="text-slate-500 dark:text-slate-400">Batas Pelanggaran</div>
                  <div className="font-bold text-lg">{settings.maxViolations}×</div>
                </div>
              </div>

              {prog && prog.jumlahPercobaan > 0 && (
                <p className="text-xs text-slate-600 dark:text-slate-300 font-code">
                  Percobaan sebelumnya: {prog.jumlahPercobaan}× · Skor tertinggi:{' '}
                  <strong>{prog.skorTertinggi}</strong>
                </p>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClickSound();
                    onStartExam(subKey);
                  }}
                  className="block-btn block-btn-primary text-sm sm:text-base"
                >
                  <ShieldCheck className="w-5 h-5" />
                  Buka Layar Pembuka Ujian Aman
                </button>
                <Link
                  to={`/cetak?key=${encodeURIComponent(subKey)}&type=pilgan`}
                  onClick={onClickSound}
                  className="block-btn text-sm"
                >
                  <Printer className="w-4 h-4" />
                  Cetak Lembar PG (A4)
                </Link>
              </div>
            </div>
          )}

          {/* TAB 3: SOAL URAIAN (10 SOAL + MODE GURU PIN) */}
          {tab === 'uraian' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-700">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    10 Soal Uraian — Metode Tulis Ulang Hafalan
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    Total skor: 100 · Minimal 6 soal meminta kamu menuliskan kembali poin kotak
                    Hafalkan dan Pengertian/Contoh.
                  </p>
                </div>
                <Link
                  to={`/cetak?key=${encodeURIComponent(subKey)}&type=uraian`}
                  onClick={onClickSound}
                  className="block-btn block-btn-sky text-xs sm:text-sm"
                >
                  <Printer className="w-4 h-4" />
                  Cetak Uraian (A4)
                </Link>
              </div>

              <ol className="space-y-4">
                {content.uraian.map((u, idx) => (
                  <li
                    key={u.id}
                    className="p-4 border-2 border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <span className="font-bold text-slate-900 dark:text-white">
                        Soal {idx + 1}{' '}
                        {u.tipeTulisKembali ? '· Tulis Kembali Hafalan' : '· Penalaran / Analisis'}
                      </span>
                      <span className="font-code font-bold">Skor {u.skor}</span>
                    </div>
                    <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
                      {u.soal}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Indikator: {u.indikator}
                    </p>
                  </li>
                ))}
              </ol>

              {/* Arahkan guru ke halaman Mode Guru untuk kunci jawaban */}
              <div className="p-4 block-slot flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
                  <KeyRound className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    Kunci jawaban &amp; pedoman penskoran hanya ditampilkan di halaman Mode Guru
                    dengan sandi khusus.
                  </span>
                </div>
                <Link
                  to="/guru"
                  onClick={onClickSound}
                  className="block-btn block-btn-amber text-xs py-1.5 min-h-[38px] shrink-0"
                >
                  Buka Mode Guru
                </Link>
              </div>
            </div>
          )}

          {/* TAB 4: CETAK CEPAT (TERKUNCI SANDI) */}
          {tab === 'cetak' && (
            <div className="space-y-4">
              {!printUnlocked ? (
                <div className="max-w-md mx-auto block-slot p-5 sm:p-6 space-y-3 text-center">
                  <Lock className="w-8 h-8 mx-auto text-amber-600" />
                  <h2 className="font-pixel text-base text-slate-900 dark:text-white">
                    Menu Cetak Terkunci
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    Masukkan sandi akses cetak untuk membuka pilihan dokumen A4 sub bab ini.
                  </p>
                  <form onSubmit={handleUnlockPrint} className="space-y-2.5 text-left">
                    <input
                      type="password"
                      value={printPwd}
                      onChange={(e) => setPrintPwd(e.target.value)}
                      placeholder="Masukkan sandi akses cetak"
                      autoComplete="current-password"
                      className="w-full px-3 py-2 text-sm border-2 border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                    {printErr && <p className="text-xs text-red-600 font-bold">{printErr}</p>}
                    <button type="submit" className="w-full block-btn block-btn-primary text-xs sm:text-sm">
                      Buka Menu Cetak
                    </button>
                  </form>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      Cetak Cepat A4 (Times New Roman 11 pt)
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        onClickSound();
                        setPrintUnlocked(false);
                      }}
                      className="block-btn text-xs py-1.5 min-h-[36px]"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      Kunci
                    </button>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Semua dokumen cetak otomatis mematikan tema game (latar putih polos, teks hitam,
                    hemat tinta, ukuran kertas A4 potret). Kunci jawaban hanya tersedia di halaman
                    Mode Guru.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Link
                      to={`/cetak?key=${encodeURIComponent(subKey)}&type=paket-hafalan`}
                      onClick={onClickSound}
                      className="block-btn block-btn-primary text-sm justify-start"
                    >
                      <Printer className="w-4 h-4" />
                      Paket Belajar Hafalan (Materi + Uraian)
                    </Link>
                    <Link
                      to={`/cetak?key=${encodeURIComponent(subKey)}&type=materi`}
                      onClick={onClickSound}
                      className="block-btn text-sm justify-start"
                    >
                      <Printer className="w-4 h-4" />
                      Materi Lengkap Sub Bab Ini
                    </Link>
                    <Link
                      to={`/cetak?key=${encodeURIComponent(subKey)}&type=uraian`}
                      onClick={onClickSound}
                      className="block-btn text-sm justify-start"
                    >
                      <Printer className="w-4 h-4" />
                      10 Soal Uraian + Garis Jawaban
                    </Link>
                    <Link
                      to={`/cetak?key=${encodeURIComponent(subKey)}&type=pilgan`}
                      onClick={onClickSound}
                      className="block-btn text-sm justify-start"
                    >
                      <Printer className="w-4 h-4" />
                      20 Soal Pilihan Ganda (A–D)
                    </Link>
                  </div>
                </>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
