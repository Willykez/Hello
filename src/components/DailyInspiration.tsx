'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, RefreshCw, Share2, Heart, Check, BookOpen, Volume2, VolumeX } from 'lucide-react';
import { CURATED_VERSES, DAILY_PROMPTS } from '../lib/mockData';
import { useSanctuary } from '../context/SanctuaryProvider';

export function DailyInspiration() {
  const [verseIdx, setVerseIdx] = useState(0);
  const [promptIdx, setPromptIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [isMeditating, setIsMeditating] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Hold'>('Inhale');
  const [breathCount, setBreathCount] = useState(4);
  const [journalInput, setJournalInput] = useState('');
  const [savedJournalSuccess, setSavedJournalSuccess] = useState(false);

  const { addJournalEntry } = useSanctuary();

  const currentVerse = CURATED_VERSES[verseIdx];
  const currentPrompt = DAILY_PROMPTS[promptIdx];

  const nextVerse = () => {
    setVerseIdx((verseIdx + 1) % CURATED_VERSES.length);
  };

  const nextPrompt = () => {
    setPromptIdx((promptIdx + 1) % DAILY_PROMPTS.length);
  };

  const copyVerse = () => {
    navigator.clipboard.writeText(`"${currentVerse.text}" — ${currentVerse.book} ${currentVerse.chapter}:${currentVerse.verse}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Box Breathing cycle: Inhale (4s) -> Hold (4s) -> Exhale (4s) -> Hold (4s)
  useEffect(() => {
    if (!isMeditating) return;
    const timer = setInterval(() => {
      setBreathCount((prev) => {
        if (prev > 1) return prev - 1;
        // switch phase
        if (breathPhase === 'Inhale') {
          setBreathPhase('Hold');
          return 4;
        } else if (breathPhase === 'Hold' && breathCount === 1) {
          // If we were holding after inhale, go to exhale. If after exhale, go to inhale.
          // Let's simplify state machine
          setBreathPhase((current) => current === 'Hold' ? 'Exhale' : 'Hold');
          return 4;
        } else if (breathPhase === 'Exhale') {
          setBreathPhase('Hold');
          return 4;
        } else {
          setBreathPhase('Inhale');
          return 4;
        }
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isMeditating, breathPhase]);

  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalInput.trim()) return;
    addJournalEntry({
      date: new Date().toISOString().split('T')[0],
      title: currentPrompt.question,
      content: journalInput,
      mood: 'Reflective',
      verseRef: `${currentVerse.book} ${currentVerse.chapter}:${currentVerse.verse}`
    });
    setJournalInput('');
    setSavedJournalSuccess(true);
    setTimeout(() => setSavedJournalSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Daily Verse Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-amber-700/10 dark:from-amber-950/40 dark:via-stone-900 dark:to-stone-900 border border-amber-200/50 dark:border-amber-900/40 p-6 sm:p-10 shadow-sm">
        <div className="absolute top-0 right-0 p-8 opacity-10 dark:opacity-5 pointer-events-none">
          <BookOpen className="w-40 h-40 text-amber-700 dark:text-amber-300" />
        </div>

        <div className="relative z-10 flex flex-col justify-between h-full space-y-6">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-200/70 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              Verse of the Moment • {currentVerse.theme}
            </span>
            <div className="flex items-center space-x-2">
              <button
                onClick={copyVerse}
                title="Copy verse"
                className="p-2 rounded-xl bg-white/80 dark:bg-stone-800/80 hover:bg-white dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition shadow-xs text-xs flex items-center gap-1"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{copied ? 'Copied' : 'Share'}</span>
              </button>
              <button
                onClick={nextVerse}
                title="Next verse"
                className="p-2 rounded-xl bg-white/80 dark:bg-stone-800/80 hover:bg-white dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition shadow-xs"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-3 max-w-3xl">
            <blockquote className="font-serif text-2xl sm:text-3xl md:text-4xl font-normal leading-relaxed text-stone-900 dark:text-stone-100">
              “{currentVerse.text}”
            </blockquote>
            <p className="font-sans font-medium text-base sm:text-lg text-amber-800 dark:text-amber-400">
              — {currentVerse.book} {currentVerse.chapter}:{currentVerse.verse}
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsMeditating(!isMeditating)}
              className="px-5 py-3 rounded-2xl bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-700 text-white font-medium text-xs sm:text-sm shadow-sm transition flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              {isMeditating ? 'Close Breath Space' : 'Meditate & Breathe with Verse'}
            </button>
          </div>
        </div>
      </div>

      {/* Meditation / Breath Box Drawer */}
      {isMeditating && (
        <div className="rounded-3xl bg-white dark:bg-stone-900 border border-amber-200/60 dark:border-amber-900/40 p-6 sm:p-10 shadow-lg text-center space-y-6 animate-fadeIn">
          <div className="space-y-1 max-w-lg mx-auto">
            <h3 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100">Quiet Breath & Reflection</h3>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
              Inhale deeply, hold in stillness, exhale all anxiety. Let God's word settle in your spirit.
            </p>
          </div>

          <div className="relative w-40 h-40 mx-auto rounded-full bg-amber-100/60 dark:bg-amber-950/40 border-4 border-amber-500/30 flex flex-col items-center justify-center shadow-inner transition-all duration-500">
            <span className="text-xs uppercase tracking-wider text-amber-700 dark:text-amber-400 font-semibold">{breathPhase}</span>
            <span className="font-serif text-4xl font-bold text-stone-900 dark:text-stone-100">{breathCount}</span>
          </div>

          <div className="max-w-lg mx-auto space-y-4">
            <div className="p-5 rounded-2xl bg-stone-50 dark:bg-stone-800/60 text-stone-800 dark:text-stone-200 font-serif italic text-base leading-relaxed">
              "{currentVerse.text}" — {currentVerse.book} {currentVerse.chapter}:{currentVerse.verse}
            </div>

            <button
              onClick={() => setIsMeditating(false)}
              className="text-xs font-medium text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 underline"
            >
              Finish Meditation & Return
            </button>
          </div>
        </div>
      )}

      {/* Daily Prompt & Reflection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-6 sm:p-8 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-3 py-1 rounded-full">
                Daily Reflection Prompt
              </span>
              <button
                onClick={nextPrompt}
                title="New prompt"
                className="p-1.5 rounded-lg bg-stone-100 dark:bg-stone-800 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="font-serif text-xl font-normal text-stone-900 dark:text-stone-100">
              "{currentPrompt.question}"
            </p>
          </div>

          <form onSubmit={handleSaveReflection} className="space-y-3 pt-2">
            <textarea
              rows={3}
              value={journalInput}
              onChange={(e) => setJournalInput(e.target.value)}
              placeholder="Write your silent prayer or reflection here..."
              className="w-full rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/50 p-3 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                {savedJournalSuccess ? '✓ Saved to your Journal!' : ''}
              </span>
              <button
                type="submit"
                disabled={!journalInput.trim()}
                className="px-4 py-2.5 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 font-medium text-xs shadow-xs hover:opacity-90 disabled:opacity-50 transition"
              >
                Save to Journal
              </button>
            </div>
          </form>
        </div>

        {/* Quick Sanctuary Blessing Banner */}
        <div className="rounded-3xl bg-gradient-to-br from-emerald-600/10 via-teal-600/5 to-emerald-800/10 dark:from-emerald-950/30 dark:via-stone-900 dark:to-stone-900 border border-emerald-200/50 dark:border-emerald-900/40 p-6 sm:p-8 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-medium">
              <Heart className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Soul Reminder
            </span>
            <h3 className="font-serif text-2xl font-medium text-stone-900 dark:text-stone-100">
              "You are deeply known and unconditionally loved."
            </h3>
            <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              No matter what season you are currently walking through, you do not walk alone. Take a deep breath and rest in this truth today.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/70 dark:bg-stone-800/50 border border-emerald-100 dark:border-emerald-900/20 text-xs text-stone-700 dark:text-stone-300 italic">
            "The Lord bless you and keep you; the Lord make his face shine on you and be gracious to you." — Numbers 6:24-25
          </div>
        </div>
      </div>
    </div>
  );
}
