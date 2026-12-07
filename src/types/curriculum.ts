export type MapelId =
  | 'pai'
  | 'pancasila'
  | 'bindo'
  | 'matematika'
  | 'ipa'
  | 'ips'
  | 'binggris'
  | 'pjok'
  | 'informatika'
  | 'seni'
  | 'prakarya'
  | 'bjawa';

export interface SubBabMeta {
  id: string;
  no: number;
  judul: string;
  halamanBuku: string;
  cp: string;
  atp: string;
  tersedia: boolean;
  verifikasi: boolean;
  modulPorong: string;
}

export interface BabMeta {
  id: string;
  no: number;
  judul: string;
  ikon: string;
  halamanBuku: string;
  persiapanAsesmenAkhir?: boolean;
  verifikasi: boolean;
  subBab: SubBabMeta[];
}

export interface MapelMeta {
  id: MapelId;
  nama: string;
  namaPendek: string;
  warna: string;
  ikon: string;
  opsional?: boolean;
  agamaDefault?: string;
  agamaSiap?: string[];
  bukuUtama: {
    judul: string;
    penulis: string;
    penerbit: string;
    tahun: number;
    url: string;
  };
  catatanSemester: string;
  verifikasi: boolean;
  bab: BabMeta[];
}

export interface KurikulumData {
  jenjang: string;
  fase: string;
  semester: string;
  konteksLokal: string;
  skCp: string;
  tanggalPemetaan: string;
  modulPorongStatus: string;
  mapel: MapelMeta[];
}

export interface KosakataItem {
  istilah: string;
  arti: string;
  contohKalimat: string;
}

export interface GambarMeta {
  id: string;
  file: string;
  caption: string;
  alt: string;
  prompt: string;
  model: string;
  dibuatAI: boolean;
  statusCek: 'ok' | 'perlu-cek-guru' | 'svg-matematika';
  catatan?: string;
}

export type MateriBlock =
  | { tipe: 'subjudul'; isi: string }
  | { tipe: 'paragraf'; isi: string }
  | { tipe: 'daftar'; judul?: string; urut?: boolean; item: string[] }
  | { tipe: 'tabel'; judul?: string; kolom: string[]; baris: string[][] }
  | { tipe: 'rumus'; judul?: string; isi: string; keterangan?: string }
  | { tipe: 'kotakFakta'; judul: string; isi: string }
  | { tipe: 'contohSoal'; soal: string; langkah: string[]; jawaban: string }
  | { tipe: 'diagramSvg'; jenis: 'translasi-refleksi'; caption: string }
  | { tipe: 'gambar'; gambarId: string };

export interface SumberItem {
  jenis: 'buku' | 'regulasi' | 'modul-lokal' | 'artikel';
  judul: string;
  penerbit: string;
  tahun: number | string;
  halaman: string;
  url?: string;
  tanggalAkses?: string;
}

export interface PilihanGandaItem {
  id: string;
  indikator: string;
  stimulus?: string;
  soal: string;
  pilihan: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  kunci: 'A' | 'B' | 'C' | 'D';
  pembahasan: string;
  level: 'mudah' | 'sedang' | 'sulit';
}

export type PilihanGandaTanpaKunci = Omit<PilihanGandaItem, 'kunci' | 'pembahasan'>;

export interface UraianItem {
  id: string;
  indikator: string;
  tipeTulisKembali: boolean;
  soal: string;
  skor: number;
  jumlahGaris: number;
  kunci: string;
  pedoman: string;
}

export interface SubBabContent {
  key: string; // e.g. "pai/bab-6/sub-1"
  mapelId: MapelId;
  mapel: string;
  babNo: number;
  babJudul: string;
  subBabNo: number;
  subBabJudul: string;
  persiapanAsesmenAkhir?: boolean;
  verifikasi: boolean;
  modulPorong: string;
  cp: string[];
  atp: string[];
  petaBab: { subBab: string; cp: string; tujuan: string }[];
  kosakata: KosakataItem[];
  pemantik: string[];
  pengertian: {
    definisi: string;
    contoh: string[];
    penerapan: string;
    kaitanKonsep?: string;
  };
  materi: MateriBlock[];
  hafalkan: string[];
  tahukahKamu: string;
  rangkuman: string[];
  gambar: GambarMeta[];
  sumber: SumberItem[];
  naskahSuaraPengantar: string;
  pilgan: PilihanGandaItem[];
  uraian: UraianItem[];
}

export interface AppSettings {
  darkMode: boolean;
  fontSize: 'sm' | 'md' | 'lg';
  soundEffects: boolean;
  voiceEnabled: boolean;
  voiceMuted: boolean;
  voiceRate: 'lambat' | 'normal';
  teacherPin: string;
  maxViolations: number;
  examMinutes: number;
}

export interface SubBabProgress {
  key: string;
  materiDibaca: boolean;
  skorTertinggi: number;
  bintang: 0 | 1 | 2 | 3;
  jumlahPercobaan: number;
  terakhirDikerjakan: string;
}

export interface ViolationRecord {
  waktu: string;
  jenis:
    | 'keluar-fullscreen'
    | 'pindah-tab'
    | 'kehilangan-fokus'
    | 'ubah-ukuran-jendela'
    | 'pintasan-terlarang'
    | 'salin-tempel'
    | 'tombol-back'
    | 'halaman-ditinggalkan';
  keterangan: string;
}

export interface ExamSessionLog {
  id: string;
  namaSiswa: string;
  kelas: string;
  subBabKey: string;
  mapel: string;
  babJudul: string;
  subBabJudul: string;
  mulai: string;
  selesai: string;
  durasiDetik: number;
  benar: number;
  salah: number;
  kosong: number;
  totalSoal: number;
  skor: number;
  status: 'selesai' | 'dihentikan-pelanggaran' | 'dihentikan-guru' | 'waktu-habis';
  jumlahPelanggaran: number;
  pelanggaran: ViolationRecord[];
  indikasiMencurigakan: string[];
}

export interface ActiveExamState {
  sessionId: string;
  namaSiswa: string;
  kelas: string;
  subBabKey: string;
  startedAt: number;
  endAt: number;
  questionOrder: string[];
  optionOrders: Record<string, ('A' | 'B' | 'C' | 'D')[]>;
  answers: Record<string, 'A' | 'B' | 'C' | 'D'>;
  answerTimestamps: Record<string, number>;
  currentIndex: number;
  violations: ViolationRecord[];
  pasteAttempts: number;
  locked: boolean;
  lockReason?: string;
}
