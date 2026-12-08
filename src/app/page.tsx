'use client';

import React, { useState } from 'react';
import { Sparkles, BookOpen, Heart, Edit3, Compass } from 'lucide-react';
import { Header } from '../components/Header';
import { DailyInspiration } from '../components/DailyInspiration';
import { ScriptureReader } from '../components/ScriptureReader';
import { PrayerJournal } from '../components/PrayerJournal';
import { SoulJournal } from '../components/SoulJournal';
import { SanctuaryProvider } from '../context/SanctuaryProvider';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'today' | 'scripture' | 'prayer' | 'journal'>('today');

  return (
    <SanctuaryProvider>
      <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 flex flex-col font-sans transition-colors">
        <Header />

        {/* Navigation Tabs */}
        <div className="sticky top-[65px] z-30 bg-stone-50/80 dark:bg-stone-950/85 backdrop-blur-md border-b border-stone-200/60 dark:border-stone-800/60 px-4 py-2">
          <div className="max-w-6xl mx-auto flex items-center space-x-2 overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => setActiveTab('today')}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs sm:text-sm font-medium transition whitespace-nowrap ${
                activeTab === 'today'
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 border border-stone-200/60 dark:border-stone-800'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              Today's Sanctuary
            </button>

            <button
              onClick={() => setActiveTab('scripture')}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs sm:text-sm font-medium transition whitespace-nowrap ${
                activeTab === 'scripture'
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 border border-stone-200/60 dark:border-stone-800'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Scripture Plans
            </button>

            <button
              onClick={() => setActiveTab('prayer')}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs sm:text-sm font-medium transition whitespace-nowrap ${
                activeTab === 'prayer'
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 border border-stone-200/60 dark:border-stone-800'
              }`}
            >
              <Heart className="w-4 h-4" />
              Prayer Requests
            </button>

            <button
              onClick={() => setActiveTab('journal')}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs sm:text-sm font-medium transition whitespace-nowrap ${
                activeTab === 'journal'
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 border border-stone-200/60 dark:border-stone-800'
              }`}
            >
              <Edit3 className="w-4 h-4" />
              Soul Journal
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 md:p-8 space-y-8">
          {activeTab === 'today' && <DailyInspiration />}
          {activeTab === 'scripture' && <ScriptureReader />}
          {activeTab === 'prayer' && <PrayerJournal />}
          {activeTab === 'journal' && <SoulJournal />}
        </main>

        {/* Footer */}
        <footer className="border-t border-stone-200 dark:border-stone-800/80 bg-white dark:bg-stone-900 py-6 px-4 text-center text-xs text-stone-500 dark:text-stone-400 space-y-1">
          <p className="font-serif italic">"Be still, and know that I am God." — Psalm 46:10</p>
          <p>Sanctuary Soul Care Web App • Designed for peace & reflection</p>
        </footer>
      </div>
    </SanctuaryProvider>
  );
}
