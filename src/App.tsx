import React, { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { APP_NAME, APP_REGION, STORAGE_KEYS } from './config';
import type { ActiveExamState, AppSettings, SubBabProgress } from './types/curriculum';
import { playClickSfx } from './utils/sfx';
import {
  loadActiveExam,
  loadProgress,
  loadSettings,
  markMateriDibaca,
  saveSettings,
} from './utils/storage';
import { VoiceProvider, useVoice } from './utils/voiceContext';
import { SafeExamModal } from './components/SafeExamModal';
import { TopNav } from './components/TopNav';
import { VoiceBar } from './components/VoiceBar';
import { WelcomeOverlay } from './components/WelcomeOverlay';
import { AboutPage } from './pages/AboutPage';
import { BabDetailPage } from './pages/BabDetailPage';
import { BabListPage } from './pages/BabListPage';
import { HomePage } from './pages/HomePage';
import { MapelPage } from './pages/MapelPage';
import { PrintCenterPage } from './pages/PrintCenterPage';
import { ProgressPage } from './pages/ProgressPage';
import { SearchPage } from './pages/SearchPage';
import { SettingsPage } from './pages/SettingsPage';
import { TeacherPage } from './pages/TeacherPage';

function AppShell({
  settings,
  onUpdateSettings,
}: {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
}) {
  const { unlockAudio, speakClip } = useVoice();

  const [welcomeOpen, setWelcomeOpen] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEYS.WELCOME_DONE) !== '1';
    } catch {
      return true;
    }
  });

  const [progress, setProgress] = useState<Record<string, SubBabProgress>>(() => loadProgress());

  // Refresh-resistant exam recovery (BAGIAN 15.1e)
  const [activeExamKey, setActiveExamKey] = useState<string | null>(() => {
    const saved = loadActiveExam();
    return saved ? saved.subBabKey : null;
  });
  const [resumedExam, setResumedExam] = useState<ActiveExamState | null>(() => loadActiveExam());

  const handleClickSound = useCallback(() => {
    playClickSfx(settings.soundEffects);
  }, [settings.soundEffects]);

  const handleStartFromWelcome = (withVoice: boolean) => {
    try {
      sessionStorage.setItem(STORAGE_KEYS.WELCOME_DONE, '1');
    } catch {
      // ignore
    }
    setWelcomeOpen(false);
    unlockAudio();
    playClickSfx(settings.soundEffects);
    if (withVoice) {
      onUpdateSettings({ voiceEnabled: true, voiceMuted: false });
      window.setTimeout(() => speakClip('sambutan', true), 120);
    } else {
      onUpdateSettings({ voiceMuted: true });
    }
  };

  const handleMarkRead = (key: string) => {
    const next = markMateriDibaca(key);
    setProgress(next);
  };

  const handleStartExam = (key: string) => {
    setResumedExam(null);
    setActiveExamKey(key);
  };

  return (
    <div className="min-h-screen sandbox-sky flex flex-col">
      {welcomeOpen && !activeExamKey && (
        <WelcomeOverlay onStart={handleStartFromWelcome} />
      )}

      {activeExamKey && (
        <SafeExamModal
          subBabKey={activeExamKey}
          settings={settings}
          resumedState={resumedExam}
          onExit={() => {
            setActiveExamKey(null);
            setResumedExam(null);
          }}
          onScoreRecorded={() => setProgress(loadProgress())}
        />
      )}

      <TopNav onClickSound={handleClickSound} />

      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 py-6 sm:py-8 pb-28">
        <Routes>
          <Route
            path="/"
            element={<HomePage progress={progress} onClickSound={handleClickSound} />}
          />
          <Route
            path="/mapel"
            element={<MapelPage progress={progress} onClickSound={handleClickSound} />}
          />
          <Route
            path="/mapel/:mapelId"
            element={<BabListPage progress={progress} onClickSound={handleClickSound} />}
          />
          <Route
            path="/mapel/:mapelId/:babId"
            element={
              <BabDetailPage
                settings={settings}
                progress={progress}
                onMarkRead={handleMarkRead}
                onStartExam={handleStartExam}
                onClickSound={handleClickSound}
              />
            }
          />
          <Route
            path="/mapel/:mapelId/:babId/:subId"
            element={
              <BabDetailPage
                settings={settings}
                progress={progress}
                onMarkRead={handleMarkRead}
                onStartExam={handleStartExam}
                onClickSound={handleClickSound}
              />
            }
          />
          <Route
            path="/cetak"
            element={<PrintCenterPage onClickSound={handleClickSound} />}
          />
          <Route
            path="/dunia-saya"
            element={<ProgressPage progress={progress} onClickSound={handleClickSound} />}
          />
          <Route
            path="/guru"
            element={
              <TeacherPage
                settings={settings}
                onUpdateSettings={onUpdateSettings}
                onClickSound={handleClickSound}
              />
            }
          />
          <Route path="/cari" element={<SearchPage onClickSound={handleClickSound} />} />
          <Route
            path="/pengaturan"
            element={
              <SettingsPage
                settings={settings}
                onUpdateSettings={onUpdateSettings}
                onResetProgress={() => setProgress({})}
                onClickSound={handleClickSound}
              />
            }
          />
          <Route path="/tentang" element={<AboutPage />} />
        </Routes>
      </main>

      <footer className="no-print relative z-10 mt-auto">
        <div className="grass-strip" />
        <div className="dirt-strip py-4 px-4 pb-24 text-center text-xs text-amber-100/90">
          {APP_NAME} · SMP/MTs Kelas 9 Semester Genap · {APP_REGION} · Bebas Iklan &amp; Tanpa Pelacakan
        </div>
      </footer>

      <VoiceBar settings={settings} onUpdateSettings={onUpdateSettings} />
    </div>
  );
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());

  useEffect(() => {
    const root = document.documentElement;
    if (settings.darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [settings.darkMode]);

  const handleUpdateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  return (
    <BrowserRouter>
      <VoiceProvider settings={settings}>
        <AppShell settings={settings} onUpdateSettings={handleUpdateSettings} />
      </VoiceProvider>
    </BrowserRouter>
  );
}
