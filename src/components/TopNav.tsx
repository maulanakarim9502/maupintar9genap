import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
import { APP_NAME, LOGO_PATH } from '../config';

interface Props {
  onClickSound: () => void;
}

export function TopNav({ onClickSound }: Props) {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { to: '/mapel', label: 'Belajar' },
    { to: '/dunia-saya', label: 'Progres' },
    { to: '/cetak', label: 'Cetak' },
    { to: '/guru', label: 'Guru' },
    { to: '/tentang', label: 'Tentang' },
  ];

  const isActive = (to: string) => pathname === to || pathname.startsWith(to + '/');

  return (
    <header className="no-print sticky top-0 z-30 bg-[#fdfdf9]/95 dark:bg-[#141b24]/95 border-b-[3px] border-[#2a2f36] dark:border-[#0b0f14] backdrop-blur-xs">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand (single clean wordmark) */}
        <Link
          to="/"
          onClick={() => {
            onClickSound();
            setMobileOpen(false);
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-500"
        >
          <img
            src={LOGO_PATH}
            alt={APP_NAME}
            className="w-9 h-9 object-contain shrink-0"
            referrerPolicy="no-referrer"
          />
          <span className="font-pixel text-sm sm:text-base text-slate-900 dark:text-white tracking-tight">
            {APP_NAME}
          </span>
        </Link>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-6 text-sm font-bold text-slate-700 dark:text-slate-200"
        >
          {links.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={onClickSound}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                isActive(item.to)
                  ? 'border-emerald-600 text-emerald-800 dark:text-emerald-400'
                  : 'border-transparent hover:border-slate-400 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/cari"
            onClick={onClickSound}
            className="block-btn block-btn-primary text-xs sm:text-sm py-1.5 px-3 min-h-[40px]"
          >
            <Search className="w-4 h-4" />
            <span className="hidden sm:inline">Cari Materi</span>
            <span className="sm:hidden">Cari</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              onClickSound();
              setMobileOpen((v) => !v);
            }}
            className="md:hidden block-btn p-2 min-h-[40px] min-w-[40px]"
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <nav
          aria-label="Menu seluler"
          className="md:hidden border-t-2 border-slate-300 dark:border-slate-700 bg-[#fdfdf9] dark:bg-[#171e28] px-4 py-3 flex flex-col gap-2"
        >
          {links.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => {
                onClickSound();
                setMobileOpen(false);
              }}
              className={`px-3 py-2.5 font-bold text-sm border-2 ${
                isActive(item.to)
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-700 text-emerald-900 dark:text-emerald-300'
                  : 'border-transparent text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            to="/pengaturan"
            onClick={() => {
              onClickSound();
              setMobileOpen(false);
            }}
            className="px-3 py-2.5 font-bold text-sm text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Pengaturan
          </Link>
        </nav>
      )}
    </header>
  );
}
