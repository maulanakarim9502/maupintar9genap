#!/usr/bin/env node
import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'src', 'data');
const SUARA_PATH = path.join(DATA_DIR, 'suara.json');

const FORBIDDEN_PATTERNS = [/lorem ipsum/i, /\bTODO\b/, /\bDATA CONTOH\b/i, /\bDUMMY\b/i];

function findSubBabFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findSubBabFiles(full));
    } else if (entry.isFile() && /^sub-\d+\.json$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results.sort();
}

function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function jaccardSimilarity(a, b) {
  const sa = new Set(normalizeText(a).split(' ').filter((w) => w.length > 2));
  const sb = new Set(normalizeText(b).split(' ').filter((w) => w.length > 2));
  if (sa.size === 0 || sb.size === 0) return 0;
  let inter = 0;
  for (const w of sa) if (sb.has(w)) inter++;
  return inter / (sa.size + sb.size - inter);
}

const suara = JSON.parse(fs.readFileSync(SUARA_PATH, 'utf8'));
const files = findSubBabFiles(DATA_DIR);

if (files.length === 0) {
  console.error('GALAT: Tidak ditemukan berkas sub bab JSON di src/data/.');
  process.exit(1);
}

let totalErrors = 0;
const allQuestionTexts = [];
const summaryRows = [];

for (const file of files) {
  const rel = path.relative(ROOT, file);
  const raw = fs.readFileSync(file, 'utf8');
  const errors = [];

  for (const pat of FORBIDDEN_PATTERNS) {
    if (pat.test(raw)) {
      errors.push(`Mengandung pola terlarang: ${pat}`);
    }
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    console.error(`GALAT JSON pada ${rel}: ${e.message}`);
    totalErrors++;
    continue;
  }

  // 1. Metadata wajib
  if (!Array.isArray(data.cp) || data.cp.length === 0) errors.push('CP kosong.');
  if (!Array.isArray(data.atp) || data.atp.length === 0) errors.push('ATP kosong.');
  if (!Array.isArray(data.sumber) || data.sumber.length === 0) errors.push('Sumber kosong.');
  if (!Array.isArray(data.rangkuman) || data.rangkuman.length < 2) errors.push('Rangkuman minimal 2 poin.');
  if (!data.modulPorong) errors.push('Status modulPorong tidak dicantumkan.');

  // 2. Pengertian, >=3 Contoh, Hafalkan (5-10 poin)
  if (!data.pengertian?.definisi) errors.push('Pengertian/definisi kosong.');
  if (!Array.isArray(data.pengertian?.contoh) || data.pengertian.contoh.length < 3) {
    errors.push(`Contoh minimal 3 (ditemukan ${data.pengertian?.contoh?.length ?? 0}).`);
  }
  if (!Array.isArray(data.hafalkan) || data.hafalkan.length < 5 || data.hafalkan.length > 10) {
    errors.push(`Kotak Hafalkan harus 5–10 poin (ditemukan ${data.hafalkan?.length ?? 0}).`);
  }

  // 3. Panjang paragraf wajar kelas 9 (maks 6 kalimat / ~900 karakter)
  for (const blk of data.materi || []) {
    if (blk.tipe === 'paragraf' && blk.isi.length > 900) {
      errors.push(`Paragraf terlalu panjang (${blk.isi.length} karakter).`);
    }
  }

  // 4. Pilihan Ganda = 20, sebaran kunci 3..7
  const pg = data.pilgan || [];
  if (pg.length !== 20) errors.push(`Jumlah PG harus 20 (ditemukan ${pg.length}).`);
  const keyCounts = { A: 0, B: 0, C: 0, D: 0 };
  for (const q of pg) {
    if (!q.pilihan?.A || !q.pilihan?.B || !q.pilihan?.C || !q.pilihan?.D) {
      errors.push(`Soal ${q.id} tidak memiliki 4 pilihan lengkap.`);
    }
    if (!['A', 'B', 'C', 'D'].includes(q.kunci)) {
      errors.push(`Soal ${q.id} kunci tidak valid: ${q.kunci}`);
    } else {
      keyCounts[q.kunci]++;
    }
    if (!q.pembahasan) errors.push(`Soal ${q.id} tanpa pembahasan.`);

    // Cek duplikasi lintas soal
    for (const prev of allQuestionTexts) {
      if (jaccardSimilarity(q.soal, prev.soal) >= 0.82) {
        errors.push(`Soal ${q.id} sangat mirip dengan ${prev.id}.`);
      }
    }
    allQuestionTexts.push({ id: q.id, soal: q.soal });
  }
  for (const [k, cnt] of Object.entries(keyCounts)) {
    if (cnt < 3 || cnt > 7) {
      errors.push(`Sebaran kunci ${k} = ${cnt} (wajib antara 3 dan 7).`);
    }
  }

  // 5. Uraian = 10, total skor = 100, minimal 6 tulis kembali
  const ur = data.uraian || [];
  if (ur.length !== 10) errors.push(`Jumlah uraian harus 10 (ditemukan ${ur.length}).`);
  const totalSkor = ur.reduce((sum, u) => sum + Number(u.skor || 0), 0);
  if (totalSkor !== 100) errors.push(`Total skor uraian harus 100 (ditemukan ${totalSkor}).`);
  const tulisKembali = ur.filter((u) => u.tipeTulisKembali).length;
  if (tulisKembali < 6) {
    errors.push(`Soal uraian 'tulis kembali' minimal 6 (ditemukan ${tulisKembali}).`);
  }

  // 6. Gambar metadata & keberadaan file
  const imgs = data.gambar || [];
  if (imgs.length < 1) errors.push('Minimal 1 metadata gambar.');
  for (const img of imgs) {
    if (!img.prompt || !img.caption || !img.alt || !img.model || !img.statusCek) {
      errors.push(`Metadata gambar ${img.id} tidak lengkap.`);
    }
    if (img.file && !img.file.startsWith('svg-inline:')) {
      const diskPath = img.file.startsWith('/')
        ? path.join(ROOT, img.file.slice(1))
        : path.join(ROOT, img.file);
      const publicPath = path.join(ROOT, 'public', img.file.replace(/^\//, ''));
      if (!fs.existsSync(diskPath) && !fs.existsSync(publicPath)) {
        errors.push(`Berkas gambar tidak ditemukan di disk: ${img.file}`);
      }
    }
  }

  // 7. Naskah suara pengantar di suara.json
  if (!suara.subBab || !suara.subBab[data.key]) {
    errors.push(`Naskah suara pengantar untuk '${data.key}' belum ada di suara.json.`);
  }

  summaryRows.push({
    key: data.key,
    pg: pg.length,
    kunci: `A:${keyCounts.A} B:${keyCounts.B} C:${keyCounts.C} D:${keyCounts.D}`,
    uraian: ur.length,
    tulisKembali,
    skor: totalSkor,
    gambar: imgs.length,
    status: errors.length === 0 ? 'LULUS' : `GAGAL (${errors.length})`,
  });

  if (errors.length > 0) {
    totalErrors += errors.length;
    console.error(`\n[GAGAL] ${rel}`);
    errors.forEach((e) => console.error(`  - ${e}`));
  }
}

console.log('\n=== LAPORAN VALIDASI DATA (BAGIAN 12) ===');
console.table(summaryRows);

if (totalErrors > 0) {
  console.error(`\nTotal galat ditemukan: ${totalErrors}`);
  process.exit(1);
}

console.log(`\nSEMUA ${files.length} SUB BAB LULUS VALIDASI 100% (0 galat).`);
