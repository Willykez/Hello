'use client';

import React, { useState } from 'react';
import { BookOpen, CheckCircle, Play, Sparkles } from 'lucide-react';
import { READING_PLANS } from '../lib/mockData';
import { Verse } from '../lib/types';
import { useSanctuary } from '../context/SanctuaryProvider';

export function ScriptureReader() {
  const { activePlan, planProgress, startPlan, advancePlanDay, quitPlan } = useSanctuary();
  const [selectedPlanTab, setSelectedPlanTab] = useState<string>(activePlan?.id || READING_PLANS[0].id);
  const [reflectionNote, setReflectionNote] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const { addJournalEntry } = useSanctuary();

  const previewPlan = READING_PLANS.find(p => p.id === selectedPlanTab) || READING_PLANS[0];
  const isCurrentActive = activePlan?.id === previewPlan.id;
  const currentDayIndex = planProgress[previewPlan.id] || 0;
  const currentVerse = previewPlan.verses[currentDayIndex] || previewPlan.verses[0];
  const isCompleted = currentDayIndex >= previewPlan.verses.length - 1 && planProgress[previewPlan.id] === previewPlan.verses.length - 1;

  const handleSavePlanReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflectionNote.trim()) return;
    addJournalEntry({
      date: new Date().toISOString().split('T')[0],
      title: `${previewPlan.title} - Day ${currentDayIndex + 1}`,
      content: reflectionNote,
      mood: 'Peaceful',
      verseRef: `${currentVerse.book} ${currentVerse.chapter}:${currentVerse.verse}`
    });
    setReflectionNote('');
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100">Scripture & Reading Plans</h2>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">Nurture your soul with guided multi-day devotionals</p>
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
          {READING_PLANS.map(plan => (
            <button
              key={plan.id}
              onClick={() => setSelectedPlanTab(plan.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium transition whitespace-nowrap ${
                selectedPlanTab === plan.id
                  ? 'bg-amber-700 text-white shadow-xs'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
              }`}
            >
              {plan.title}
            </button>
          ))}
        </div>
      </div>

      {/* Plan Details Card */}
      <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 dark:border-stone-800 pb-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-medium">
                {previewPlan.category}
              </span>
              <span className="text-xs text-stone-400">• {previewPlan.durationDays} Days Devotional</span>
            </div>
            <h3 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">{previewPlan.title}</h3>
            <p className="text-sm text-stone-500 dark:text-stone-400 max-w-2xl">{previewPlan.description}</p>
          </div>

          <div className="flex items-center space-x-3">
            {!isCurrentActive ? (
              <button
                onClick={() => startPlan(previewPlan.id)}
                className="px-5 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-700 text-white font-medium text-sm shadow-sm transition flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                Start Plan
              </button>
            ) : (
              <div className="flex items-center space-x-2">
                <span className="px-3 py-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> Active Plan
                </span>
                <button
                  onClick={() => quitPlan(previewPlan.id)}
                  className="px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-500 hover:text-red-600 text-xs transition"
                >
                  End
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Current Daily Reading if Active / Selected */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-2xl bg-stone-50 dark:bg-stone-800/50 p-6 sm:p-8 border border-stone-200/60 dark:border-stone-800 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  Day {currentDayIndex + 1} of {previewPlan.durationDays} • {currentVerse.theme}
                </span>
                <span className="text-xs text-stone-400">
                  {Math.round(((currentDayIndex + 1) / previewPlan.durationDays) * 100)}% Completed
                </span>
              </div>

              <blockquote className="font-serif text-xl sm:text-2xl text-stone-900 dark:text-stone-100 leading-relaxed">
                “{currentVerse.text}”
              </blockquote>
              <p className="font-sans font-semibold text-sm text-amber-800 dark:text-amber-400">
                {currentVerse.book} {currentVerse.chapter}:{currentVerse.verse}
              </p>

              {/* Devotional Reflection Input */}
              {isCurrentActive && (
                <form onSubmit={handleSavePlanReflection} className="space-y-2 pt-2">
                  <textarea
                    rows={2}
                    value={reflectionNote}
                    onChange={(e) => setReflectionNote(e.target.value)}
                    placeholder="Write a brief takeaway or prayer for today's reading..."
                    className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 p-3 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                      {savedSuccess ? '✓ Added to Journal!' : ''}
                    </span>
                    <button
                      type="submit"
                      disabled={!reflectionNote.trim()}
                      className="px-3 py-1.5 rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-medium disabled:opacity-50"
                    >
                      Save Takeaway
                    </button>
                  </div>
                </form>
              )}
            </div>

            {isCurrentActive && (
              <div className="pt-4 border-t border-stone-200 dark:border-stone-700 flex items-center justify-between">
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Ready for the next day?
                </p>
                <button
                  onClick={() => advancePlanDay(previewPlan.id)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs shadow-xs transition flex items-center gap-1.5"
                >
                  <CheckCircle className="w-4 h-4" />
                  Mark Day Complete & Advance
                </button>
              </div>
            )}
          </div>

          {/* Days Roadmap List */}
          <div className="rounded-2xl bg-stone-50 dark:bg-stone-800/50 p-5 border border-stone-200/60 dark:border-stone-800 space-y-3">
            <h4 className="font-serif text-sm font-semibold text-stone-900 dark:text-stone-100">Plan Roadmap</h4>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {previewPlan.verses.map((v: Verse, idx: number) => {
                const isDone = isCurrentActive && idx < currentDayIndex;
                const isCurrent = isCurrentActive && idx === currentDayIndex;
                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl text-xs flex items-center justify-between transition ${
                      isCurrent
                        ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 font-medium border border-amber-300 dark:border-amber-900'
                        : isDone
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                        : 'bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="w-5 h-5 rounded-full bg-stone-200 dark:bg-stone-700 flex items-center justify-center text-[10px] font-bold">
                        {idx + 1}
                      </span>
                      <span>{v.book} {v.chapter}:{v.verse}</span>
                    </div>
                    {isDone && <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
