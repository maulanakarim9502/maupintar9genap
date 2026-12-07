#!/usr/bin/env node
/**
 * Build-time audio dubbing generator for "MauPintar" using Gemini TTS.
 * Produces static WAV/PCM audio files in /public/audio/.
 * API key MUST remain CLI-only (never inside client code).
 *
 * Usage:
 *   GEMINI_API_KEY="your_key" node scripts/generate-audio.mjs
 */
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

const ROOT = process.cwd();
const SUARA_PATH = path.join(ROOT, 'src', 'data', 'suara.json');
const OUT_DIR = path.join(ROOT, 'public', 'audio');

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error('GEMINI_API_KEY belum diset. Jalankan: GEMINI_API_KEY="..." node scripts/generate-audio.mjs');
  process.exit(1);
}

const suara = JSON.parse(fs.readFileSync(SUARA_PATH, 'utf8'));
const MODEL = suara.karakterSuara.model || 'gemini-2.5-flash-preview-tts';
const VOICE_NAME = suara.karakterSuara.voiceNameGeminiTts || 'Puck';
const STYLE_PROMPT = suara.karakterSuara.stylePromptGeminiTts;

const ai = new GoogleGenAI({ apiKey });
fs.mkdirSync(OUT_DIR, { recursive: true });

function pcmToWav(pcmBuffer, sampleRate = 24000, channels = 1, bitDepth = 16) {
  const byteRate = (sampleRate * channels * bitDepth) / 8;
  const blockAlign = (channels * bitDepth) / 8;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitDepth, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

async function synth(text, emotion, outPath) {
  if (fs.existsSync(outPath)) {
    console.log(`[LEWATI] ${path.basename(outPath)}`);
    return true;
  }
  const prompt = `${STYLE_PROMPT} Emosi: ${emotion || 'ramah'}. Teks:\n"${text}"`;
  try {
    const res = await ai.models.generateContent({
      model: MODEL,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: VOICE_NAME },
          },
        },
      },
    });
    const part = res.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
    if (!part) throw new Error('Tidak ada data audio pada respons.');
    const raw = Buffer.from(part.inlineData.data, 'base64');
    const wav = part.inlineData.mimeType?.includes('wav') ? raw : pcmToWav(raw);
    fs.writeFileSync(outPath, wav);
    console.log(`[OK] ${path.basename(outPath)} (${Math.round(wav.length / 1024)} KB)`);
    return true;
  } catch (err) {
    console.error(`[GAGAL] ${path.basename(outPath)}: ${err.message}`);
    return false;
  }
}

async function main() {
  for (const clip of Object.values(suara.klip)) {
    const outPath = path.join(ROOT, 'public', clip.file.replace(/^\//, ''));
    await synth(clip.kalimat.join(' '), clip.emosi, outPath);
  }
  for (const [key, entry] of Object.entries(suara.subBab)) {
    if (!entry.file) continue;
    const outPath = path.join(ROOT, 'public', entry.file.replace(/^\//, ''));
    await synth(entry.kalimat.join(' '), 'ceria', outPath);
    console.log(`  sub bab: ${key}`);
  }
  console.log('\nSelesai membuat berkas audio MauPintar.');
}

main();
