import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import suaraData from '../data/suara.json';
import type { AppSettings } from '../types/curriculum';

export interface VoiceQueueItem {
  id: string;
  title?: string;
  sentences: string[];
  audioFile?: string;
  emotion?: string;
}

interface VoiceContextValue {
  currentItem: VoiceQueueItem | null;
  activeSentenceIndex: number;
  isPlaying: boolean;
  isPaused: boolean;
  isUnlocked: boolean;
  usingStaticAudio: boolean;
  unlockAudio: () => void;
  speakClip: (clipKey: keyof typeof suaraData.klip, force?: boolean) => void;
  speakSubBabIntro: (subBabKey: string, fallbackText?: string) => void;
  speakCustom: (item: VoiceQueueItem, force?: boolean) => void;
  togglePlayPause: () => void;
  replay: () => void;
  skip: () => void;
  stop: () => void;
  setExamSilence: (silent: boolean) => void;
  examSilence: boolean;
}

const VoiceContext = createContext<VoiceContextValue | null>(null);

interface ProviderProps {
  settings: AppSettings;
  children: React.ReactNode;
}

export function VoiceProvider({ settings, children }: ProviderProps) {
  const [currentItem, setCurrentItem] = useState<VoiceQueueItem | null>(null);
  const [activeSentenceIndex, setActiveSentenceIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [usingStaticAudio, setUsingStaticAudio] = useState(false);
  const [examSilence, setExamSilenceState] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const runIdRef = useRef(0);
  const subtitleTimerRef = useRef<number | null>(null);
  const settingsRef = useRef(settings);
  const currentItemRef = useRef<VoiceQueueItem | null>(null);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  const clearTimers = () => {
    if (subtitleTimerRef.current !== null) {
      window.clearInterval(subtitleTimerRef.current);
      subtitleTimerRef.current = null;
    }
  };

  const cancelPlayback = useCallback(() => {
    runIdRef.current += 1;
    clearTimers();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    setIsPlaying(false);
    setIsPaused(false);
    setUsingStaticAudio(false);
  }, []);

  const stop = useCallback(() => {
    cancelPlayback();
    setCurrentItem(null);
    currentItemRef.current = null;
    setActiveSentenceIndex(0);
  }, [cancelPlayback]);

  // Silence immediately before printing (BAGIAN 16.4)
  useEffect(() => {
    const onBeforePrint = () => {
      cancelPlayback();
    };
    window.addEventListener('beforeprint', onBeforePrint);
    return () => {
      window.removeEventListener('beforeprint', onBeforePrint);
      cancelPlayback();
    };
  }, [cancelPlayback]);

  // Stop if user disables or mutes voice
  useEffect(() => {
    if (!settings.voiceEnabled || settings.voiceMuted) {
      cancelPlayback();
    }
  }, [settings.voiceEnabled, settings.voiceMuted, cancelPlayback]);

  const playWithSpeechSynthesis = useCallback((item: VoiceQueueItem, startIdx: number, runId: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      // Subtitle-only fallback timer
      setIsPlaying(true);
      let idx = startIdx;
      setActiveSentenceIndex(idx);
      subtitleTimerRef.current = Number(
        globalThis.setInterval(() => {
        if (runIdRef.current !== runId) {
          clearTimers();
          return;
        }
        idx += 1;
        if (idx >= item.sentences.length) {
          clearTimers();
          setIsPlaying(false);
          return;
        }
          setActiveSentenceIndex(idx);
        }, 3600)
      );
      return;
    }

    const voices = window.speechSynthesis.getVoices();
    const idVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('id') && /google|damayanti|ardi|gadis/i.test(v.name)) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('id')) ||
      null;

    const rate = settingsRef.current.voiceRate === 'lambat' ? 0.84 : 0.98;
    // Slightly higher pitch to approximate lively young boy cadence in fallback mode
    const pitch = item.emotion === 'lembut' ? 1.12 : item.emotion === 'bersemangat' ? 1.24 : 1.18;

    const speakNext = (idx: number) => {
      if (runIdRef.current !== runId) return;
      if (idx >= item.sentences.length) {
        setIsPlaying(false);
        setIsPaused(false);
        return;
      }
      setActiveSentenceIndex(idx);
      setIsPlaying(true);
      setIsPaused(false);

      const utter = new SpeechSynthesisUtterance(item.sentences[idx]);
      utter.lang = 'id-ID';
      if (idVoice) utter.voice = idVoice;
      utter.rate = rate;
      utter.pitch = pitch;
      utter.onend = () => {
        if (runIdRef.current === runId) {
          window.setTimeout(() => speakNext(idx + 1), 220);
        }
      };
      utter.onerror = () => {
        if (runIdRef.current === runId) {
          setIsPlaying(false);
        }
      };
      try {
        window.speechSynthesis.speak(utter);
      } catch {
        setIsPlaying(false);
      }
    };

    speakNext(startIdx);
  }, []);

  const startPlayback = useCallback(
    (item: VoiceQueueItem, startIdx = 0) => {
      cancelPlayback();
      const myRunId = runIdRef.current;
      setCurrentItem(item);
      currentItemRef.current = item;
      setActiveSentenceIndex(startIdx);

      if (!settingsRef.current.voiceEnabled || settingsRef.current.voiceMuted) {
        return;
      }

      // If a pre-generated static audio file exists, try it first; fall back cleanly to speechSynthesis
      if (item.audioFile && startIdx === 0) {
        const audio = new Audio(item.audioFile);
        audio.playbackRate = settingsRef.current.voiceRate === 'lambat' ? 0.88 : 1.0;
        audioRef.current = audio;

        let settled = false;
        const fallback = () => {
          if (settled || runIdRef.current !== myRunId) return;
          settled = true;
          audioRef.current = null;
          setUsingStaticAudio(false);
          playWithSpeechSynthesis(item, startIdx, myRunId);
        };

        audio.oncanplaythrough = () => {
          if (settled || runIdRef.current !== myRunId) return;
          settled = true;
          setUsingStaticAudio(true);
          setIsPlaying(true);
          setIsPaused(false);
          audio.play().catch(fallback);

          if (item.sentences.length > 1 && audio.duration && isFinite(audio.duration)) {
            const stepMs = Math.max(1200, (audio.duration * 1000) / item.sentences.length);
            let idx = 0;
            subtitleTimerRef.current = window.setInterval(() => {
              idx = Math.min(item.sentences.length - 1, idx + 1);
              setActiveSentenceIndex(idx);
            }, stepMs);
          }
        };

        audio.onended = () => {
          if (runIdRef.current === myRunId) {
            clearTimers();
            setIsPlaying(false);
            setIsPaused(false);
          }
        };

        audio.onerror = fallback;
        audio.load();
      } else {
        playWithSpeechSynthesis(item, startIdx, myRunId);
      }
    },
    [cancelPlayback, playWithSpeechSynthesis]
  );

  const unlockAudio = useCallback(() => {
    setIsUnlocked(true);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  const speakCustom = useCallback(
    (item: VoiceQueueItem, force = false) => {
      if (examSilence && !force) return;
      if (!settingsRef.current.voiceEnabled && !force) return;
      startPlayback(item, 0);
    },
    [examSilence, startPlayback]
  );

  const speakClip = useCallback(
    (clipKey: keyof typeof suaraData.klip, force = false) => {
      const clip = suaraData.klip[clipKey];
      if (!clip) return;
      speakCustom(
        {
          id: clip.id,
          sentences: clip.kalimat,
          audioFile: clip.file,
          emotion: clip.emosi,
        },
        force
      );
    },
    [speakCustom]
  );

  const speakSubBabIntro = useCallback(
    (subBabKey: string, fallbackText?: string) => {
      const map = suaraData.subBab as Record<string, { file?: string; kalimat: string[] }>;
      const entry = map[subBabKey];
      if (entry) {
        speakCustom({
          id: `intro-${subBabKey}`,
          sentences: entry.kalimat,
          audioFile: entry.file,
          emotion: 'ceria',
        });
      } else if (fallbackText) {
        const sentences = fallbackText
          .split(/(?<=[.!?])\s+/)
          .map((s) => s.trim())
          .filter(Boolean);
        speakCustom({
          id: `intro-${subBabKey}`,
          sentences: sentences.length ? sentences : [fallbackText],
          emotion: 'ramah',
        });
      }
    },
    [speakCustom]
  );

  const togglePlayPause = useCallback(() => {
    const item = currentItemRef.current;
    if (!item) {
      speakClip('caraBelajar', true);
      return;
    }

    if (audioRef.current && usingStaticAudio) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
        setIsPaused(true);
      } else {
        audioRef.current.play().catch(() => {});
        setIsPlaying(true);
        setIsPaused(false);
      }
      return;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if (isPlaying && !isPaused) {
        window.speechSynthesis.pause();
        setIsPlaying(false);
        setIsPaused(true);
      } else if (isPaused) {
        window.speechSynthesis.resume();
        setIsPlaying(true);
        setIsPaused(false);
      } else {
        startPlayback(item, 0);
      }
    }
  }, [isPlaying, isPaused, usingStaticAudio, speakClip, startPlayback]);

  const replay = useCallback(() => {
    const item = currentItemRef.current;
    if (!item) return;
    startPlayback(item, 0);
  }, [startPlayback]);

  const skip = useCallback(() => {
    const item = currentItemRef.current;
    if (!item) return;
    if (activeSentenceIndex + 1 < item.sentences.length) {
      startPlayback(item, activeSentenceIndex + 1);
    } else {
      cancelPlayback();
    }
  }, [activeSentenceIndex, startPlayback, cancelPlayback]);

  const setExamSilence = useCallback(
    (silent: boolean) => {
      setExamSilenceState(silent);
      if (silent) {
        cancelPlayback();
      }
    },
    [cancelPlayback]
  );

  return (
    <VoiceContext.Provider
      value={{
        currentItem,
        activeSentenceIndex,
        isPlaying,
        isPaused,
        isUnlocked,
        usingStaticAudio,
        unlockAudio,
        speakClip,
        speakSubBabIntro,
        speakCustom,
        togglePlayPause,
        replay,
        skip,
        stop,
        setExamSilence,
        examSilence,
      }}
    >
      {children}
    </VoiceContext.Provider>
  );
}

export function useVoice(): VoiceContextValue {
  const ctx = useContext(VoiceContext);
  if (!ctx) throw new Error('useVoice must be used inside VoiceProvider');
  return ctx;
}
