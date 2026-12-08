'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Volume2, VolumeX, Sun, Moon, Feather, Check } from 'lucide-react';
import { useSanctuary } from '../context/SanctuaryProvider';

export function Header() {
  const { theme, setTheme, soundEnabled, toggleSound } = useSanctuary();
  const [audioError, setAudioError] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Web Audio API Ambient Generator (Soft Binaural / Harmonic Tone)
  useEffect(() => {
    if (soundEnabled) {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContextClass) {
          setAudioError(true);
          return;
        }
        const ctx = new AudioContextClass();
        audioCtxRef.current = ctx;

        // Create soothing chord or soft hum
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        // 174 Hz or 285 Hz Solfeggio soothing frequency
        osc.type = 'sine';
        osc.frequency.setValueAtTime(174, ctx.currentTime);

        // Gentle fade in
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 3);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();

        oscillatorRef.current = osc;
        gainNodeRef.current = gain;
        setAudioError(false);
      } catch (e) {
        console.error("Audio context error:", e);
        setAudioError(true);
      }
    } else {
      if (audioCtxRef.current && gainNodeRef.current) {
        try {
          gainNodeRef.current.gain.linearRampToValueAtTime(0, audioCtxRef.current.currentTime + 1);
          setTimeout(() => {
            audioCtxRef.current?.close();
            audioCtxRef.current = null;
          }, 1000);
        } catch (e) {
          audioCtxRef.current?.close();
          audioCtxRef.current = null;
        }
      }
    }

    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [soundEnabled]);

  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-white/80 dark:bg-stone-900/80 border-b border-stone-200/60 dark:border-stone-800/60 px-4 py-3 transition-colors">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-600/10 dark:bg-amber-500/10 flex items-center justify-center text-amber-700 dark:text-amber-400 shadow-inner">
            <Feather className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif text-lg font-semibold tracking-tight text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
              Sanctuary
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-sans font-medium">Soul Care</span>
            </h1>
            <p className="text-xs text-stone-500 dark:text-stone-400 hidden sm:block">Your daily refuge for scripture, prayer, and reflection</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Ambient Sound Toggle */}
          <div className="relative">
            <button
              onClick={toggleSound}
              title={soundEnabled ? "Mute Ambient Solfeggio Tone" : "Play Ambient Solfeggio Tone (174Hz)"}
              className={`p-2 rounded-xl transition-all flex items-center gap-1.5 text-xs font-medium ${
                soundEnabled
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 animate-pulse" /> : <VolumeX className="w-4 h-4" />}
              <span className="hidden md:inline">{soundEnabled ? 'Ambient On' : 'Ambient Off'}</span>
            </button>
          </div>

          {/* Theme switcher */}
          <div className="flex items-center bg-stone-100 dark:bg-stone-800 p-1 rounded-xl">
            <button
              onClick={() => setTheme('serene')}
              title="Serene Theme"
              className={`p-1.5 rounded-lg text-xs transition-all ${theme === 'serene' ? 'bg-white dark:bg-stone-700 text-amber-700 dark:text-amber-300 shadow-xs' : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'}`}
            >
              🌿
            </button>
            <button
              onClick={() => setTheme('light')}
              title="Light Theme"
              className={`p-1.5 rounded-lg text-xs transition-all ${theme === 'light' ? 'bg-white text-amber-700 shadow-xs' : 'text-stone-500 hover:text-stone-800'}`}
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setTheme('dark')}
              title="Dark Theme"
              className={`p-1.5 rounded-lg text-xs transition-all ${theme === 'dark' ? 'bg-stone-700 text-amber-300 shadow-xs' : 'text-stone-500 hover:text-stone-200'}`}
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
