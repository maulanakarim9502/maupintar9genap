#!/usr/bin/env node
/**
 * Build-time image generator using Gemini Nano Banana (gemini-2.5-flash-image).
 * API key MUST remain server-side / CLI only (never inside client code).
 *
 * Usage:
 *   GEMINI_API_KEY="your_key" node scripts/generate-images.mjs
 */
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

const MODEL = 'gemini-2.5-flash-image';
const STYLE_PREFIX =
  'Clean semi-realistic educational textbook illustration for Indonesian junior high school (grade 9), crisp clean outlines, harmonious bright natural colors, light airy background suitable for A4 white paper printing, strictly NO text, NO letters, NO numbers, NO logos, NO watermarks. ';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'src', 'data');
const OUT_BASE = path.join(ROOT, 'public', 'images');

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error('GEMINI_API_KEY belum diset. Jalankan: GEMINI_API_KEY="..." node scripts/generate-images.mjs');
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

function findSubBabFiles(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...findSubBabFiles(p));
    else if (/^sub-\d+\.json$/.test(e.name)) out.push(p);
  }
  return out.sort();
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function generateWithRetry(prompt, retries = 3) {
  for (let i = 1; i <= retries; i++) {
    try {
      const res = await ai.models.generateContent({
        model: MODEL,
        contents: [{ role: 'user', parts: [{ text: STYLE_PREFIX + prompt }] }],
        config: { responseModalities: ['IMAGE'] },
      });
      const parts = res.candidates?.[0]?.content?.parts || [];
      const imgPart = parts.find((p) => p.inlineData?.data);
      if (imgPart) return Buffer.from(imgPart.inlineData.data, 'base64');
      throw new Error('Respons tidak berisi inlineData gambar.');
    } catch (err) {
      console.warn(`Percobaan ${i}/${retries} gagal: ${err.message}`);
      if (i < retries) await sleep(2000 * i);
    }
  }
  return null;
}

async function main() {
  const files = findSubBabFiles(DATA_DIR);
  const failed = [];

  for (const file of files) {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    let changed = false;

    for (let idx = 0; idx < (data.gambar || []).length; idx++) {
      const img = data.gambar[idx];
      if (!img.dibuatAI || String(img.file || '').startsWith('svg-inline:')) continue;

      const existingDisk = img.file
        ? path.join(ROOT, img.file.replace(/^\//, ''))
        : '';
      const existingPublic = img.file
        ? path.join(ROOT, 'public', img.file.replace(/^\//, ''))
        : '';
      if (img.file && (fs.existsSync(existingDisk) || fs.existsSync(existingPublic))) {
        console.log(`[LEWATI] Sudah ada: ${img.file}`);
        continue;
      }

      const [mapel, bab, sub] = data.key.split('/');
      const outDir = path.join(OUT_BASE, mapel, bab);
      fs.mkdirSync(outDir, { recursive: true });
      const outName = `${sub}-${idx + 1}.png`;
      const outPath = path.join(outDir, outName);

      console.log(`[BUAT] ${data.key} -> ${outName}`);
      const buf = await generateWithRetry(img.prompt);
      if (buf) {
        fs.writeFileSync(outPath, buf);
        img.file = `/images/${mapel}/${bab}/${outName}`;
        img.model = MODEL;
        img.statusCek = 'perlu-cek-guru';
        changed = true;
      } else {
        failed.push(`${data.key} (${img.id})`);
      }
      await sleep(1200);
    }

    if (changed) {
      fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
    }
  }

  if (failed.length > 0) {
    console.warn('\nGambar gagal dibuat (catat di CATATAN_VERIFIKASI.md):', failed);
  } else {
    console.log('\nSelesai memproses semua gambar.');
  }
}

main();
