import React from 'react';
import { APP_NAME, APP_REGION, LOGO_PATH, SK_CP_BERLAKU } from '../config';
import type { SubBabContent } from '../types/curriculum';
import { MathTransformDiagram } from './MathTransformDiagram';

export type PrintDocType = 'materi' | 'pilgan' | 'uraian' | 'paket-hafalan';

export interface PrintOptions {
  type: PrintDocType;
  includeKeys: boolean;
  includeRewriteSheet: boolean;
  includeCombinedUraian: boolean;
  studentName: string;
  studentClass: string;
  dateText: string;
}

interface Props {
  items: SubBabContent[];
  options: PrintOptions;
}

function IdentityHeader({
  title,
  subtitle,
  options,
}: {
  title: string;
  subtitle: string;
  options: PrintOptions;
}) {
  return (
    <div style={{ borderBottom: '2px solid #000', paddingBottom: '6pt', marginBottom: '10pt' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10pt' }}>
        <img
          src={LOGO_PATH}
          alt={APP_NAME}
          style={{ width: '40pt', height: '40pt', objectFit: 'contain' }}
          referrerPolicy="no-referrer"
        />
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: '13pt', margin: 0, textTransform: 'uppercase' }}>{title}</h1>
          <div style={{ fontSize: '10pt' }}>{subtitle}</div>
          <div style={{ fontSize: '9pt' }}>
            {APP_NAME} · SMP/MTs Kelas IX Semester Genap · {APP_REGION}
          </div>
        </div>
      </div>

      <table style={{ marginTop: '8pt', marginBottom: 0 }}>
        <tbody>
          <tr>
            <td style={{ width: '50%' }}>
              <strong>Nama:</strong> {options.studentName || '................................................'}
            </td>
            <td style={{ width: '25%' }}>
              <strong>Kelas:</strong> {options.studentClass || 'IX - ......'}
            </td>
            <td style={{ width: '25%' }}>
              <strong>Tanggal:</strong> {options.dateText || '..... / ..... / 20....'}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function PrintMateriBody({ item }: { item: SubBabContent }) {
  const imgMap = new Map(item.gambar.map((g) => [g.id, g]));

  return (
    <div>
      <h1>
        Bab {item.babNo}: {item.babJudul} — Sub Bab {item.subBabNo}: {item.subBabJudul}
      </h1>
      <p style={{ fontSize: '10pt', fontStyle: 'italic' }}>
        Mata Pelajaran: {item.mapel} · Kelas IX Semester Genap · Kurikulum Merdeka (Fase D)
        {item.persiapanAsesmenAkhir ? ' · Persiapan Asesmen Akhir Jenjang' : ''}
      </p>

      <h2>A. Peta Bab</h2>
      <table>
        <thead>
          <tr>
            <th style={{ width: '26%' }}>Sub Bab</th>
            <th style={{ width: '37%' }}>Capaian Pembelajaran (CP)</th>
            <th style={{ width: '37%' }}>Tujuan Pembelajaran (ATP)</th>
          </tr>
        </thead>
        <tbody>
          {item.petaBab.map((r, i) => (
            <tr key={i}>
              <td>{r.subBab}</td>
              <td>{r.cp}</td>
              <td>{r.tujuan}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>B. Kata Kunci dan Kosakata</h2>
      <table>
        <thead>
          <tr>
            <th style={{ width: '24%' }}>Istilah</th>
            <th style={{ width: '38%' }}>Arti Sederhana</th>
            <th style={{ width: '38%' }}>Contoh Kalimat</th>
          </tr>
        </thead>
        <tbody>
          {item.kosakata.map((k, i) => (
            <tr key={i}>
              <td><strong>{k.istilah}</strong></td>
              <td>{k.arti}</td>
              <td style={{ fontStyle: 'italic' }}>{k.contohKalimat}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="print-avoid-break" style={{ border: '1px solid #000', padding: '6pt 8pt', margin: '8pt 0' }}>
        <h3 style={{ marginTop: 0 }}>C. Pertanyaan Pemantik</h3>
        <ol style={{ margin: '2pt 0 0 16pt', padding: 0 }}>
          {item.pemantik.map((q, i) => (
            <li key={i} style={{ marginBottom: '2pt' }}>{q}</li>
          ))}
        </ol>
      </div>

      <div className="print-avoid-break" style={{ border: '1.5px solid #000', padding: '7pt 9pt', margin: '8pt 0' }}>
        <h2 style={{ marginTop: 0 }}>D. Pengertian dan Contoh</h2>
        <p><strong>Pengertian:</strong> {item.pengertian.definisi}</p>
        <p style={{ marginBottom: '2pt' }}><strong>Contoh Nyata:</strong></p>
        <ol style={{ margin: '0 0 4pt 16pt', padding: 0 }}>
          {item.pengertian.contoh.map((c, i) => (
            <li key={i} style={{ marginBottom: '2pt' }}>{c}</li>
          ))}
        </ol>
        <p><strong>Penerapan dalam kehidupan:</strong> {item.pengertian.penerapan}</p>
        {item.pengertian.kaitanKonsep && (
          <p style={{ marginBottom: 0 }}>
            <strong>Kaitan antar konsep:</strong> {item.pengertian.kaitanKonsep}
          </p>
        )}
      </div>

      <h2>E. Penjelasan Materi</h2>
      {item.materi.map((b, idx) => {
        if (b.tipe === 'subjudul') return <h3 key={idx}>{b.isi}</h3>;
        if (b.tipe === 'paragraf') return <p key={idx}>{b.isi}</p>;
        if (b.tipe === 'daftar') {
          const Tag = b.urut ? 'ol' : 'ul';
          return (
            <div key={idx} style={{ marginBottom: '5pt' }}>
              {b.judul && <p style={{ marginBottom: '2pt' }}><strong>{b.judul}</strong></p>}
              <Tag style={{ margin: '0 0 4pt 18pt', padding: 0 }}>
                {b.item.map((it, i) => (
                  <li key={i} style={{ marginBottom: '2pt' }}>{it}</li>
                ))}
              </Tag>
            </div>
          );
        }
        if (b.tipe === 'tabel') {
          return (
            <div key={idx} className="print-avoid-break">
              {b.judul && <p style={{ marginBottom: '2pt' }}><strong>{b.judul}</strong></p>}
              <table>
                <thead>
                  <tr>
                    {b.kolom.map((c, ci) => (
                      <th key={ci}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {b.baris.map((row, ri) => (
                    <tr key={ri}>
                      {row.map((cell, ci) => (
                        <td key={ci}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (b.tipe === 'rumus') {
          return (
            <div
              key={idx}
              className="print-avoid-break"
              style={{ border: '1px solid #000', padding: '5pt 8pt', margin: '6pt 0', textAlign: 'center' }}
            >
              {b.judul && <div style={{ fontWeight: 'bold', fontSize: '10pt' }}>{b.judul}</div>}
              <div style={{ fontFamily: '"Times New Roman", serif', fontWeight: 'bold', fontSize: '11.5pt', whiteSpace: 'pre-wrap' }}>
                {b.isi}
              </div>
              {b.keterangan && <div style={{ fontSize: '9.5pt', fontStyle: 'italic' }}>{b.keterangan}</div>}
            </div>
          );
        }
        if (b.tipe === 'contohSoal') {
          return (
            <div
              key={idx}
              className="print-avoid-break"
              style={{ border: '1px solid #000', padding: '6pt 8pt', margin: '6pt 0' }}
            >
              <p style={{ marginBottom: '2pt' }}><strong>Contoh Soal:</strong> {b.soal}</p>
              <ol style={{ margin: '2pt 0 3pt 16pt', padding: 0 }}>
                {b.langkah.map((st, si) => (
                  <li key={si}>{st}</li>
                ))}
              </ol>
              <p style={{ marginBottom: 0 }}><strong>Jawaban:</strong> {b.jawaban}</p>
            </div>
          );
        }
        if (b.tipe === 'kotakFakta') {
          return (
            <div
              key={idx}
              className="print-avoid-break"
              style={{ border: '1px dashed #000', padding: '5pt 8pt', margin: '6pt 0' }}
            >
              <p style={{ marginBottom: 0 }}><strong>{b.judul}:</strong> {b.isi}</p>
            </div>
          );
        }
        if (b.tipe === 'diagramSvg' && b.jenis === 'translasi-refleksi') {
          return <MathTransformDiagram key={idx} caption={b.caption} printMode />;
        }
        if (b.tipe === 'gambar') {
          const img = imgMap.get(b.gambarId);
          if (!img || !img.file) return null;
          return (
            <figure
              key={idx}
              className="print-avoid-break"
              style={{ margin: '8pt 0', textAlign: 'center', border: '0.5pt solid #000', padding: '4pt' }}
            >
              <img
                src={img.file}
                alt={img.alt}
                referrerPolicy="no-referrer"
                style={{ maxWidth: '100%', maxHeight: '85mm', objectFit: 'contain', display: 'block', margin: '0 auto' }}
              />
              <figcaption style={{ fontSize: '9.5pt', marginTop: '3pt' }}>
                {img.caption} {img.dibuatAI ? '(Ilustrasi AI — Gemini Nano Banana)' : ''}
              </figcaption>
            </figure>
          );
        }
        return null;
      })}

      <div className="print-avoid-break" style={{ border: '2px solid #000', padding: '7pt 9pt', margin: '10pt 0', backgroundColor: '#fafafa' }}>
        <h2 style={{ marginTop: 0 }}>F. Kotak Hafalkan (Wajib Dihafal)</h2>
        <ol style={{ margin: '2pt 0 0 16pt', padding: 0 }}>
          {item.hafalkan.map((h, i) => (
            <li key={i} style={{ marginBottom: '2.5pt' }}>{h}</li>
          ))}
        </ol>
      </div>

      <p><strong>Tahukah Kamu?</strong> {item.tahukahKamu}</p>

      <h2>G. Rangkuman</h2>
      <ul style={{ margin: '2pt 0 6pt 16pt', padding: 0 }}>
        {item.rangkuman.map((r, i) => (
          <li key={i} style={{ marginBottom: '2pt' }}>{r}</li>
        ))}
      </ul>

      <div style={{ fontSize: '9.5pt', borderTop: '0.5pt solid #000', paddingTop: '4pt', marginTop: '8pt' }}>
        <strong>Sumber &amp; Rujukan:</strong> Modul pendamping Porong: {item.modulPorong}.{' '}
        {item.sumber.map((s) => `${s.judul} (${s.penerbit}, ${s.tahun}, ${s.halaman})`).join('; ')}.
      </div>
    </div>
  );
}

function PrintUraianQuestions({ item, showHeader = true }: { item: SubBabContent; showHeader?: boolean }) {
  return (
    <div>
      {showHeader && (
        <h2>
          Soal Uraian — {item.mapel} (Bab {item.babNo} Sub Bab {item.subBabNo}: {item.subBabJudul})
        </h2>
      )}
      <p style={{ fontStyle: 'italic', fontSize: '10pt' }}>
        Petunjuk: Tutup materi bacaan terlebih dahulu, lalu tuliskan jawaban dengan rapi pada garis yang tersedia. Total skor: 100.
      </p>
      <div style={{ marginTop: '6pt' }}>
        {item.uraian.map((u, i) => (
          <div key={u.id} className="print-avoid-break" style={{ marginBottom: '10pt' }}>
            <p style={{ marginBottom: '2pt' }}>
              <strong>{i + 1}.</strong> {u.soal}{' '}
              <span style={{ fontSize: '9.5pt' }}>(Skor: {u.skor})</span>
            </p>
            {Array.from({ length: Math.max(2, u.jumlahGaris || 3) }).map((_, gi) => (
              <div key={gi} className="answer-line" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PrintDocument({ items, options }: Props) {
  if (items.length === 0) {
    return (
      <div className="print-sheet text-center py-12">
        <p style={{ textAlign: 'center' }}>Pilih minimal satu sub bab untuk melihat pratinjau cetak A4.</p>
      </div>
    );
  }

  const first = items[0];

  return (
    <div className="print-sheet">
      {/* PAKET BELAJAR HAFALAN (BAGIAN 17) */}
      {options.type === 'paket-hafalan' && (
        <>
          {/* Sampul Bab */}
          <div
            style={{
              border: '2px solid #000',
              padding: '24pt 18pt',
              textAlign: 'center',
              minHeight: '220mm',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <img
                src={LOGO_PATH}
                alt={APP_NAME}
                style={{ width: '78pt', height: '78pt', objectFit: 'contain', margin: '0 auto 12pt' }}
                referrerPolicy="no-referrer"
              />
              <div style={{ fontSize: '11pt', fontWeight: 'bold', letterSpacing: '0.06em' }}>
                PAKET BELAJAR HAFALAN &amp; TULIS ULANG
              </div>
              <h1 style={{ fontSize: '13pt', marginTop: '10pt', textAlign: 'center' }}>
                {first.mapel.toUpperCase()} — KELAS IX SEMESTER GENAP
              </h1>
              <p style={{ textAlign: 'center', fontSize: '11pt' }}>
                {APP_NAME} · Kurikulum Merdeka (Fase D) · {APP_REGION}
              </p>
              <p style={{ textAlign: 'center', fontSize: '9.5pt', fontStyle: 'italic' }}>
                Acuan: {SK_CP_BERLAKU}
              </p>
            </div>

            <div style={{ textAlign: 'left', margin: '18pt 0' }}>
              <h2 style={{ textAlign: 'center' }}>Daftar Isi Paket ({items.length} Sub Bab)</h2>
              <table>
                <thead>
                  <tr>
                    <th style={{ width: '8%' }}>No</th>
                    <th style={{ width: '24%' }}>Mapel / Bab</th>
                    <th>Sub Bab</th>
                    <th style={{ width: '16%' }}>Isi</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((it, idx) => (
                    <tr key={it.key}>
                      <td>{idx + 1}</td>
                      <td>{it.mapel} (Bab {it.babNo})</td>
                      <td>Sub Bab {it.subBabNo}: {it.subBabJudul}</td>
                      <td>Materi + 10 Uraian</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ border: '1px solid #000', padding: '8pt 10pt', marginTop: '12pt' }}>
                <strong>6 Langkah Cara Belajar (Metode Hafalan &amp; Tulis Ulang):</strong>
                <ol style={{ margin: '4pt 0 0 16pt', padding: 0 }}>
                  <li>Baca materi pelan-pelan dan pahami bagian Pengertian serta Contoh.</li>
                  <li>Hafalkan Kotak Hafalkan sedikit demi sedikit.</li>
                  <li>Tutup materi, lalu tulis ulang dengan kata-katamu di lembar Soal Uraian.</li>
                  <li>Cocokkan tulisanmu dengan materi, perbaiki bagian yang masih terlupa.</li>
                  <li>Kerjakan 20 soal Pilihan Ganda di aplikasi (Mode Ujian Aman) secara jujur.</li>
                  <li>Ulangi sampai percaya diri menghadapi Asesmen Akhir Jenjang.</li>
                </ol>
              </div>
            </div>

            <table>
              <tbody>
                <tr>
                  <td><strong>Nama Siswa:</strong> {options.studentName || '........................................'}</td>
                  <td><strong>Kelas:</strong> {options.studentClass || 'IX - .....'}</td>
                  <td><strong>Tanggal:</strong> {options.dateText || '.... / .... / 20....'}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Per Sub Bab: Materi lalu 10 Soal Uraian (+ opsional lembar tulis ulang) */}
          {items.map((item) => (
            <React.Fragment key={item.key}>
              <div className="print-page-break">
                <PrintMateriBody item={item} />
              </div>

              <div className="print-page-break">
                <IdentityHeader
                  title="Lembar Soal Uraian (Tulis Ulang Hafalan)"
                  subtitle={`${item.mapel} · Bab ${item.babNo} Sub Bab ${item.subBabNo}: ${item.subBabJudul}`}
                  options={options}
                />
                <PrintUraianQuestions item={item} showHeader={false} />
              </div>

              {options.includeRewriteSheet && (
                <div className="print-page-break">
                  <IdentityHeader
                    title="Lembar Tulis Ulang Materi (Latihan Mandiri)"
                    subtitle={`${item.mapel} · Bab ${item.babNo} Sub Bab ${item.subBabNo}: ${item.subBabJudul}`}
                    options={options}
                  />
                  <div style={{ border: '1px solid #000', padding: '6pt 8pt', marginBottom: '10pt' }}>
                    <strong>Daftar Kata Kunci Acuan:</strong>{' '}
                    {item.kosakata.map((k) => k.istilah).join(' · ')}
                  </div>
                  <p style={{ fontStyle: 'italic', fontSize: '10pt' }}>
                    Tutup materi bacaan, lalu tuliskan kembali pengertian, contoh nyata, dan poin-poin
                    penting menggunakan kata-katamu sendiri dengan memanfaatkan kata kunci di atas:
                  </p>
                  {Array.from({ length: 24 }).map((_, i) => (
                    <div key={i} className="answer-line" />
                  ))}
                </div>
              )}
            </React.Fragment>
          ))}

          {/* Opsi gabungan uraian akhir bab */}
          {options.includeCombinedUraian && items.length > 1 && (
            <div className="print-page-break">
              <IdentityHeader
                title="Gabungan Soal Uraian Akhir Paket"
                subtitle={`${items.length} Sub Bab Terpilih (${items.length * 10} Soal)`}
                options={options}
              />
              {items.map((item) => (
                <div key={item.key} style={{ marginBottom: '12pt' }}>
                  <h3>
                    {item.mapel} — Bab {item.babNo} Sub Bab {item.subBabNo}: {item.subBabJudul}
                  </h3>
                  <ol style={{ margin: '2pt 0 0 16pt', padding: 0 }}>
                    {item.uraian.map((u) => (
                      <li key={u.id} style={{ marginBottom: '4pt' }}>
                        {u.soal} <span style={{ fontSize: '9.5pt' }}>(Skor {u.skor})</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          )}

          {/* Kunci Guru di halaman terpisah */}
          {options.includeKeys && (
            <div className="print-page-break">
              <h1>KUNCI JAWABAN &amp; PEDOMAN PENSKORAN URAIAN (KHUSUS GURU)</h1>
              {items.map((item) => (
                <div key={item.key} style={{ marginBottom: '14pt' }}>
                  <h2>
                    {item.mapel} — Bab {item.babNo} Sub Bab {item.subBabNo}: {item.subBabJudul}
                  </h2>
                  <table>
                    <thead>
                      <tr>
                        <th style={{ width: '6%' }}>No</th>
                        <th style={{ width: '48%' }}>Kunci Jawaban</th>
                        <th style={{ width: '36%' }}>Pedoman Penskoran</th>
                        <th style={{ width: '10%' }}>Skor</th>
                      </tr>
                    </thead>
                    <tbody>
                      {item.uraian.map((u, i) => (
                        <tr key={u.id}>
                          <td>{i + 1}</td>
                          <td>{u.kunci}</td>
                          <td>{u.pedoman}</td>
                          <td style={{ textAlign: 'center' }}>{u.skor}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* (a) MATERI LENGKAP */}
      {options.type === 'materi' &&
        items.map((item, idx) => (
          <div key={item.key} className={idx > 0 ? 'print-page-break' : ''}>
            <IdentityHeader
              title="Materi Bacaan Lengkap"
              subtitle={`${item.mapel} · Bab ${item.babNo}: ${item.babJudul}`}
              options={options}
            />
            <PrintMateriBody item={item} />
          </div>
        ))}

      {/* (b) SOAL PILIHAN GANDA */}
      {options.type === 'pilgan' && (
        <>
          {items.map((item, idx) => (
            <div key={item.key} className={idx > 0 ? 'print-page-break' : ''}>
              <IdentityHeader
                title="Lembar Soal Pilihan Ganda (20 Soal)"
                subtitle={`${item.mapel} · Bab ${item.babNo} Sub Bab ${item.subBabNo}: ${item.subBabJudul}`}
                options={options}
              />
              <p style={{ fontStyle: 'italic', fontSize: '10pt' }}>
                Petunjuk: Berilah tanda silang (X) pada huruf A, B, C, atau D untuk jawaban yang paling tepat!
              </p>
              {item.pilgan.map((q, qi) => (
                <div key={q.id} className="print-avoid-break" style={{ marginBottom: '8pt' }}>
                  {q.stimulus && (
                    <div
                      style={{
                        border: '0.5pt solid #000',
                        padding: '3pt 6pt',
                        fontSize: '10pt',
                        fontStyle: 'italic',
                        marginBottom: '2pt',
                      }}
                    >
                      {q.stimulus}
                    </div>
                  )}
                  <p style={{ marginBottom: '2pt' }}>
                    <strong>{qi + 1}.</strong> {q.soal}
                  </p>
                  <div style={{ paddingLeft: '16pt' }}>
                    <div>A. {q.pilihan.A}</div>
                    <div>B. {q.pilihan.B}</div>
                    <div>C. {q.pilihan.C}</div>
                    <div>D. {q.pilihan.D}</div>
                  </div>
                </div>
              ))}
            </div>
          ))}

          {options.includeKeys && (
            <div className="print-page-break">
              <h1>KUNCI JAWABAN &amp; PEMBAHASAN PILIHAN GANDA (KHUSUS GURU)</h1>
              {items.map((item) => (
                <div key={item.key} style={{ marginBottom: '12pt' }}>
                  <h2>
                    {item.mapel} — Bab {item.babNo} Sub Bab {item.subBabNo}: {item.subBabJudul}
                  </h2>
                  <table>
                    <thead>
                      <tr>
                        <th style={{ width: '7%' }}>No</th>
                        <th style={{ width: '9%' }}>Kunci</th>
                        <th style={{ width: '12%' }}>Level</th>
                        <th>Pembahasan Singkat</th>
                      </tr>
                    </thead>
                    <tbody>
                      {item.pilgan.map((q, qi) => (
                        <tr key={q.id}>
                          <td style={{ textAlign: 'center' }}>{qi + 1}</td>
                          <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{q.kunci}</td>
                          <td>{q.level}</td>
                          <td>{q.pembahasan}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* (c) SOAL URAIAN */}
      {options.type === 'uraian' && (
        <>
          {items.map((item, idx) => (
            <div key={item.key} className={idx > 0 ? 'print-page-break' : ''}>
              <IdentityHeader
                title="Lembar Soal Uraian (10 Soal)"
                subtitle={`${item.mapel} · Bab ${item.babNo} Sub Bab ${item.subBabNo}: ${item.subBabJudul}`}
                options={options}
              />
              <PrintUraianQuestions item={item} showHeader={false} />
            </div>
          ))}

          {options.includeKeys && (
            <div className="print-page-break">
              <h1>KUNCI JAWABAN &amp; PEDOMAN PENSKORAN URAIAN (KHUSUS GURU)</h1>
              {items.map((item) => (
                <div key={item.key} style={{ marginBottom: '14pt' }}>
                  <h2>
                    {item.mapel} — Bab {item.babNo} Sub Bab {item.subBabNo}: {item.subBabJudul}
                  </h2>
                  <table>
                    <thead>
                      <tr>
                        <th style={{ width: '6%' }}>No</th>
                        <th style={{ width: '48%' }}>Kunci Jawaban</th>
                        <th style={{ width: '36%' }}>Pedoman Penskoran</th>
                        <th style={{ width: '10%' }}>Skor</th>
                      </tr>
                    </thead>
                    <tbody>
                      {item.uraian.map((u, i) => (
                        <tr key={u.id}>
                          <td>{i + 1}</td>
                          <td>{u.kunci}</td>
                          <td>{u.pedoman}</td>
                          <td style={{ textAlign: 'center' }}>{u.skor}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <div className="print-running-footer hidden print:flex">
        <span>{APP_NAME} · Kelas IX Semester Genap ({APP_REGION})</span>
        <span>Kertas A4 · Times New Roman 11 pt</span>
      </div>
    </div>
  );
}
