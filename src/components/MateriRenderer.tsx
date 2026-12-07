import React, { useState } from 'react';
import { BookOpen, CheckCircle2, ImageOff, Lightbulb, Volume2 } from 'lucide-react';
import type { GambarMeta, SubBabContent } from '../types/curriculum';
import { useVoice } from '../utils/voiceContext';
import { MathTransformDiagram } from './MathTransformDiagram';

interface Props {
  data: SubBabContent;
  fontSize: 'sm' | 'md' | 'lg';
  isRead: boolean;
  onMarkRead: () => void;
}

function ResilientFigure({ img }: { img: GambarMeta }) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="my-5 block-slot p-3 bg-white dark:bg-slate-900">
      {!failed && img.file ? (
        <img
          src={img.file}
          alt={img.alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="w-full max-w-2xl mx-auto h-auto max-h-[380px] object-contain border border-slate-200 dark:border-slate-700 bg-white"
        />
      ) : (
        <div className="w-full max-w-2xl mx-auto py-10 px-4 text-center bg-slate-100 dark:bg-slate-800 border border-dashed border-slate-400 dark:border-slate-600">
          <ImageOff className="w-8 h-8 mx-auto text-slate-500 mb-2" />
          <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
            Gambar menyusul ({img.id})
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-md mx-auto">
            Jalankan <span className="font-code">node scripts/generate-images.mjs</span> untuk membuat
            ilustrasi ini dengan Gemini Nano Banana.
          </p>
        </div>
      )}
      <figcaption className="mt-2.5 text-center text-xs sm:text-sm text-slate-700 dark:text-slate-300">
        <span className="font-semibold">{img.caption}</span>
        {img.dibuatAI && (
          <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Ilustrasi dibuat dengan AI (Gemini Nano Banana) · Status cek:{' '}
            {img.statusCek === 'ok' ? 'Sudah diperiksa' : 'Perlu cek guru'}
          </span>
        )}
      </figcaption>
    </figure>
  );
}

export function MateriRenderer({ data, fontSize, isRead, onMarkRead }: Props) {
  const { speakCustom } = useVoice();
  const imgMap = new Map(data.gambar.map((g) => [g.id, g]));
  const sizeClass = fontSize === 'sm' ? 'reading-sm' : fontSize === 'lg' ? 'reading-lg' : 'reading-md';

  const handleReadCore = () => {
    const sentences = [
      `Ayo kita dengarkan inti materi ${data.subBabJudul}.`,
      `Pengertian: ${data.pengertian.definisi}`,
      ...data.pengertian.contoh.map((c, i) => `Contoh ${i + 1}: ${c}`),
      `Sekarang, poin yang harus kamu hafalkan:`,
      ...data.hafalkan.map((h, i) => `Poin ${i + 1}: ${h}`),
      `Bagus! Setelah mendengar, coba tutup materi dan tulis ulang lewat soal uraian, ya!`,
    ];
    speakCustom(
      {
        id: `read-core-${data.key}`,
        sentences,
        emotion: 'tenang',
      },
      true
    );
  };

  const handleReadFull = () => {
    const sentences: string[] = [
      `${data.mapel}, Bab ${data.babNo}: ${data.babJudul}. Sub bab ${data.subBabNo}: ${data.subBabJudul}.`,
      `Pengertian: ${data.pengertian.definisi}`,
    ];
    data.materi.forEach((b) => {
      if (b.tipe === 'subjudul') sentences.push(b.isi);
      if (b.tipe === 'paragraf') sentences.push(b.isi);
      if (b.tipe === 'daftar') sentences.push(...b.item);
    });
    sentences.push('Rangkuman materi:');
    sentences.push(...data.rangkuman);
    speakCustom(
      {
        id: `read-full-${data.key}`,
        sentences,
        emotion: 'tenang',
      },
      true
    );
  };

  return (
    <article className={`space-y-8 ${sizeClass}`}>
      {/* Aksi cepat suara & tandai selesai */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-700">
        <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-2">
          <span className="font-semibold text-slate-900 dark:text-white">{data.mapel}</span>
          <span aria-hidden="true">·</span>
          <span>Bab {data.babNo}</span>
          <span aria-hidden="true">·</span>
          <span>Sub Bab {data.subBabNo}</span>
          {data.persiapanAsesmenAkhir && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-bold text-amber-700 dark:text-amber-400">
                Persiapan Asesmen Akhir Jenjang
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={handleReadCore} className="block-btn block-btn-amber text-xs py-1.5 px-3 min-h-[40px]">
            <Volume2 className="w-4 h-4" />
            Bacakan Inti &amp; Hafalan
          </button>
          <button type="button" onClick={handleReadFull} className="block-btn text-xs py-1.5 px-3 min-h-[40px]">
            <BookOpen className="w-4 h-4" />
            Bacakan Lengkap
          </button>
        </div>
      </div>

      {/* 1. Peta Bab */}
      <section>
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mb-2">
          1. Peta Bab
        </h2>
        <div className="overflow-x-auto border-2 border-slate-300 dark:border-slate-700">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white">
                <th className="p-2.5 text-left border-b-2 border-r border-slate-300 dark:border-slate-700">Sub Bab</th>
                <th className="p-2.5 text-left border-b-2 border-r border-slate-300 dark:border-slate-700">Capaian Pembelajaran (CP)</th>
                <th className="p-2.5 text-left border-b-2 border-slate-300 dark:border-slate-700">Tujuan Pembelajaran (ATP)</th>
              </tr>
            </thead>
            <tbody>
              {data.petaBab.map((row, idx) => (
                <tr key={idx} className="border-b border-slate-200 dark:border-slate-700 last:border-b-0">
                  <td className="p-2.5 font-semibold border-r border-slate-200 dark:border-slate-700 align-top">{row.subBab}</td>
                  <td className="p-2.5 border-r border-slate-200 dark:border-slate-700 align-top">{row.cp}</td>
                  <td className="p-2.5 align-top">{row.tujuan}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Kata Kunci / Kosakata */}
      <section>
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mb-2">
          2. Kata Kunci &amp; Kosakata
        </h2>
        <div className="overflow-x-auto border-2 border-slate-300 dark:border-slate-700">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white">
                <th className="p-2.5 text-left border-b-2 border-r border-slate-300 dark:border-slate-700 w-1/4">Istilah</th>
                <th className="p-2.5 text-left border-b-2 border-r border-slate-300 dark:border-slate-700 w-2/5">Arti Sederhana</th>
                <th className="p-2.5 text-left border-b-2 border-slate-300 dark:border-slate-700">Contoh Kalimat</th>
              </tr>
            </thead>
            <tbody>
              {data.kosakata.map((k, idx) => (
                <tr key={idx} className="border-b border-slate-200 dark:border-slate-700 last:border-b-0">
                  <td className="p-2.5 font-bold border-r border-slate-200 dark:border-slate-700 align-top">{k.istilah}</td>
                  <td className="p-2.5 border-r border-slate-200 dark:border-slate-700 align-top">{k.arti}</td>
                  <td className="p-2.5 italic text-slate-700 dark:text-slate-300 align-top">{k.contohKalimat}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Pertanyaan Pemantik */}
      <section className="p-4 sm:p-5 bg-sky-50 dark:bg-sky-950/35 border-2 border-sky-700/40 dark:border-sky-600/50">
        <h2 className="text-base sm:text-lg font-extrabold text-sky-950 dark:text-sky-200 mb-2">
          3. Pertanyaan Pemantik
        </h2>
        <ol className="list-decimal list-inside space-y-1.5 text-slate-800 dark:text-slate-100">
          {data.pemantik.map((q, i) => (
            <li key={i}>{q}</li>
          ))}
        </ol>
      </section>

      {/* 4. Kotak Pengertian, Contoh & Penerapan (WAJIB BAGIAN 5a & 18) */}
      <section className="p-5 bg-emerald-50 dark:bg-emerald-950/30 border-2 border-emerald-700/50 dark:border-emerald-500/50 space-y-4">
        <div>
          <h2 className="text-lg font-extrabold text-emerald-950 dark:text-emerald-200 mb-1.5">
            4. Pengertian
          </h2>
          <p className="text-slate-900 dark:text-slate-100 font-medium leading-relaxed">
            {data.pengertian.definisi}
          </p>
        </div>

        <div className="pt-3 border-t border-emerald-700/20 dark:border-emerald-500/30">
          <h3 className="font-extrabold text-emerald-900 dark:text-emerald-300 mb-1.5">
            Contoh Nyata (Rumah, Sekolah, dan Lingkungan Sidoarjo/Porong)
          </h3>
          <ol className="list-decimal list-inside space-y-1.5 text-slate-800 dark:text-slate-100">
            {data.pengertian.contoh.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ol>
        </div>

        <div className="pt-3 border-t border-emerald-700/20 dark:border-emerald-500/30 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <h4 className="font-bold text-emerald-900 dark:text-emerald-300 mb-1">
              Penerapan dalam Kehidupan
            </h4>
            <p className="text-slate-800 dark:text-slate-200">{data.pengertian.penerapan}</p>
          </div>
          {data.pengertian.kaitanKonsep && (
            <div>
              <h4 className="font-bold text-emerald-900 dark:text-emerald-300 mb-1">
                Kaitan Antar Konsep
              </h4>
              <p className="text-slate-800 dark:text-slate-200">{data.pengertian.kaitanKonsep}</p>
            </div>
          )}
        </div>
      </section>

      {/* 5. Penjelasan Materi Lengkap */}
      <section className="space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
          5. Penjelasan Materi
        </h2>
        {data.materi.map((block, idx) => {
          if (block.tipe === 'subjudul') {
            return (
              <h3 key={idx} className="text-base sm:text-lg font-bold text-slate-900 dark:text-white pt-3">
                {block.isi}
              </h3>
            );
          }
          if (block.tipe === 'paragraf') {
            return (
              <p key={idx} className="text-slate-800 dark:text-slate-200 leading-relaxed max-w-[75ch]">
                {block.isi}
              </p>
            );
          }
          if (block.tipe === 'daftar') {
            const ListTag = block.urut ? 'ol' : 'ul';
            return (
              <div key={idx} className="space-y-1.5">
                {block.judul && (
                  <p className="font-bold text-slate-900 dark:text-white">{block.judul}</p>
                )}
                <ListTag
                  className={`${
                    block.urut ? 'list-decimal' : 'list-disc'
                  } pl-6 space-y-1 text-slate-800 dark:text-slate-200`}
                >
                  {block.item.map((it, i) => (
                    <li key={i}>{it}</li>
                  ))}
                </ListTag>
              </div>
            );
          }
          if (block.tipe === 'tabel') {
            return (
              <div key={idx} className="my-3">
                {block.judul && (
                  <p className="font-bold text-sm text-slate-900 dark:text-white mb-1.5">
                    {block.judul}
                  </p>
                )}
                <div className="overflow-x-auto border-2 border-slate-300 dark:border-slate-700">
                  <table className="w-full text-sm border-collapse tabular-nums">
                    <thead>
                      <tr className="bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white">
                        {block.kolom.map((col, ci) => (
                          <th
                            key={ci}
                            className="p-2.5 text-left border-b-2 border-r last:border-r-0 border-slate-300 dark:border-slate-700"
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.baris.map((row, ri) => (
                        <tr key={ri} className="border-b border-slate-200 dark:border-slate-700 last:border-b-0">
                          {row.map((cell, ci) => (
                            <td
                              key={ci}
                              className="p-2.5 border-r last:border-r-0 border-slate-200 dark:border-slate-700 align-top"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          }
          if (block.tipe === 'rumus') {
            return (
              <div
                key={idx}
                className="my-3 p-4 block-slot bg-indigo-50/70 dark:bg-indigo-950/35 text-center"
              >
                {block.judul && (
                  <div className="text-xs font-bold text-indigo-900 dark:text-indigo-200 mb-1">
                    {block.judul}
                  </div>
                )}
                <div className="font-code text-base sm:text-lg font-semibold text-slate-950 dark:text-white whitespace-pre-wrap">
                  {block.isi}
                </div>
                {block.keterangan && (
                  <div className="text-xs text-slate-600 dark:text-slate-300 mt-1.5">
                    {block.keterangan}
                  </div>
                )}
              </div>
            );
          }
          if (block.tipe === 'contohSoal') {
            return (
              <div
                key={idx}
                className="my-4 p-4 border-2 border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800/70 space-y-2"
              >
                <div className="text-xs font-extrabold text-indigo-800 dark:text-indigo-300">
                  Contoh Soal &amp; Langkah Penyelesaian
                </div>
                <p className="font-semibold text-slate-900 dark:text-white">{block.soal}</p>
                <ol className="list-decimal pl-5 space-y-1 text-sm text-slate-800 dark:text-slate-200 font-code">
                  {block.langkah.map((st, si) => (
                    <li key={si}>{st}</li>
                  ))}
                </ol>
                <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300 pt-1">
                  Jawaban: {block.jawaban}
                </p>
              </div>
            );
          }
          if (block.tipe === 'kotakFakta') {
            return (
              <div
                key={idx}
                className="my-3 p-4 border-2 border-amber-700/40 bg-amber-50/80 dark:bg-amber-950/30"
              >
                <div className="font-bold text-amber-900 dark:text-amber-300 text-sm mb-1">
                  {block.judul}
                </div>
                <p className="text-sm text-slate-800 dark:text-slate-200">{block.isi}</p>
              </div>
            );
          }
          if (block.tipe === 'diagramSvg' && block.jenis === 'translasi-refleksi') {
            return <MathTransformDiagram key={idx} caption={block.caption} />;
          }
          if (block.tipe === 'gambar') {
            const img = imgMap.get(block.gambarId);
            if (!img) return null;
            return <ResilientFigure key={idx} img={img} />;
          }
          return null;
        })}
      </section>

      {/* 6. Kotak Hafalkan (WAJIB BAGIAN 5b — sumber jawaban soal uraian tulis ulang) */}
      <section className="p-5 bg-amber-50 dark:bg-amber-950/35 border-[3px] border-amber-700 dark:border-amber-500">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <h2 className="text-lg font-extrabold text-amber-950 dark:text-amber-200">
            6. Kotak Hafalkan (Poin Inti)
          </h2>
          <span className="text-xs font-semibold text-amber-800 dark:text-amber-300">
            {data.hafalkan.length} poin wajib hafal
          </span>
        </div>
        <p className="text-xs sm:text-sm text-amber-900 dark:text-amber-200/90 mb-3">
          Hafalkan butir-butir berikut sedikit demi sedikit, lalu tutup materi dan tulis ulang lewat
          tab Soal Uraian.
        </p>
        <ol className="list-decimal pl-5 space-y-2 text-slate-900 dark:text-slate-100 font-medium">
          {data.hafalkan.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ol>
      </section>

      {/* 7. Tahukah Kamu? */}
      <section className="p-4 border-2 border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 flex gap-3 items-start">
        <Lightbulb className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div>
          <h2 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white mb-1">
            Tahukah Kamu?
          </h2>
          <p className="text-sm text-slate-700 dark:text-slate-200">{data.tahukahKamu}</p>
        </div>
      </section>

      {/* 8. Rangkuman */}
      <section>
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mb-2">
          7. Rangkuman
        </h2>
        <ul className="list-disc pl-6 space-y-1.5 text-slate-800 dark:text-slate-200">
          {data.rangkuman.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      </section>

      {/* 9. Sumber & Rujukan */}
      <section className="pt-4 border-t-2 border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-2">
        <h2 className="font-extrabold text-slate-900 dark:text-white text-sm sm:text-base">
          8. Sumber &amp; Rujukan
        </h2>
        <p className="font-semibold text-slate-700 dark:text-slate-200">
          Modul pendamping Kecamatan Porong: {data.modulPorong}
        </p>
        <ul className="list-disc pl-5 space-y-1">
          {data.sumber.map((s, i) => (
            <li key={i}>
              <span className="font-semibold">{s.judul}</span> ({s.penerbit}, {s.tahun}) — {s.halaman}
              {s.tanggalAkses ? ` · Diperiksa: ${s.tanggalAkses}` : ''}
            </li>
          ))}
        </ul>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          Status verifikasi bab/sumber: {data.verifikasi ? 'Terverifikasi sesuai SK CP & buku rujukan' : 'Perlu cek halaman/dokumen lokal guru'}.
        </p>
      </section>

      {/* Tombol Selesai Membaca */}
      <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-700">
        <div className="text-sm text-slate-700 dark:text-slate-300">
          {isRead
            ? 'Materi ini sudah ditandai selesai dibaca. Lanjutkan menulis ulang di Soal Uraian!'
            : 'Sudah selesai membaca dan menghafalkan kotak Hafalkan?'}
        </div>
        <button
          type="button"
          onClick={onMarkRead}
          className={`block-btn text-sm ${isRead ? '' : 'block-btn-primary'}`}
        >
          <CheckCircle2 className="w-4 h-4" />
          {isRead ? 'Sudah Dibaca ✓' : 'Tandai Selesai Dibaca (+XP)'}
        </button>
      </div>
    </article>
  );
}
