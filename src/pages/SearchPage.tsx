import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { loadAllAvailableSubBab } from '../data/loader';
import type { SubBabContent } from '../types/curriculum';

interface Props {
  onClickSound: () => void;
}

export function SearchPage({ onClickSound }: Props) {
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<SubBabContent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAllAvailableSubBab().then((list) => {
      setItems(list);
      setLoading(false);
    });
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const hits: Array<{
      key: string;
      mapel: string;
      judul: string;
      tipe: 'Kosakata' | 'Pengertian' | 'Hafalkan' | 'Materi';
      snippet: string;
    }> = [];

    items.forEach((it) => {
      it.kosakata.forEach((k) => {
        if (k.istilah.toLowerCase().includes(q) || k.arti.toLowerCase().includes(q)) {
          hits.push({
            key: it.key,
            mapel: it.mapel,
            judul: it.subBabJudul,
            tipe: 'Kosakata',
            snippet: `${k.istilah}: ${k.arti}`,
          });
        }
      });

      if (it.pengertian.definisi.toLowerCase().includes(q)) {
        hits.push({
          key: it.key,
          mapel: it.mapel,
          judul: it.subBabJudul,
          tipe: 'Pengertian',
          snippet: it.pengertian.definisi,
        });
      }

      it.hafalkan.forEach((h) => {
        if (h.toLowerCase().includes(q)) {
          hits.push({
            key: it.key,
            mapel: it.mapel,
            judul: it.subBabJudul,
            tipe: 'Hafalkan',
            snippet: h,
          });
        }
      });

      if (
        it.subBabJudul.toLowerCase().includes(q) ||
        it.babJudul.toLowerCase().includes(q) ||
        it.mapel.toLowerCase().includes(q)
      ) {
        hits.push({
          key: it.key,
          mapel: it.mapel,
          judul: it.subBabJudul,
          tipe: 'Materi',
          snippet: `Bab ${it.babNo}: ${it.babJudul} — Sub Bab ${it.subBabNo}: ${it.subBabJudul}`,
        });
      }
    });

    return hits.slice(0, 40);
  }, [query, items]);

  return (
    <div className="space-y-6">
      <section className="block-panel p-5 sm:p-6 space-y-4">
        <h1 className="font-pixel text-xl text-slate-900 dark:text-white">
          Pencarian Materi &amp; Kosakata
        </h1>
        <div className="relative">
          <Search className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik kata kunci: translasi, khalifah, eksplanasi, korosi, QRIS, Candi Pari..."
            className="w-full pl-11 pr-4 py-3 border-[3px] border-slate-700 dark:border-slate-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm sm:text-base"
            autoFocus
          />
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          {loading
            ? 'Memuat indeks pencarian...'
            : `Mencari pada ${items.length} sub bab konten lengkap (kosakata, pengertian, kotak Hafalkan, dan judul bab).`}
        </p>
      </section>

      {query.trim() && (
        <section className="block-panel p-5 sm:p-6 space-y-3">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Hasil Pencarian ({results.length})
          </h2>
          {results.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Tidak ditemukan hasil untuk &quot;{query}&quot;. Coba istilah lain seperti{' '}
              <strong>translasi</strong>, <strong>reaksi kimia</strong>, <strong>khalifah</strong>,
              atau <strong>ekonomi digital</strong>.
            </p>
          ) : (
            <div className="space-y-2.5">
              {results.map((r, i) => (
                <Link
                  key={`${r.key}-${i}`}
                  to={`/mapel/${r.key}`}
                  onClick={onClickSound}
                  className="block p-3.5 block-slot hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="text-xs text-slate-600 dark:text-slate-400 font-semibold">
                    {r.tipe} · {r.mapel} · {r.judul}
                  </div>
                  <p className="text-sm text-slate-900 dark:text-white mt-0.5">{r.snippet}</p>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
