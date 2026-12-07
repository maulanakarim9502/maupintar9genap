import type { PilihanGandaItem, PilihanGandaTanpaKunci, SubBabContent } from '../types/curriculum';

// Dynamic lazy imports per sub-chapter (keeps initial bundle lightweight)
const loaders: Record<string, () => Promise<{ default: SubBabContent }>> = {
  'pai/bab-6/sub-1': () => import('./pai/bab-6/sub-1.json') as Promise<{ default: SubBabContent }>,
  'pai/bab-6/sub-2': () => import('./pai/bab-6/sub-2.json') as Promise<{ default: SubBabContent }>,
  'pai/bab-7/sub-1': () => import('./pai/bab-7/sub-1.json') as Promise<{ default: SubBabContent }>,
  'pai/bab-8/sub-1': () => import('./pai/bab-8/sub-1.json') as Promise<{ default: SubBabContent }>,
  'pai/bab-9/sub-1': () => import('./pai/bab-9/sub-1.json') as Promise<{ default: SubBabContent }>,
  'pai/bab-10/sub-1': () => import('./pai/bab-10/sub-1.json') as Promise<{ default: SubBabContent }>,
  'pancasila/bab-4/sub-1': () => import('./pancasila/bab-4/sub-1.json') as Promise<{ default: SubBabContent }>,
  'pancasila/bab-4/sub-2': () => import('./pancasila/bab-4/sub-2.json') as Promise<{ default: SubBabContent }>,
  'pancasila/bab-5/sub-1': () => import('./pancasila/bab-5/sub-1.json') as Promise<{ default: SubBabContent }>,
  'bindo/bab-4/sub-1': () => import('./bindo/bab-4/sub-1.json') as Promise<{ default: SubBabContent }>,
  'bindo/bab-5/sub-1': () => import('./bindo/bab-5/sub-1.json') as Promise<{ default: SubBabContent }>,
  'bindo/bab-6/sub-1': () => import('./bindo/bab-6/sub-1.json') as Promise<{ default: SubBabContent }>,
  'matematika/bab-3/sub-1': () => import('./matematika/bab-3/sub-1.json') as Promise<{ default: SubBabContent }>,
  'matematika/bab-3/sub-2': () => import('./matematika/bab-3/sub-2.json') as Promise<{ default: SubBabContent }>,
  'matematika/bab-4/sub-1': () => import('./matematika/bab-4/sub-1.json') as Promise<{ default: SubBabContent }>,
  'ipa/bab-5/sub-1': () => import('./ipa/bab-5/sub-1.json') as Promise<{ default: SubBabContent }>,
  'ipa/bab-5/sub-2': () => import('./ipa/bab-5/sub-2.json') as Promise<{ default: SubBabContent }>,
  'ipa/bab-6/sub-1': () => import('./ipa/bab-6/sub-1.json') as Promise<{ default: SubBabContent }>,
  'ipa/bab-7/sub-1': () => import('./ipa/bab-7/sub-1.json') as Promise<{ default: SubBabContent }>,
  'ips/bab-3/sub-1': () => import('./ips/bab-3/sub-1.json') as Promise<{ default: SubBabContent }>,
  'ips/bab-4/sub-1': () => import('./ips/bab-4/sub-1.json') as Promise<{ default: SubBabContent }>,
  'binggris/bab-4/sub-1': () => import('./binggris/bab-4/sub-1.json') as Promise<{ default: SubBabContent }>,
  'binggris/bab-5/sub-1': () => import('./binggris/bab-5/sub-1.json') as Promise<{ default: SubBabContent }>,
  'pjok/bab-5/sub-1': () => import('./pjok/bab-5/sub-1.json') as Promise<{ default: SubBabContent }>,
  'pjok/bab-7/sub-1': () => import('./pjok/bab-7/sub-1.json') as Promise<{ default: SubBabContent }>,
  'informatika/bab-6/sub-1': () => import('./informatika/bab-6/sub-1.json') as Promise<{ default: SubBabContent }>,
  'informatika/bab-7/sub-1': () => import('./informatika/bab-7/sub-1.json') as Promise<{ default: SubBabContent }>,
  'seni/bab-3/sub-1': () => import('./seni/bab-3/sub-1.json') as Promise<{ default: SubBabContent }>,
  'prakarya/bab-3/sub-1': () => import('./prakarya/bab-3/sub-1.json') as Promise<{ default: SubBabContent }>,
  'bjawa/bab-4/sub-1': () => import('./bjawa/bab-4/sub-1.json') as Promise<{ default: SubBabContent }>,
  'bjawa/bab-5/sub-1': () => import('./bjawa/bab-5/sub-1.json') as Promise<{ default: SubBabContent }>,
};

export const AVAILABLE_SUBBAB_KEYS = Object.keys(loaders);

export function isSubBabAvailable(key: string): boolean {
  return key in loaders;
}

export async function loadSubBab(key: string): Promise<SubBabContent | null> {
  const fn = loaders[key];
  if (!fn) return null;
  const mod = await fn();
  return mod.default;
}

/**
 * Mode Ujian Aman (BAGIAN 15.1g):
 * Loads ONLY question text and choices into memory during active exam.
 * Answer keys & explanations are stripped and NOT retained in exam component state.
 */
export async function loadPilganTanpaKunci(key: string): Promise<{
  meta: {
    mapel: string;
    babNo: number;
    babJudul: string;
    subBabNo: number;
    subBabJudul: string;
  };
  soal: PilihanGandaTanpaKunci[];
} | null> {
  const fn = loaders[key];
  if (!fn) return null;
  const mod = await fn();
  const data = mod.default;
  return {
    meta: {
      mapel: data.mapel,
      babNo: data.babNo,
      babJudul: data.babJudul,
      subBabNo: data.subBabNo,
      subBabJudul: data.subBabJudul,
    },
    soal: data.pilgan.map(({ id, indikator, stimulus, soal, pilihan, level }) => ({
      id,
      indikator,
      stimulus,
      soal,
      pilihan: { ...pilihan },
      level,
    })),
  };
}

/**
 * Loads answer keys ONLY after the student submits or exam is locked.
 */
export async function gradePilganSession(
  key: string,
  answers: Record<string, 'A' | 'B' | 'C' | 'D'>
): Promise<{
  benar: number;
  salah: number;
  kosong: number;
  totalSoal: number;
  skor: number;
  detail: Array<
    PilihanGandaItem & {
      jawabanSiswa?: 'A' | 'B' | 'C' | 'D';
      statusBenar: boolean;
    }
  >;
} | null> {
  const fn = loaders[key];
  if (!fn) return null;
  const mod = await fn();
  const pilgan = mod.default.pilgan;
  let benar = 0;
  let salah = 0;
  let kosong = 0;

  const detail = pilgan.map((item) => {
    const j = answers[item.id];
    const ok = j === item.kunci;
    if (!j) kosong += 1;
    else if (ok) benar += 1;
    else salah += 1;
    return {
      ...item,
      jawabanSiswa: j,
      statusBenar: ok,
    };
  });

  const totalSoal = pilgan.length;
  const skor = totalSoal > 0 ? Math.round((benar / totalSoal) * 100) : 0;

  return { benar, salah, kosong, totalSoal, skor, detail };
}

export async function loadAllAvailableSubBab(): Promise<SubBabContent[]> {
  const results = await Promise.all(AVAILABLE_SUBBAB_KEYS.map((k) => loadSubBab(k)));
  return results.filter((x): x is SubBabContent => x !== null);
}
